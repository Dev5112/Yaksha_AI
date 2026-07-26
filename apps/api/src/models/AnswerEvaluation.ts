import mongoose, { Document, Schema, Types } from "mongoose";

export interface IAnswerEvaluation extends Document {
  conversationId: Types.ObjectId;
  messageId: Types.ObjectId; // References the specific message in Conversation
  confidenceScore: number;
  hallucinationScore?: number; // 0 (none) to 1 (high)
  sourceRelevanceScore?: number;
  userFeedback?: "helpful" | "not_helpful";
  userComments?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AnswerEvaluationSchema = new Schema<IAnswerEvaluation>(
  {
    conversationId: { type: Schema.Types.ObjectId, ref: "Conversation", required: true },
    messageId: { type: Schema.Types.ObjectId, required: true },
    confidenceScore: { type: Number, required: true, min: 0, max: 100 },
    hallucinationScore: { type: Number, min: 0, max: 1 },
    sourceRelevanceScore: { type: Number, min: 0, max: 100 },
    userFeedback: { type: String, enum: ["helpful", "not_helpful"] },
    userComments: { type: String, trim: true },
  },
  { timestamps: true }
);

export const AnswerEvaluation = mongoose.model<IAnswerEvaluation>("AnswerEvaluation", AnswerEvaluationSchema);
