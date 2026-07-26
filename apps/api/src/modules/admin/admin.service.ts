import { User } from "../../models/User";
import { Question } from "../../models/Question";
import { Answer } from "../../models/Answer";
import { FAQ } from "../../models/FAQ";
import { Report } from "../../models/Report";
import { Conversation } from "../../models/Conversation";
import { AppError } from "../../middleware/errorHandler";
import { UserRole } from "@yaksha/shared";
import { Types } from "mongoose";

export async function listUsers(params: {
  q?: string;
  role?: UserRole;
  page: number;
  limit: number;
}) {
  const { q, role, page, limit } = params;
  const filter: Record<string, unknown> = {};

  if (q) filter.$text = { $search: q };
  if (role) filter.role = role;

  const [data, total] = await Promise.all([
    User.find(filter)
      .select("-passwordHash -refreshTokenHash -resetPasswordToken")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function updateUserRole(userId: string, role: UserRole) {
  const user = await User.findByIdAndUpdate(
    userId,
    { role },
    { new: true }
  ).select("-passwordHash -refreshTokenHash");

  if (!user) throw new AppError(404, "User not found");
  return user;
}

export async function deleteUser(userId: string, requesterId: string) {
  if (userId === requesterId) {
    throw new AppError(400, "Cannot delete your own account");
  }
  const user = await User.findByIdAndDelete(userId);
  if (!user) throw new AppError(404, "User not found");
}

export async function listReports(params: {
  status?: "pending" | "resolved" | "dismissed";
  page: number;
  limit: number;
}) {
  const { status, page, limit } = params;
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;

  const [data, total] = await Promise.all([
    Report.find(filter)
      .populate("reporterId", "name email")
      .populate("resolvedBy", "name")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Report.countDocuments(filter),
  ]);

  return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function updateReportStatus(
  reportId: string,
  status: "resolved" | "dismissed",
  resolverId: string
) {
  const report = await Report.findByIdAndUpdate(
    reportId,
    { status, resolvedBy: new Types.ObjectId(resolverId), resolvedAt: new Date() },
    { new: true }
  );
  if (!report) throw new AppError(404, "Report not found");
  return report;
}

export async function getAnalytics() {
  const [
    totalUsers,
    totalQuestions,
    totalAnswers,
    totalFAQs,
    pendingReports,
  ] = await Promise.all([
    User.countDocuments(),
    Question.countDocuments(),
    Answer.countDocuments(),
    FAQ.countDocuments(),
    Report.countDocuments({ status: "pending" }),
  ]);

  // Daily active users — users who have sent messages in the last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const dailyActiveUsersRaw = await Conversation.aggregate([
    { $match: { updatedAt: { $gte: thirtyDaysAgo } } },
    {
      $group: {
        _id: {
          year: { $year: "$updatedAt" },
          month: { $month: "$updatedAt" },
          day: { $dayOfMonth: "$updatedAt" },
          userId: "$userId",
        },
      },
    },
    {
      $group: {
        _id: {
          year: "$_id.year",
          month: "$_id.month",
          day: "$_id.day",
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1, "_id.day": 1 } },
  ]);

  const dailyActiveUsers = dailyActiveUsersRaw.map((d) => ({
    date: `${d._id.year}-${String(d._id.month).padStart(2, "0")}-${String(
      d._id.day
    ).padStart(2, "0")}`,
    count: d.count,
  }));

  // AI usage from conversation messages
  const aiUsageRaw = await Conversation.aggregate([
    { $unwind: "$messages" },
    { $match: { "messages.role": "assistant" } },
    {
      $group: {
        _id: null,
        totalRequests: { $sum: 1 },
        totalInputTokens: { $sum: "$messages.inputTokens" },
        totalOutputTokens: { $sum: "$messages.outputTokens" },
      },
    },
  ]);

  const usage = aiUsageRaw[0] ?? {
    totalRequests: 0,
    totalInputTokens: 0,
    totalOutputTokens: 0,
  };

  // Claude Sonnet 3.5 pricing: $3/1M input, $15/1M output (approximate)
  const estimatedCostUSD =
    (usage.totalInputTokens / 1_000_000) * 3 +
    (usage.totalOutputTokens / 1_000_000) * 15;

  return {
    totalUsers,
    totalQuestions,
    totalAnswers,
    totalFAQs,
    pendingReports,
    dailyActiveUsers,
    aiUsage: {
      totalRequests: usage.totalRequests,
      totalInputTokens: usage.totalInputTokens ?? 0,
      totalOutputTokens: usage.totalOutputTokens ?? 0,
      estimatedCostUSD: Math.round(estimatedCostUSD * 100) / 100,
    },
  };
}
