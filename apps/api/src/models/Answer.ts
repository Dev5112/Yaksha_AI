import mongoose, { Document, Schema, Types } from "mongoose";

export interface IAnswer extends Document {
  questionId: Types.ObjectId;
  body: string;
  authorId: Types.ObjectId;
  votes: number;
  votedBy: { userId: Types.ObjectId; value: 1 | -1 }[];
  isAccepted: boolean;
  imageUrls: string[];
  organizationId?: Types.ObjectId;
  workspaceId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const AnswerSchema = new Schema<IAnswer>(
  {
    questionId: { type: Schema.Types.ObjectId, ref: "Question", required: true },
    body: { type: String, required: true },
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    votes: { type: Number, default: 0 },
    votedBy: [
      {
        userId: { type: Schema.Types.ObjectId, ref: "User" },
        value: { type: Number, enum: [1, -1] },
      },
    ],
    isAccepted: { type: Boolean, default: false },
    imageUrls: [{ type: String }],
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization" },
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace" },
  },
  { timestamps: true }
);

AnswerSchema.index({ questionId: 1, createdAt: 1 });

export const Answer = mongoose.model<IAnswer>("Answer", AnswerSchema);
