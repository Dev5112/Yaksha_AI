import type { Request, Response, NextFunction } from "express";
import {
  listQuestions,
  getQuestion,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  voteQuestion,
  voteAnswer,
  createAnswer,
  updateAnswer,
  deleteAnswer,
  acceptAnswer,
  createComment,
  deleteComment,
  toggleQuestionBookmark,
  getLeaderboard,
  findSimilarQuestions,
  endorseUser,
} from "./community.service";
import {
  questionSearchSchema,
  createQuestionSchema,
  updateQuestionSchema,
  createAnswerSchema,
  updateAnswerSchema,
  createCommentSchema,
  voteSchema,
} from "./community.schema";

// ── Questions ────────────────────────────────────────────────
export async function listQuestionsHandler(
  req: Request, res: Response, next: NextFunction
) {
  try {
    const params = questionSearchSchema.parse(req.query);
    if (req.workspaceId) params.workspaceId = req.workspaceId;
    res.json(await listQuestions(params, req.user?.userId));
  } catch (err) { next(err); }
}

export async function getQuestionHandler(
  req: Request, res: Response, next: NextFunction
) {
  try {
    res.json(await getQuestion(req.params.id, req.user?.userId));
  } catch (err) { next(err); }
}

export async function getSimilarQuestionsHandler(
  req: Request, res: Response, next: NextFunction
) {
  try {
    const q = req.query.q as string;
    res.json(await findSimilarQuestions(q));
  } catch (err) { next(err); }
}

export async function createQuestionHandler(
  req: Request, res: Response, next: NextFunction
) {
  try {
    const data = createQuestionSchema.parse(req.body);
    if (req.organizationId) data.organizationId = req.organizationId;
    if (req.workspaceId) data.workspaceId = req.workspaceId;
    res.status(201).json(await createQuestion(data, req.user!.userId));
  } catch (err) { next(err); }
}

export async function updateQuestionHandler(
  req: Request, res: Response, next: NextFunction
) {
  try {
    const data = updateQuestionSchema.parse(req.body);
    res.json(await updateQuestion(req.params.id, data, req.user!.userId, req.user!.role));
  } catch (err) { next(err); }
}

export async function deleteQuestionHandler(
  req: Request, res: Response, next: NextFunction
) {
  try {
    await deleteQuestion(req.params.id, req.user!.userId, req.user!.role);
    res.status(204).send();
  } catch (err) { next(err); }
}

export async function voteQuestionHandler(
  req: Request, res: Response, next: NextFunction
) {
  try {
    const { value } = voteSchema.parse(req.body);
    const q = await voteQuestion(req.params.id, req.user!.userId, value);
    res.json({ votes: (q as any).votes, userVote: value });
  } catch (err) { next(err); }
}

export async function bookmarkQuestionHandler(
  req: Request, res: Response, next: NextFunction
) {
  try {
    res.json(await toggleQuestionBookmark(req.params.id, req.user!.userId));
  } catch (err) { next(err); }
}

// ── Answers ──────────────────────────────────────────────────
export async function createAnswerHandler(
  req: Request, res: Response, next: NextFunction
) {
  try {
    const data = createAnswerSchema.parse(req.body);
    if (req.organizationId) data.organizationId = req.organizationId;
    if (req.workspaceId) data.workspaceId = req.workspaceId;
    res.status(201).json(
      await createAnswer(req.params.questionId, data, req.user!.userId)
    );
  } catch (err) { next(err); }
}

export async function updateAnswerHandler(
  req: Request, res: Response, next: NextFunction
) {
  try {
    const data = updateAnswerSchema.parse(req.body);
    res.json(await updateAnswer(req.params.id, data, req.user!.userId, req.user!.role));
  } catch (err) { next(err); }
}

export async function deleteAnswerHandler(
  req: Request, res: Response, next: NextFunction
) {
  try {
    await deleteAnswer(req.params.id, req.user!.userId, req.user!.role);
    res.status(204).send();
  } catch (err) { next(err); }
}

export async function acceptAnswerHandler(
  req: Request, res: Response, next: NextFunction
) {
  try {
    res.json(await acceptAnswer(req.params.id, req.user!.userId));
  } catch (err) { next(err); }
}

export async function voteAnswerHandler(
  req: Request, res: Response, next: NextFunction
) {
  try {
    const { value } = voteSchema.parse(req.body);
    const a = await voteAnswer(req.params.id, req.user!.userId, value);
    res.json({ votes: (a as any).votes, userVote: value });
  } catch (err) { next(err); }
}

// ── Comments ─────────────────────────────────────────────────
export async function createCommentHandler(
  req: Request, res: Response, next: NextFunction
) {
  try {
    const data = createCommentSchema.parse(req.body);
    if (req.organizationId) data.organizationId = req.organizationId;
    if (req.workspaceId) data.workspaceId = req.workspaceId;
    const { parentType, parentId } = req.params as {
      parentType: "question" | "answer";
      parentId: string;
    };
    res.status(201).json(
      await createComment(parentType, parentId, data, req.user!.userId)
    );
  } catch (err) { next(err); }
}

export async function deleteCommentHandler(
  req: Request, res: Response, next: NextFunction
) {
  try {
    await deleteComment(req.params.id, req.user!.userId, req.user!.role);
    res.status(204).send();
  } catch (err) { next(err); }
}

// ── Leaderboard ──────────────────────────────────────────────
export async function getLeaderboardHandler(
  req: Request, res: Response, next: NextFunction
) {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const leaderboard = await getLeaderboard(limit);
    res.json(leaderboard);
  } catch (err) { next(err); }
}

export async function endorseUserHandler(
  req: Request, res: Response, next: NextFunction
) {
  try {
    const { skill } = req.body;
    if (!skill) return res.status(400).json({ error: "Skill is required" });
    const endorsement = await endorseUser(req.params.id, req.user!.userId, skill);
    res.status(201).json(endorsement);
  } catch (err) { next(err); }
}
