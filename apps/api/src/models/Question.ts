import mongoose, { Document, Schema, Types } from "mongoose";

export interface IVote {
  userId: Types.ObjectId;
  value: 1 | -1;
}

export interface IQuestion extends Document {
  title: string;
  body: string;
  authorId: Types.ObjectId;
  tags: string[];
  votes: number;
  votedBy: IVote[];
  answerCount: number;
  acceptedAnswerId?: Types.ObjectId;
  bookmarkedBy: Types.ObjectId[];
  imageUrls: string[];
  organizationId?: Types.ObjectId;
  workspaceId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const QuestionSchema = new Schema<IQuestion>(
  {
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true },
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    tags: [{ type: String, trim: true, lowercase: true }],
    votes: { type: Number, default: 0 },
    votedBy: [
      {
        userId: { type: Schema.Types.ObjectId, ref: "User" },
        value: { type: Number, enum: [1, -1] },
      },
    ],
    answerCount: { type: Number, default: 0 },
    acceptedAnswerId: { type: Schema.Types.ObjectId, ref: "Answer" },
    bookmarkedBy: [{ type: Schema.Types.ObjectId, ref: "User" }],
    imageUrls: [{ type: String }],
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization" },
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace" },
  },
  { timestamps: true }
);

QuestionSchema.index({ title: "text", body: "text", tags: "text" });
QuestionSchema.index({ authorId: 1, createdAt: -1 });
QuestionSchema.index({ tags: 1 });

export const Question = mongoose.model<IQuestion>("Question", QuestionSchema);
