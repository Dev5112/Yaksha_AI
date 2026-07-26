import { Router } from "express";
import {
  listQuestionsHandler,
  getQuestionHandler,
  createQuestionHandler,
  updateQuestionHandler,
  deleteQuestionHandler,
  voteQuestionHandler,
  bookmarkQuestionHandler,
  createAnswerHandler,
  updateAnswerHandler,
  deleteAnswerHandler,
  acceptAnswerHandler,
  voteAnswerHandler,
  createCommentHandler,
  deleteCommentHandler,
  getLeaderboardHandler,
  getSimilarQuestionsHandler,
  endorseUserHandler,
} from "./community.controller";
import { authenticate, optionalAuth } from "../../middleware/auth";

const router = Router();

// Leaderboard
router.get("/leaderboard", optionalAuth, getLeaderboardHandler);
router.post("/users/:id/endorse", authenticate, endorseUserHandler);

// Questions
router.get("/questions", optionalAuth, listQuestionsHandler);
router.get("/questions/similar", authenticate, getSimilarQuestionsHandler);
router.post("/questions", authenticate, createQuestionHandler);
router.get("/questions/:id", optionalAuth, getQuestionHandler);
router.put("/questions/:id", authenticate, updateQuestionHandler);
router.delete("/questions/:id", authenticate, deleteQuestionHandler);
router.post("/questions/:id/vote", authenticate, voteQuestionHandler);
router.post("/questions/:id/bookmark", authenticate, bookmarkQuestionHandler);

// Answers
router.post("/questions/:questionId/answers", authenticate, createAnswerHandler);
router.put("/answers/:id", authenticate, updateAnswerHandler);
router.delete("/answers/:id", authenticate, deleteAnswerHandler);
router.post("/answers/:id/accept", authenticate, acceptAnswerHandler);
router.post("/answers/:id/vote", authenticate, voteAnswerHandler);

// Comments
router.post("/:parentType/:parentId/comments", authenticate, createCommentHandler);
router.delete("/comments/:id", authenticate, deleteCommentHandler);

export default router;
