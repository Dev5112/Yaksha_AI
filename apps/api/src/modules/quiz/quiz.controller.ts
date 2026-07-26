import type { Request, Response, NextFunction } from "express";
import { generateQuiz, listQuizzes } from "./quiz.service";

export async function generateQuizHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const quiz = await generateQuiz(req.body.topic, req.user!.userId);
    res.json(quiz);
  } catch (err) {
    next(err);
  }
}

export async function listQuizzesHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const quizzes = await listQuizzes(req.user!.userId);
    res.json(quizzes);
  } catch (err) {
    next(err);
  }
}
