export type ActorType = "user" | "system" | "ai";

export interface AuditLogDTO {
  id: string;
  actorId: string;
  actorType: ActorType;
  action: string;
  targetId: string;
  targetType: string;
  beforeState?: Record<string, unknown> | null;
  afterState?: Record<string, unknown> | null;
  createdAt: string;
}

export interface AuditLogQuery {
  page?: number;
  limit?: number;
  actorId?: string;
  targetType?: string;
  targetId?: string;
  action?: string;
  startDate?: string;
  endDate?: string;
}

export interface AuditLogListResponse {
  data: AuditLogDTO[];
  total: number;
  page: number;
  limit: number;
}
