import { z } from "zod";
import { UserRole } from "@yaksha/shared";

export const updateUserRoleSchema = z.object({
  role: z.enum([UserRole.USER, UserRole.MODERATOR, UserRole.ADMIN]),
});

export const updateReportStatusSchema = z.object({
  status: z.enum(["resolved", "dismissed"]),
});

export const adminUserSearchSchema = z.object({
  q: z.string().optional(),
  role: z.nativeEnum(UserRole).optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});
