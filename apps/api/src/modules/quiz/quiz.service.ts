import { Types } from "mongoose";
import { Quiz } from "../../models/Quiz";
import { aiProvider } from "../../lib/aiProvider";
import { env } from "../../config/env";
import { AppError } from "../../middleware/errorHandler";

export async function generateQuiz(topic: string, userId: string) {
  const prompt = `Generate a JSON object containing a quiz about "${topic}". 
The JSON should have a "title" string, a "description" string, and a "questions" array. 
Each question should have a "question" string, an "options" array of 4 strings, and an "answer" string (must match one option exactly).
Ensure valid JSON output without markdown blocks if possible.`;

  const responseText = await aiProvider.generateText(
    "You are a helpful teaching assistant that creates JSON quizzes.",
    [{ role: "user", content: prompt }]
  );

  try {
    const rawJson = responseText.replace(/```json\n?|\n?```/g, "").trim();
    const parsed = JSON.parse(rawJson);

    const quiz = await Quiz.create({
      title: parsed.title,
      description: parsed.description,
      questions: parsed.questions,
      createdBy: new Types.ObjectId(userId),
    });

    return quiz;
  } catch (error) {
    throw new AppError(500, "Failed to parse AI quiz response");
  }
}

export async function listQuizzes(userId: string) {
  return Quiz.find().sort({ createdAt: -1 }).limit(20).lean();
}
