import mongoose, { Document, Schema, Types } from "mongoose";

export interface IDocument extends Document {
  filename: string;
  originalName: string;
  mimeType: string;
  uploaderId: Types.ObjectId;
  status: "processing" | "ready" | "failed";
  chunkCount: number;
  errorMessage?: string;
  cloudinaryUrl?: string;
  cloudinaryPublicId?: string;
  organizationId?: Types.ObjectId;
  workspaceId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const DocumentSchema = new Schema<IDocument>(
  {
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    uploaderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["processing", "ready", "failed"],
      default: "processing",
    },
    chunkCount: { type: Number, default: 0 },
    errorMessage: { type: String },
    cloudinaryUrl: { type: String },
    cloudinaryPublicId: { type: String },
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization" },
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace" },
  },
  { timestamps: true }
);

DocumentSchema.index({ uploaderId: 1, status: 1 });

export const KnowledgeDocument = mongoose.model<IDocument>(
  "Document",
  DocumentSchema
);
