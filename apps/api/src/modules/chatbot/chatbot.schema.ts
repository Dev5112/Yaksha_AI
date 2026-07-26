import { z } from "zod";

export const chatSchema = z.object({
  conversationId: z.string().optional(),
  message: z.string().min(1, "Message cannot be empty").max(4000),
  agentId: z.string().optional(),
  documentIds: z.array(z.string()).optional(),
});

export type ChatInput = z.infer<typeof chatSchema>;

export const evaluateAnswerSchema = z.object({
  conversationId: z.string(),
  messageId: z.string(),
  confidenceScore: z.number().min(0).max(100),
  hallucinationScore: z.number().min(0).max(1).optional(),
  sourceRelevanceScore: z.number().min(0).max(100).optional(),
  userFeedback: z.enum(["helpful", "not_helpful"]).optional(),
  userComments: z.string().optional(),
});
