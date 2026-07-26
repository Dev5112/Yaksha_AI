import { z } from "zod";

export const createAgentSchema = z.object({
  name: z.string().min(3).max(100),
  avatar: z.string().url().optional(),
  description: z.string().max(500).optional(),
  prompt: z.string().min(10).max(5000),
  personality: z.string().max(500).optional(),
  modelSelection: z.string().optional(),
  temperature: z.number().min(0).max(1).optional(),
  maxTokens: z.number().min(1).optional(),
  isPublished: z.boolean().optional(),
  knowledgeSources: z.array(z.string()).optional(),
  allowedTools: z.array(z.string()).optional(),
  organizationId: z.string().optional(),
  workspaceId: z.string().optional(),
});

export const updateAgentSchema = createAgentSchema.partial();

export type CreateAgentInput = z.infer<typeof createAgentSchema>;
export type UpdateAgentInput = z.infer<typeof updateAgentSchema>;
