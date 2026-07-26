import mongoose, { Document, Schema, Types } from "mongoose";

export interface IFAQVote {
  userId: Types.ObjectId;
  value: 1 | -1;
}

export interface IFAQ extends Document {
  title: string;
  body: string;
  categoryId?: Types.ObjectId;
  tags: string[];
  authorId: Types.ObjectId;
  votes: number;
  votedBy: IFAQVote[];
  bookmarkCount: number;
  bookmarkedBy: Types.ObjectId[];
  organizationId?: Types.ObjectId;
  workspaceId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const FAQSchema = new Schema<IFAQ>(
  {
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category" },
    tags: [{ type: String, trim: true, lowercase: true }],
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    votes: { type: Number, default: 0 },
    votedBy: [
      {
        userId: { type: Schema.Types.ObjectId, ref: "User" },
        value: { type: Number, enum: [1, -1] },
      },
    ],
    bookmarkCount: { type: Number, default: 0 },
    bookmarkedBy: [{ type: Schema.Types.ObjectId, ref: "User" }],
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization" },
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace" },
  },
  { timestamps: true }
);

// Full-text search index
FAQSchema.index({ title: "text", body: "text", tags: "text" });
FAQSchema.index({ categoryId: 1, createdAt: -1 });

export const FAQ = mongoose.model<IFAQ>("FAQ", FAQSchema);
