import mongoose, { Document, Schema, Types } from "mongoose";

export interface IComment extends Document {
  parentType: "question" | "answer";
  parentId: Types.ObjectId;
  authorId: Types.ObjectId;
  body: string;
  mentionedUserIds: Types.ObjectId[];
  organizationId?: Types.ObjectId;
  workspaceId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const CommentSchema = new Schema<IComment>(
  {
    parentType: { type: String, enum: ["question", "answer"], required: true },
    parentId: { type: Schema.Types.ObjectId, required: true, refPath: "parentType" },
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    body: { type: String, required: true, maxlength: 1000 },
    mentionedUserIds: [{ type: Schema.Types.ObjectId, ref: "User" }],
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization" },
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace" },
  },
  { timestamps: true }
);

CommentSchema.index({ parentId: 1, parentType: 1, createdAt: 1 });

export const Comment = mongoose.model<IComment>("Comment", CommentSchema);
