import mongoose, { Document, Schema, Types } from "mongoose";

export interface IQuizQuestion {
  question: string;
  type: "mcq" | "true_false" | "short_answer";
  options?: string[]; // for mcq
  correctAnswer: string;
}

export interface IQuiz extends Document {
  title: string;
  documentId?: Types.ObjectId;
  faqId?: Types.ObjectId;
  questions: IQuizQuestion[];
  difficulty: "easy" | "medium" | "hard";
  createdAt: Date;
  updatedAt: Date;
}

const QuizQuestionSchema = new Schema<IQuizQuestion>(
  {
    question: { type: String, required: true },
    type: { type: String, enum: ["mcq", "true_false", "short_answer"], required: true },
    options: [{ type: String }],
    correctAnswer: { type: String, required: true },
  },
  { _id: false }
);

const QuizSchema = new Schema<IQuiz>(
  {
    title: { type: String, required: true },
    documentId: { type: Schema.Types.ObjectId, ref: "Document" },
    faqId: { type: Schema.Types.ObjectId, ref: "FAQ" },
    questions: [QuizQuestionSchema],
    difficulty: { type: String, enum: ["easy", "medium", "hard"], required: true },
  },
  { timestamps: true }
);

export const Quiz = mongoose.model<IQuiz>("Quiz", QuizSchema);
