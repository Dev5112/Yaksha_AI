import mongoose, { Document, Schema, Types } from "mongoose";

export interface IWorkspace extends Document {
  organizationId: Types.ObjectId;
  name: string;
  slug: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const WorkspaceSchema = new Schema<IWorkspace>(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true },
    name: { type: String, required: true },
    slug: { type: String, required: true },
    description: { type: String },
  },
  { timestamps: true }
);

// Slug should be unique within an organization
WorkspaceSchema.index({ organizationId: 1, slug: 1 }, { unique: true });

export default mongoose.model<IWorkspace>("Workspace", WorkspaceSchema);
