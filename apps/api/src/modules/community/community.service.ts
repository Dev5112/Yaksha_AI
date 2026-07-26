import { Types } from "mongoose";
import { Question } from "../../models/Question";
import { Answer } from "../../models/Answer";
import { Comment } from "../../models/Comment";
import { Notification } from "../../models/Notification";
import { Endorsement } from "../../models/Endorsement";
import { AppError } from "../../middleware/errorHandler";
import { UserRole } from "@yaksha/shared";
import type {
  CreateQuestionInput,
  CreateAnswerInput,
  CreateCommentInput,
  QuestionSearchInput,
} from "./community.schema";

// ── Questions ────────────────────────────────────────────────
export async function listQuestions(params: QuestionSearchInput, userId?: string) {
  const { q, tags, answered, page, limit, sortBy, order } = params;
  const filter: Record<string, unknown> = {};

  if (q) filter.$text = { $search: q };
  if (tags && tags.length > 0) filter.tags = { $in: tags };
  if (answered !== undefined) {
    filter.acceptedAnswerId = answered ? { $exists: true, $ne: null } : null;
  }
  if (params.workspaceId) {
    filter.workspaceId = new Types.ObjectId(params.workspaceId);
  }

  const sortOrder = order === "asc" ? 1 : -1;
  const sortField = sortBy === "activity" ? "updatedAt" : sortBy;

  const [data, total] = await Promise.all([
    Question.find(filter)
      .populate("authorId", "name avatarUrl")
      .sort({ [sortField]: sortOrder })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Question.countDocuments(filter),
  ]);

  return {
    data: data.map((q) => ({
      ...q,
      id: q._id.toString(),
      userVote: userId
        ? (q.votedBy.find((v) => v.userId.toString() === userId)?.value ?? 0)
        : undefined,
      isBookmarked: userId
        ? q.bookmarkedBy.some((id) => id.toString() === userId)
        : undefined,
    })),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function findSimilarQuestions(query: string) {
  if (!query || query.length < 3) return [];
  const similar = await Question.find(
    { $text: { $search: query } },
    { score: { $meta: "textScore" } }
  )
    .sort({ score: { $meta: "textScore" } })
    .limit(3)
    .select("title _id answerCount votes")
    .lean();
    
  return similar.map(q => ({
    id: q._id.toString(),
    title: q.title,
    answerCount: q.answerCount,
    votes: q.votes,
  }));
}

export async function getQuestion(id: string, userId?: string) {
  const question = await Question.findById(id)
    .populate("authorId", "name avatarUrl")
    .lean();
  if (!question) throw new AppError(404, "Question not found");

  const answers = await Answer.find({ questionId: new Types.ObjectId(id) })
    .populate("authorId", "name avatarUrl")
    .sort({ isAccepted: -1, votes: -1, createdAt: 1 })
    .lean();

  const comments = await Comment.find({
    parentType: "question",
    parentId: new Types.ObjectId(id),
  })
    .populate("authorId", "name avatarUrl")
    .sort({ createdAt: 1 })
    .lean();

  return {
    question: {
      ...question,
      id: question._id.toString(),
      userVote: userId
        ? (question.votedBy.find(
            (v) => v.userId.toString() === userId
          )?.value ?? 0)
        : undefined,
    },
    answers: answers.map((a) => ({
      ...a,
      id: a._id.toString(),
      userVote: userId
        ? (a.votedBy.find((v) => v.userId.toString() === userId)?.value ?? 0)
        : undefined,
    })),
    comments: comments.map((c) => ({ ...c, id: c._id.toString() })),
  };
}

export async function createQuestion(
  data: CreateQuestionInput,
  authorId: string
) {
  return Question.create({
    ...data,
    authorId: new Types.ObjectId(authorId),
    organizationId: data.organizationId ? new Types.ObjectId(data.organizationId) : undefined,
    workspaceId: data.workspaceId ? new Types.ObjectId(data.workspaceId) : undefined,
  });
}

export async function updateQuestion(
  id: string,
  data: Partial<CreateQuestionInput>,
  userId: string,
  role: UserRole
) {
  const question = await Question.findById(id);
  if (!question) throw new AppError(404, "Question not found");

  const isOwner = question.authorId.toString() === userId;
  const isMod = [UserRole.MODERATOR, UserRole.ADMIN].includes(role);
  if (!isOwner && !isMod) throw new AppError(403, "Not authorized");

  Object.assign(question, data);
  return question.save();
}

export async function deleteQuestion(
  id: string,
  userId: string,
  role: UserRole
) {
  const question = await Question.findById(id);
  if (!question) throw new AppError(404, "Question not found");

  const isOwner = question.authorId.toString() === userId;
  const isMod = [UserRole.MODERATOR, UserRole.ADMIN].includes(role);
  if (!isOwner && !isMod) throw new AppError(403, "Not authorized");

  await question.deleteOne();
  await Answer.deleteMany({ questionId: question._id });
  await Comment.deleteMany({ parentId: question._id });
}

// ── Voting ───────────────────────────────────────────────────
async function applyVote(
  model: typeof Question | typeof Answer,
  id: string,
  userId: string,
  value: 1 | -1 | 0
) {
  const doc = await (model as any).findById(id);
  if (!doc) throw new AppError(404, "Document not found");

  const existing = (doc as any).votedBy.find(
    (v: any) => v.userId.toString() === userId
  );
  const prevValue = existing?.value ?? 0;

  if (value === 0) {
    (doc as any).votedBy = (doc as any).votedBy.filter(
      (v: any) => v.userId.toString() !== userId
    );
    (doc as any).votes -= prevValue;
  } else if (existing) {
    (doc as any).votes -= prevValue;
    (doc as any).votes += value;
    existing.value = value;
  } else {
    (doc as any).votedBy.push({ userId: new Types.ObjectId(userId), value });
    (doc as any).votes += value;
  }

  return doc.save();
}

export const voteQuestion = (id: string, userId: string, value: 1 | -1 | 0) =>
  applyVote(Question, id, userId, value);

export const voteAnswer = (id: string, userId: string, value: 1 | -1 | 0) =>
  applyVote(Answer, id, userId, value);

// ── Answers ──────────────────────────────────────────────────
export async function createAnswer(
  questionId: string,
  data: CreateAnswerInput,
  authorId: string
) {
  const question = await Question.findById(questionId);
  if (!question) throw new AppError(404, "Question not found");

  const answer = await Answer.create({
    ...data,
    questionId: new Types.ObjectId(questionId),
    authorId: new Types.ObjectId(authorId),
    organizationId: data.organizationId ? new Types.ObjectId(data.organizationId) : undefined,
    workspaceId: data.workspaceId ? new Types.ObjectId(data.workspaceId) : undefined,
  });

  await Question.findByIdAndUpdate(questionId, { $inc: { answerCount: 1 } });

  // Notify question owner
  if (question.authorId.toString() !== authorId) {
    await Notification.create({
      userId: question.authorId,
      type: "answer",
      payload: { questionId, answerId: answer._id, answeredBy: authorId },
    });
  }

  return answer;
}

export async function updateAnswer(
  id: string,
  data: Partial<CreateAnswerInput>,
  userId: string,
  role: UserRole
) {
  const answer = await Answer.findById(id);
  if (!answer) throw new AppError(404, "Answer not found");

  const isOwner = answer.authorId.toString() === userId;
  const isMod = [UserRole.MODERATOR, UserRole.ADMIN].includes(role);
  if (!isOwner && !isMod) throw new AppError(403, "Not authorized");

  Object.assign(answer, data);
  return answer.save();
}

export async function deleteAnswer(id: string, userId: string, role: UserRole) {
  const answer = await Answer.findById(id);
  if (!answer) throw new AppError(404, "Answer not found");

  const isOwner = answer.authorId.toString() === userId;
  const isMod = [UserRole.MODERATOR, UserRole.ADMIN].includes(role);
  if (!isOwner && !isMod) throw new AppError(403, "Not authorized");

  await answer.deleteOne();
  await Question.findByIdAndUpdate(answer.questionId, {
    $inc: { answerCount: -1 },
  });
}

export async function acceptAnswer(answerId: string, userId: string) {
  const answer = await Answer.findById(answerId);
  if (!answer) throw new AppError(404, "Answer not found");

  const question = await Question.findById(answer.questionId);
  if (!question) throw new AppError(404, "Question not found");

  if (question.authorId.toString() !== userId) {
    throw new AppError(403, "Only the question owner can accept an answer");
  }

  // Un-accept previous
  if (question.acceptedAnswerId) {
    await Answer.findByIdAndUpdate(question.acceptedAnswerId, {
      isAccepted: false,
    });
  }

  answer.isAccepted = true;
  await answer.save();

  question.acceptedAnswerId = answer._id as any;
  await question.save();

  // Notify answer author
  if (answer.authorId.toString() !== userId) {
    await Notification.create({
      userId: answer.authorId,
      type: "accepted",
      payload: {
        questionId: question._id,
        answerId: answer._id,
      },
    });
  }

  return answer;
}

// ── Comments ─────────────────────────────────────────────────
export async function createComment(
  parentType: "question" | "answer",
  parentId: string,
  data: CreateCommentInput,
  authorId: string
) {
  // Parse @mentions: match @username patterns
  const mentionMatches = data.body.match(/@(\w+)/g) ?? [];
  // Store raw for now — resolve IDs in a notification phase 2
  const mentionedUserIds: Types.ObjectId[] = [];

  const comment = await Comment.create({
    parentType,
    parentId: new Types.ObjectId(parentId),
    authorId: new Types.ObjectId(authorId),
    body: data.body,
    mentionedUserIds,
    organizationId: data.organizationId ? new Types.ObjectId(data.organizationId) : undefined,
    workspaceId: data.workspaceId ? new Types.ObjectId(data.workspaceId) : undefined,
  });

  return comment;
}

export async function deleteComment(
  id: string,
  userId: string,
  role: UserRole
) {
  const comment = await Comment.findById(id);
  if (!comment) throw new AppError(404, "Comment not found");

  const isOwner = comment.authorId.toString() === userId;
  const isMod = [UserRole.MODERATOR, UserRole.ADMIN].includes(role);
  if (!isOwner && !isMod) throw new AppError(403, "Not authorized");

  await comment.deleteOne();
}

// ── Bookmarks ────────────────────────────────────────────────
export async function toggleQuestionBookmark(questionId: string, userId: string) {
  const question = await Question.findById(questionId);
  if (!question) throw new AppError(404, "Question not found");

  const uid = new Types.ObjectId(userId);
  const idx = question.bookmarkedBy.findIndex(
    (id) => id.toString() === userId
  );

  if (idx === -1) {
    question.bookmarkedBy.push(uid);
  } else {
    question.bookmarkedBy.splice(idx, 1);
  }

  await question.save();
  return { bookmarked: idx === -1 };
}

// ── Leaderboard ──────────────────────────────────────────────
import { Reputation } from "../../models/Reputation";

export async function getLeaderboard(limit = 10) {
  const leaderboard = await Reputation.find()
    .sort({ points: -1 })
    .limit(limit)
    .populate("userId", "name avatarUrl")
    .lean();
    
  return leaderboard.map(entry => ({
    id: entry._id.toString(),
    userId: entry.userId,
    points: entry.points,
    badges: entry.badges,
  }));
}

export async function endorseUser(endorseeId: string, endorserId: string, skill: string) {
  if (endorseeId === endorserId) throw new AppError(400, "You cannot endorse yourself");

  try {
    const endorsement = await Endorsement.create({
      endorseeId: new Types.ObjectId(endorseeId),
      endorserId: new Types.ObjectId(endorserId),
      skill,
    });

    await Reputation.findOneAndUpdate(
      { userId: new Types.ObjectId(endorseeId) },
      { $inc: { points: 5 } },
      { upsert: true }
    );

    await Notification.create({
      userId: new Types.ObjectId(endorseeId),
      type: "badge", // reusing badge logic for simple frontend rendering
      payload: { title: `Endorsed for ${skill}` },
    });

    return endorsement;
  } catch (error: any) {
    if (error.code === 11000) {
      throw new AppError(400, "You have already endorsed this user for this skill");
    }
    throw error;
  }
}
