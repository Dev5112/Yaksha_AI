import { z } from "zod";

export const createQuestionSchema = z.object({
  title: z.string().min(15, "Title must be at least 15 characters").max(300),
  body: z.string().min(30, "Body must be at least 30 characters"),
  tags: z.array(z.string().max(30)).max(5).optional().default([]),
  imageUrls: z.array(z.string().url()).max(5).optional().default([]),
  organizationId: z.string().optional(),
  workspaceId: z.string().optional(),
});

export const updateQuestionSchema = createQuestionSchema.partial();

export const questionSearchSchema = z.object({
  q: z.string().optional(),
  tags: z
    .union([z.string(), z.array(z.string())])
    .optional()
    .transform((v) => (typeof v === "string" ? [v] : v)),
  answered: z
    .string()
    .optional()
    .transform((v) => v === "true"),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(20),
  sortBy: z.enum(["createdAt", "votes", "activity"]).default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
  workspaceId: z.string().optional(),
});

export const createAnswerSchema = z.object({
  body: z.string().min(20, "Answer must be at least 20 characters"),
  imageUrls: z.array(z.string().url()).max(5).optional().default([]),
  organizationId: z.string().optional(),
  workspaceId: z.string().optional(),
});

export const updateAnswerSchema = createAnswerSchema.partial();

export const createCommentSchema = z.object({
  body: z.string().min(5).max(1000),
  organizationId: z.string().optional(),
  workspaceId: z.string().optional(),
});

export const voteSchema = z.object({
  value: z.union([z.literal(1), z.literal(-1), z.literal(0)]),
});

export const createReportSchema = z.object({
  targetType: z.enum(["question", "answer", "comment", "faq"]),
  targetId: z.string().min(1),
  reason: z.string().min(10).max(500),
});

export type CreateQuestionInput = z.infer<typeof createQuestionSchema>;
export type CreateAnswerInput = z.infer<typeof createAnswerSchema>;
export type CreateCommentInput = z.infer<typeof createCommentSchema>;
export type QuestionSearchInput = z.infer<typeof questionSearchSchema>;
