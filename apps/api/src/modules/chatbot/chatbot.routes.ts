import { Router } from "express";
import {
  chatHandler,
  uploadDocumentHandler,
  listDocumentsHandler,
  deleteDocumentHandler,
  listConversationsHandler,
  getConversationHandler,
  deleteConversationHandler,
  evaluateAnswerHandler,
  transcribeAudioHandler,
  summarizeDocumentHandler,
  extractDocumentInfoHandler,
} from "./chatbot.controller";
import { authenticate } from "../../middleware/auth";
import { chatbotRateLimiter } from "../../middleware/rateLimit";
import { uploadDocument } from "../../middleware/upload";

const router = Router();

// All chatbot routes require authentication
router.use(authenticate);

// Chat — rate limited
router.post("/chat", chatbotRateLimiter, chatHandler);

// Voice STT
router.post("/transcribe", uploadDocument, transcribeAudioHandler);

// Answer Evaluation
router.post("/evaluate", evaluateAnswerHandler);

// Documents
router.get("/documents", listDocumentsHandler);
router.post("/documents", uploadDocument, uploadDocumentHandler);
router.post("/documents/:id/summarize", summarizeDocumentHandler);
router.post("/documents/:id/extract", extractDocumentInfoHandler);
router.delete("/documents/:id", deleteDocumentHandler);

// Conversations
router.get("/conversations", listConversationsHandler);
router.get("/conversations/:id", getConversationHandler);
router.delete("/conversations/:id", deleteConversationHandler);

export default router;
