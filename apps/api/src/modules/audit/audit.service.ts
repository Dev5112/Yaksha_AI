import { AuditLog } from "../../models/AuditLog";

export async function logAction(params: {
  actorId: string;
  actorType: "user" | "system" | "ai";
  action: string;
  targetId: string;
  targetType: string;
  beforeState?: Record<string, unknown> | null;
  afterState?: Record<string, unknown> | null;
}) {
  const log = new AuditLog(params);
  await log.save();
  return log;
}

export async function listAuditLogs(params: {
  page: number;
  limit: number;
  actorId?: string;
  targetType?: string;
  targetId?: string;
  action?: string;
  startDate?: string;
  endDate?: string;
}) {
  const { page, limit, actorId, targetType, targetId, action, startDate, endDate } = params;
  const filter: Record<string, unknown> = {};

  if (actorId) filter.actorId = actorId;
  if (targetType) filter.targetType = targetType;
  if (targetId) filter.targetId = targetId;
  if (action) filter.action = action;
  
  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) (filter.createdAt as any).$gte = new Date(startDate);
    if (endDate) (filter.createdAt as any).$lte = new Date(endDate);
  }

  const [data, total] = await Promise.all([
    AuditLog.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    AuditLog.countDocuments(filter),
  ]);

  return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
}
