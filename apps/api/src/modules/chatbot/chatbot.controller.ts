import type { Request, Response, NextFunction } from "express";
import { v4 as uuidv4 } from "uuid";
import {
  streamChat,
  processDocument,
  listConversations,
  getConversation,
  deleteConversation,
  listDocuments,
  deleteDocumentAndChunks,
  evaluateAnswer,
  summarizeDocument,
  extractDocumentInfo,
} from "./chatbot.service";
import { chatSchema, evaluateAnswerSchema } from "./chatbot.schema";
import { KnowledgeDocument } from "../../models/Document";
import { uploadBuffer } from "../../lib/cloudinary";
import { AppError } from "../../middleware/errorHandler";
import { logger } from "../../lib/logger";
import { UserRole } from "@yaksha/shared";

// ── Chat (SSE streaming) ─────────────────────────────────────
export async function chatHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { conversationId, agentId, message, documentIds } = chatSchema.parse(req.body);

    // Set up SSE headers
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no"); // Disable nginx buffering
    res.flushHeaders();

    const sendEvent = (event: string, data: unknown) => {
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    const convId: string | undefined = conversationId;

    const { conversationId: finalConvId, sources } = await streamChat(
      req.user!.userId,
      message,
      convId,
      agentId,
      documentIds,
      (chunk: any) => {
        if (chunk.type === "text" && chunk.text) {
          sendEvent("text", { text: chunk.text });
        }
        if (chunk.type === "done") {
          // Will be sent after we have conversationId
        }
        if (chunk.type === "error") {
          sendEvent("error", { error: chunk.error });
        }
      }
    );

    sendEvent("done", {
      conversationId: finalConvId,
      sources,
    });

    res.end();
  } catch (err) {
    logger.error({ err }, "Chat stream error");
    if (!res.headersSent) {
      next(err);
    } else {
      res.write(`event: error\ndata: ${JSON.stringify({ error: "Stream error" })}\n\n`);
      res.end();
    }
  }
}

// ── Document Upload ──────────────────────────────────────────
export async function uploadDocumentHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.file) {
      throw new AppError(400, "No file uploaded");
    }

    const { originalname, buffer, mimetype } = req.file;

    // Create document record
    const doc = await KnowledgeDocument.create({
      filename: `${uuidv4()}-${originalname}`,
      originalName: originalname,
      mimeType: mimetype,
      uploaderId: req.user!.userId,
      status: "processing",
    });

    // Upload raw file to Cloudinary (optional — for retrieval/backup)
    let cloudinaryUrl: string | undefined;
    try {
      const result = await uploadBuffer(buffer, {
        folder: "yaksha/documents",
        resourceType: "raw",
        publicId: doc._id.toString(),
      });
      cloudinaryUrl = result.url;
      await KnowledgeDocument.findByIdAndUpdate(doc._id, {
        cloudinaryUrl,
      });
    } catch {
      // Cloudinary optional — continue without it
    }

    // Process asynchronously (don't block response)
    processDocument(doc._id.toString(), buffer, mimetype, originalname).catch(
      (err) => logger.error({ err, documentId: doc._id }, "Async doc processing error")
    );

    res.status(202).json({
      document: {
        id: doc._id,
        filename: doc.filename,
        originalName: originalname,
        status: "processing",
        createdAt: doc.createdAt,
      },
      message: "Document uploaded. Processing will complete shortly.",
    });
  } catch (err) {
    next(err);
  }
}

// ── Documents List ────────────────────────────────────────────
export async function listDocumentsHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const docs = await listDocuments(req.user!.userId);
    res.json(docs);
  } catch (err) {
    next(err);
  }
}

export async function summarizeDocumentHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const summary = await summarizeDocument(req.params.id, req.user!.userId);
    res.json({ summary });
  } catch (err) {
    next(err);
  }
}

export async function extractDocumentInfoHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const extractedData = await extractDocumentInfo(req.params.id, req.body.query, req.user!.userId);
    res.json({ extractedData });
  } catch (err) {
    next(err);
  }
}

export async function deleteDocumentHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    await deleteDocumentAndChunks(req.params.id, req.user!.userId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// ── Conversations ─────────────────────────────────────────────
export async function listConversationsHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    res.json(await listConversations(req.user!.userId));
  } catch (err) {
    next(err);
  }
}

export async function getConversationHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    res.json(await getConversation(req.params.id, req.user!.userId));
  } catch (err) {
    next(err);
  }
}

export async function deleteConversationHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    await deleteConversation(req.params.id, req.user!.userId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// ── Answer Evaluation ─────────────────────────────────────────
export async function evaluateAnswerHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const evaluationData = evaluateAnswerSchema.parse(req.body);
    const result = await evaluateAnswer(evaluationData, req.user!.userId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

// ── Voice STT (Speech-to-Text) ────────────────────────────────
export async function transcribeAudioHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.file) {
      throw new AppError(400, "No audio file uploaded");
    }

    // In a real implementation, we would send req.file.buffer to OpenAI Whisper
    // or Google Cloud Speech-to-Text API.
    // For now, we mock the transcription for demonstration.
    
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    res.json({
      text: "This is a simulated transcription of the uploaded audio.",
      duration: 5.2, // mock duration
    });
  } catch (err) {
    next(err);
  }
}
