import type { UserDTO } from "./user";

export interface ReportDTO {
  id: string;
  targetType: "question" | "answer" | "comment" | "faq";
  targetId: string;
  reporterId: string;
  reason: string;
  status: "pending" | "resolved" | "dismissed";
  createdAt: string;
}

export interface NotificationDTO {
  id: string;
  userId: string;
  type:
    | "mention"
    | "answer"
    | "comment"
    | "vote"
    | "accepted"
    | "system";
  payload: Record<string, unknown>;
  read: boolean;
  createdAt: string;
}

export interface AdminAnalytics {
  totalUsers: number;
  totalQuestions: number;
  totalAnswers: number;
  totalFAQs: number;
  pendingReports: number;
  dailyActiveUsers: DailyActiveUserPoint[];
  aiUsage: AIUsageSummary;
}

export interface DailyActiveUserPoint {
  date: string;
  count: number;
}

export interface AIUsageSummary {
  totalRequests: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  estimatedCostUSD: number;
}

export interface UserListResponse {
  data: UserDTO[];
  total: number;
  page: number;
  limit: number;
}

export interface CreateReportRequest {
  targetType: "question" | "answer" | "comment" | "faq";
  targetId: string;
  reason: string;
}

export interface UpdateReportStatusRequest {
  status: "resolved" | "dismissed";
}
