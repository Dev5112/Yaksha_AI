import { User } from "../../models/User";
import { Question } from "../../models/Question";
import { Answer } from "../../models/Answer";
import { Conversation } from "../../models/Conversation";
import { KnowledgeDocument } from "../../models/Document";

export async function getSystemAnalytics() {
  const [
    totalUsers,
    totalQuestions,
    totalAnswers,
    totalConversations,
    totalDocuments,
  ] = await Promise.all([
    User.countDocuments(),
    Question.countDocuments(),
    Answer.countDocuments(),
    Conversation.countDocuments(),
    KnowledgeDocument.countDocuments(),
  ]);

  return {
    totalUsers,
    totalQuestions,
    totalAnswers,
    totalConversations,
    totalDocuments,
    popularTopics: ["React", "AI", "TypeScript"], // Mocked for now
  };
}
