import Anthropic from "@anthropic-ai/sdk";
import { GoogleGenAI } from "@google/genai";
import { env } from "../config/env";
import { logger } from "./logger";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface StreamChunk {
  type: "text" | "done" | "error";
  text?: string;
  error?: string;
  inputTokens?: number;
  outputTokens?: number;
}

export interface AIProvider {
  streamChat(
    systemPrompt: string,
    messages: ChatMessage[],
    onChunk: (chunk: StreamChunk) => void
  ): Promise<{ inputTokens: number; outputTokens: number }>;

  generateText(
    systemPrompt: string,
    messages: ChatMessage[]
  ): Promise<string>;
}

// ── Google Gemini Adapter ────────────────────────────────────
class GeminiProvider implements AIProvider {
  private client: GoogleGenAI;

  constructor() {
    const key = env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is required for Gemini provider");
    }
    this.client = new GoogleGenAI({ apiKey: key });
  }

  async streamChat(
    systemPrompt: string,
    messages: ChatMessage[],
    onChunk: (chunk: StreamChunk) => void
  ): Promise<{ inputTokens: number; outputTokens: number }> {
    let inputTokens = 0;
    let outputTokens = 0;

    try {
      const contents = messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

      const stream = await this.client.models.generateContentStream({
        model: env.GEMINI_MODEL,
        contents,
        config: {
          systemInstruction: systemPrompt,
        },
      });

      for await (const chunk of stream) {
        if (chunk.text) {
          onChunk({ type: "text", text: chunk.text });
        }
        if (chunk.usageMetadata) {
          inputTokens = chunk.usageMetadata.promptTokenCount || inputTokens;
          outputTokens = chunk.usageMetadata.candidatesTokenCount || outputTokens;
        }
      }

      logger.debug({ inputTokens, outputTokens }, "Gemini AI request completed");
      onChunk({ type: "done", inputTokens, outputTokens });
      return { inputTokens, outputTokens };
    } catch (err: any) {
      logger.error({ err }, "Gemini AI request error");
      onChunk({ type: "error", error: err?.message || "Gemini request failed" });
      throw err;
    }
  }

  async generateText(
    systemPrompt: string,
    messages: ChatMessage[]
  ): Promise<string> {
    try {
      const contents = messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

      const response = await this.client.models.generateContent({
        model: env.GEMINI_MODEL,
        contents,
        config: {
          systemInstruction: systemPrompt,
        },
      });

      return response.text || "";
    } catch (err: any) {
      logger.error({ err }, "Gemini AI generateText error");
      throw err;
    }
  }
}

// ── Anthropic Adapter ────────────────────────────────────────
class AnthropicProvider implements AIProvider {
  private client: Anthropic;

  constructor() {
    this.client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  }

  async streamChat(
    systemPrompt: string,
    messages: ChatMessage[],
    onChunk: (chunk: StreamChunk) => void
  ): Promise<{ inputTokens: number; outputTokens: number }> {
    let inputTokens = 0;
    let outputTokens = 0;

    const stream = this.client.messages.stream({
      model: env.ANTHROPIC_MODEL,
      max_tokens: env.ANTHROPIC_MAX_TOKENS,
      system: systemPrompt,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    });

    for await (const event of stream) {
      if (
        event.type === "content_block_delta" &&
        event.delta.type === "text_delta"
      ) {
        onChunk({ type: "text", text: event.delta.text });
      }

      if (event.type === "message_delta" && event.usage) {
        outputTokens = event.usage.output_tokens;
      }

      if (event.type === "message_start" && event.message.usage) {
        inputTokens = event.message.usage.input_tokens;
      }
    }

    logger.debug(
      { inputTokens, outputTokens },
      "AI request completed"
    );

    onChunk({ type: "done", inputTokens, outputTokens });
    return { inputTokens, outputTokens };
  }

  async generateText(
    systemPrompt: string,
    messages: ChatMessage[]
  ): Promise<string> {
    const response = await this.client.messages.create({
      model: env.ANTHROPIC_MODEL,
      max_tokens: env.ANTHROPIC_MAX_TOKENS,
      system: systemPrompt,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    });

    const block = response.content[0];
    if (block && block.type === "text") {
      return block.text;
    }
    return "";
  }
}

// Instantiate active AI Provider
function createAIProvider(): AIProvider {
  if (
    env.GEMINI_API_KEY &&
    (env.AI_PROVIDER === "gemini" ||
      !env.ANTHROPIC_API_KEY ||
      env.ANTHROPIC_API_KEY.startsWith("sk-ant-dummy"))
  ) {
    logger.info({ model: env.GEMINI_MODEL }, "Using Google Gemini AI Provider");
    return new GeminiProvider();
  }
  logger.info({ model: env.ANTHROPIC_MODEL }, "Using Anthropic Claude AI Provider");
  return new AnthropicProvider();
}

export const aiProvider: AIProvider = createAIProvider();
