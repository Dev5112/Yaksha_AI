import pdf from "pdf-parse";
import mammoth from "mammoth";
import { KnowledgeDocument } from "../../models/Document";
import { Chunk } from "../../models/Chunk";
import { Conversation } from "../../models/Conversation";
import { embeddingProvider } from "../../lib/embeddingProvider";
import { aiProvider, type StreamChunk } from "../../lib/aiProvider";
import { Agent } from "../../models/Agent";
import { AppError } from "../../middleware/errorHandler";
import { logger } from "../../lib/logger";
import { Types } from "mongoose";

const CHUNK_SIZE = 800; // characters per chunk
const CHUNK_OVERLAP = 100;
const MAX_CONTEXT_MESSAGES = 8; // last N messages for context window
const TOP_K_CHUNKS = 5; // retrieve top-5 relevant chunks

// ── Document Processing ──────────────────────────────────────

export async function parseDocument(
  buffer: Buffer,
  mimeType: string
): Promise<string> {
  if (mimeType === "application/pdf") {
    const data = await pdf(buffer);
    return data.text;
  }

  if (
    mimeType ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  if (mimeType === "text/plain") {
    return buffer.toString("utf-8");
  }

  throw new AppError(400, `Unsupported document type: ${mimeType}`);
}

function chunkText(text: string): string[] {
  const chunks: string[] = [];
  let start = 0;

  while (start < text.length) {
    const end = Math.min(start + CHUNK_SIZE, text.length);
    chunks.push(text.slice(start, end).trim());
    start += CHUNK_SIZE - CHUNK_OVERLAP;
  }

  return chunks.filter((c) => c.length > 50); // drop tiny chunks
}

export async function processDocument(
  documentId: string,
  buffer: Buffer,
  mimeType: string,
  originalName: string
): Promise<void> {
  try {
    await KnowledgeDocument.findByIdAndUpdate(documentId, {
      status: "processing",
    });

    const text = await parseDocument(buffer, mimeType);
    const chunks = chunkText(text);

    logger.info(
      { documentId, chunks: chunks.length },
      "Embedding document chunks"
    );

    // Batch embed in groups of 20 to stay within API limits
    const BATCH_SIZE = 20;
    for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
      const batch = chunks.slice(i, i + BATCH_SIZE);
      const embeddings = await embeddingProvider.embedBatch(batch);

      const chunkDocs = batch.map((text, j) => ({
        documentId: new Types.ObjectId(documentId),
        text,
        embedding: embeddings[j],
        metadata: {
          chunkIndex: i + j,
        },
      }));

      await Chunk.insertMany(chunkDocs);
    }

    await KnowledgeDocument.findByIdAndUpdate(documentId, {
      status: "ready",
      chunkCount: chunks.length,
    });

    logger.info({ documentId, chunks: chunks.length }, "Document processed successfully");
  } catch (error) {
    logger.error({ err: error, documentId }, "Document processing failed");
    await KnowledgeDocument.findByIdAndUpdate(documentId, {
      status: "failed",
      errorMessage: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

// ── Vector Retrieval ─────────────────────────────────────────

export async function retrieveRelevantChunks(
  query: string,
  topK: number = TOP_K_CHUNKS,
  documentIds?: Types.ObjectId[]
) {
  try {
    const queryEmbedding = await embeddingProvider.embed(query);
    
    const matchFilter: any = { "document.status": "ready" };
    if (documentIds && documentIds.length > 0) {
      matchFilter.documentId = { $in: documentIds };
    }

    // MongoDB Atlas Vector Search aggregation pipeline
    const results = await Chunk.aggregate([
      {
        $vectorSearch: {
          index: "vector_index",
          path: "embedding",
          queryVector: queryEmbedding,
          numCandidates: topK * 10,
          limit: topK,
        },
      },
      {
        $lookup: {
          from: "documents",
          localField: "documentId",
          foreignField: "_id",
          as: "document",
        },
      },
      {
        $unwind: "$document",
      },
      {
        $project: {
          text: 1,
          documentId: 1,
          "document.originalName": 1,
          "document.status": 1,
          score: { $meta: "vectorSearchScore" },
        },
      },
      {
        $match: matchFilter,
      },
    ]);

    return results.map((r) => ({
      documentId: r.documentId.toString(),
      documentName: r.document.originalName,
      chunkText: r.text,
      score: r.score,
    }));
  } catch (error) {
    logger.warn({ err: error }, "Vector search unavailable (e.g. non-Atlas DB), proceeding without context");
    return [];
  }
}

// ── Chat (SSE Streaming) ─────────────────────────────────────

const RAG_SYSTEM_PROMPT = `You are Yaksha AI — a helpful, accurate, and concise knowledge assistant.

When answering questions:
1. If context documents are provided, base your answers primarily on them and always cite the source document when drawing from it.
2. If the context doesn't contain relevant information, or no context is provided, you may use your general knowledge to answer the user's question.
3. Be concise but thorough.
4. Format responses in markdown when helpful.`;

export async function streamChat(
  userId: string,
  message: string,
  conversationId: string | undefined,
  agentId: string | undefined,
  documentIds: string[] | undefined,
  onChunk: (chunk: StreamChunk) => void
): Promise<{ conversationId: string; sources: any[] }> {
  // Get agent if specified
  let agent = null;
  if (agentId) {
    agent = await Agent.findById(agentId);
    if (!agent) throw new AppError(404, "Agent not found");
  }

  // Get or create conversation
  let conversation = conversationId
    ? await Conversation.findOne({
        _id: new Types.ObjectId(conversationId),
        userId: new Types.ObjectId(userId),
      })
    : null;

  if (conversationId && !conversation) {
    throw new AppError(404, "Conversation not found");
  }

  if (!conversation) {
    conversation = await Conversation.create({
      userId: new Types.ObjectId(userId),
      agentId: agentId ? new Types.ObjectId(agentId) : undefined,
      messages: [],
    });
  }

  // Intent Classification (Multi-Agent Router)
  let routedAgentType = "general";
  if (!agent) {
    const intentPrompt = `You are an intent classifier for a knowledge platform. 
Categorize the user's message into exactly one of these agents: 
- 'faq': Questions about general platform usage or common FAQs.
- 'document': Questions requiring reading uploaded documents or technical PDFs.
- 'community': Questions asking for community discussions, opinions, or solutions.
- 'analytics': Questions about platform stats, trends, or user data.
- 'general': Any other casual conversation.

Reply with ONLY the agent name (e.g., 'document'). Do not add any punctuation or explanation.`;
    try {
      const intentResult = await aiProvider.generateText(intentPrompt, [
        { role: "user", content: message },
      ]);
      const intent = intentResult.trim().toLowerCase();
      if (["faq", "document", "community", "analytics"].includes(intent)) {
        routedAgentType = intent;
        logger.info({ intent }, "Multi-Agent Router classification");
      }
    } catch (e) {
      logger.warn({ err: e }, "Intent classification failed, falling back to general");
    }
  } else {
    routedAgentType = agent.agentType || "general";
  }

  let sources: any[] = [];
  let contextText = "";

  // Route logic based on agentType
  if (routedAgentType === "document" || routedAgentType === "general") {
    // Combine agent's knowledge sources with user-selected documentIds
    let searchDocs: Types.ObjectId[] | undefined = undefined;
    
    if (agent?.knowledgeSources || (documentIds && documentIds.length > 0)) {
      searchDocs = [
        ...(agent?.knowledgeSources || []),
        ...(documentIds ? documentIds.map(id => new Types.ObjectId(id)) : [])
      ];
    }
    
    // Retrieve relevant context from documents
    sources = await retrieveRelevantChunks(
      message,
      TOP_K_CHUNKS,
      searchDocs
    );

    if (sources.length > 0) {
      contextText = `\n\n--- KNOWLEDGE BASE CONTEXT ---\n${sources
        .map(
          (s, i) =>
            `[${i + 1}] From "${s.documentName}":\n${s.chunkText}`
        )
        .join("\n\n")}\n--- END CONTEXT ---`;
    }
  } else if (routedAgentType === "faq") {
    // We would retrieve FAQs here, but for now we'll just set a specific prompt
    contextText = `\n\n[System note: The user is asking an FAQ. Provide a concise, official answer.]`;
  } else if (routedAgentType === "community") {
    contextText = `\n\n[System note: The user is asking about community discussions. Reference general community knowledge.]`;
  } else if (routedAgentType === "analytics") {
    contextText = `\n\n[System note: The user is asking about analytics. You do not have real-time DB access yet, so give a generalized response.]`;
  }

  // Build message history (last N turns for context window)
  const historyMessages = conversation.messages
    .slice(-MAX_CONTEXT_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content }));

  const userMessage = { role: "user" as const, content: message + contextText };

  // Save user message
  conversation.messages.push({
    role: "user",
    content: message,
    createdAt: new Date(),
  });

  let assistantContent = "";

  const systemPrompt = agent ? agent.prompt : RAG_SYSTEM_PROMPT;

  const { inputTokens, outputTokens } = await aiProvider.streamChat(
    systemPrompt,
    [...historyMessages, userMessage],
    (chunk) => {
      if (chunk.type === "text" && chunk.text) {
        assistantContent += chunk.text;
      }
      onChunk(chunk);
    }
  );

  // Save assistant response with sources and token usage
  conversation.messages.push({
    role: "assistant",
    content: assistantContent,
    sources: sources.map((s) => ({
      documentId: new Types.ObjectId(s.documentId),
      documentName: s.documentName,
      chunkText: s.chunkText,
      score: s.score,
    })),
    inputTokens,
    outputTokens,
    createdAt: new Date(),
  });

  await conversation.save();

  return { conversationId: conversation._id.toString(), sources };
}

// ── Conversation Management ──────────────────────────────────

export async function listConversations(userId: string) {
  return Conversation.find({ userId: new Types.ObjectId(userId) })
    .select({ _id: 1, createdAt: 1, updatedAt: 1, messages: { $slice: 1 } })
    .sort({ updatedAt: -1 })
    .limit(50)
    .lean();
}

export async function getConversation(id: string, userId: string) {
  const conv = await Conversation.findOne({
    _id: new Types.ObjectId(id),
    userId: new Types.ObjectId(userId),
  }).lean();

  if (!conv) throw new AppError(404, "Conversation not found");
  return conv;
}

export async function deleteConversation(id: string, userId: string) {
  const conv = await Conversation.findOneAndDelete({
    _id: new Types.ObjectId(id),
    userId: new Types.ObjectId(userId),
  });
  if (!conv) throw new AppError(404, "Conversation not found");
}

// ── Document Management ──────────────────────────────────────

export async function listDocuments(userId: string) {
  return KnowledgeDocument.find({ uploaderId: new Types.ObjectId(userId) })
    .sort({ createdAt: -1 })
    .lean();
}

export async function deleteDocumentAndChunks(id: string, userId: string) {
  const doc = await KnowledgeDocument.findOne({
    _id: new Types.ObjectId(id),
    uploaderId: new Types.ObjectId(userId),
  });
  if (!doc) throw new AppError(404, "Document not found");

  await Chunk.deleteMany({ documentId: doc._id });
  await doc.deleteOne();
}

export async function summarizeDocument(id: string, userId: string) {
  const doc = await KnowledgeDocument.findOne({
    _id: new Types.ObjectId(id),
    uploaderId: new Types.ObjectId(userId),
  });
  if (!doc) throw new AppError(404, "Document not found");

  const chunks = await Chunk.find({ documentId: doc._id }).limit(10).lean();
  const text = chunks.map(c => c.text).join("\n\n");

  const summary = await aiProvider.generateText(
    "You are a summarization assistant. Summarize the following document text concisely.",
    [{ role: "user", content: text }]
  );

  return summary;
}

export async function extractDocumentInfo(id: string, query: string, userId: string) {
  const doc = await KnowledgeDocument.findOne({
    _id: new Types.ObjectId(id),
    uploaderId: new Types.ObjectId(userId),
  });
  if (!doc) throw new AppError(404, "Document not found");

  const chunks = await retrieveRelevantChunks(query, TOP_K_CHUNKS, [doc._id]);
  const context = chunks.map(c => c.chunkText).join("\n\n");

  const extraction = await aiProvider.generateText(
    "You are a data extraction assistant. Extract the requested information from the provided context. If it's not present, say so.",
    [{ role: "user", content: `Context:\n${context}\n\nQuery:\n${query}` }]
  );

  return extraction;
}

// ── Answer Evaluation ────────────────────────────────────────

import { AnswerEvaluation } from "../../models/AnswerEvaluation";

export async function evaluateAnswer(
  data: {
    conversationId: string;
    messageId: string;
    confidenceScore: number;
    hallucinationScore?: number;
    sourceRelevanceScore?: number;
    userFeedback?: "helpful" | "not_helpful";
    userComments?: string;
  },
  userId: string
) {
  // Ensure conversation belongs to user
  const conv = await Conversation.findOne({
    _id: new Types.ObjectId(data.conversationId),
    userId: new Types.ObjectId(userId),
  });

  if (!conv) {
    throw new AppError(404, "Conversation not found");
  }

  // Create or update evaluation
  const evaluation = await AnswerEvaluation.findOneAndUpdate(
    {
      conversationId: new Types.ObjectId(data.conversationId),
      messageId: new Types.ObjectId(data.messageId),
    },
    {
      $set: {
        confidenceScore: data.confidenceScore,
        hallucinationScore: data.hallucinationScore,
        sourceRelevanceScore: data.sourceRelevanceScore,
        userFeedback: data.userFeedback,
        userComments: data.userComments,
      },
    },
    { upsert: true, new: true }
  );

  return evaluation;
}
