import OpenAI from "openai";
import { GoogleGenAI } from "@google/genai";
import { env } from "../config/env";
import { logger } from "./logger";

export interface EmbeddingProvider {
  embed(text: string): Promise<number[]>;
  embedBatch(texts: string[]): Promise<number[][]>;
}

// ── Google Gemini Embedding Adapter ──────────────────────────
class GeminiEmbeddingProvider implements EmbeddingProvider {
  private client: GoogleGenAI;
  private model: string;

  constructor() {
    const key = env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is required for Gemini embedding provider");
    }
    this.client = new GoogleGenAI({ apiKey: key });
    this.model = env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-001";
  }

  async embed(text: string): Promise<number[]> {
    const res = await this.client.models.embedContent({
      model: this.model,
      contents: text.replace(/\n/g, " ").trim(),
    });
    return res.embeddings?.[0]?.values || [];
  }

  async embedBatch(texts: string[]): Promise<number[][]> {
    const cleaned = texts.map((t) => t.replace(/\n/g, " ").trim());
    const results: number[][] = [];
    for (const t of cleaned) {
      const res = await this.client.models.embedContent({
        model: this.model,
        contents: t,
      });
      results.push(res.embeddings?.[0]?.values || []);
    }
    return results;
  }
}

// ── OpenAI Embedding Adapter ─────────────────────────────────
class OpenAIEmbeddingProvider implements EmbeddingProvider {
  private client: OpenAI;
  private model: string;

  constructor() {
    this.client = new OpenAI({ apiKey: env.OPENAI_API_KEY });
    this.model = env.OPENAI_EMBEDDING_MODEL;
  }

  async embed(text: string): Promise<number[]> {
    const response = await this.client.embeddings.create({
      model: this.model,
      input: text.replace(/\n/g, " ").trim(),
    });
    return response.data[0].embedding;
  }

  async embedBatch(texts: string[]): Promise<number[][]> {
    const cleaned = texts.map((t) => t.replace(/\n/g, " ").trim());
    const response = await this.client.embeddings.create({
      model: this.model,
      input: cleaned,
    });
    return response.data
      .sort((a, b) => a.index - b.index)
      .map((d) => d.embedding);
  }
}

function createEmbeddingProvider(): EmbeddingProvider {
  if (
    env.GEMINI_API_KEY &&
    (!env.OPENAI_API_KEY || env.OPENAI_API_KEY.startsWith("sk-dummy"))
  ) {
    logger.info({ model: env.GEMINI_EMBEDDING_MODEL }, "Using Google Gemini Embedding Provider");
    return new GeminiEmbeddingProvider();
  }
  logger.info({ model: env.OPENAI_EMBEDDING_MODEL }, "Using OpenAI Embedding Provider");
  return new OpenAIEmbeddingProvider();
}

export const embeddingProvider: EmbeddingProvider = createEmbeddingProvider();
