import { z } from "zod";

export const createFAQSchema = z.object({
  title: z.string().min(10, "Title must be at least 10 characters").max(200),
  body: z.string().min(20, "Body must be at least 20 characters"),
  categoryId: z.string().optional(),
  tags: z.array(z.string().max(30)).max(10).optional().default([]),
  organizationId: z.string().optional(),
  workspaceId: z.string().optional(),
});

export const updateFAQSchema = createFAQSchema.partial();

export const faqSearchSchema = z.object({
  q: z.string().optional(),
  categoryId: z.string().optional(),
  tags: z
    .union([z.string(), z.array(z.string())])
    .optional()
    .transform((v) => (typeof v === "string" ? [v] : v)),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(20),
  sortBy: z.enum(["createdAt", "votes", "updatedAt"]).default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
  workspaceId: z.string().optional(),
});

export const createCategorySchema = z.object({
  name: z.string().min(2).max(60),
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens"),
  description: z.string().max(300).optional(),
  organizationId: z.string().optional(),
  workspaceId: z.string().optional(),
});

export const voteSchema = z.object({
  value: z.union([z.literal(1), z.literal(-1), z.literal(0)]),
});

export type CreateFAQInput = z.infer<typeof createFAQSchema>;
export type UpdateFAQInput = z.infer<typeof updateFAQSchema>;
export type FAQSearchInput = z.infer<typeof faqSearchSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type VoteInput = z.infer<typeof voteSchema>;
