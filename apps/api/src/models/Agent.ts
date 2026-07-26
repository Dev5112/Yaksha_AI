import mongoose, { Document, Schema, Types } from "mongoose";

export interface IAgent extends Document {
  name: string;
  avatar?: string;
  description?: string;
  prompt: string;
  personality?: string;
  modelSelection: string;
  agentType: "faq" | "document" | "community" | "analytics" | "general";
  temperature: number;
  maxTokens?: number;
  authorId: Types.ObjectId;
  organizationId?: Types.ObjectId;
  workspaceId?: Types.ObjectId;
  isPublished: boolean;
  knowledgeSources: Types.ObjectId[];
  allowedTools: string[];
  createdAt: Date;
  updatedAt: Date;
}

const AgentSchema = new Schema<IAgent>(
  {
    name: { type: String, required: true },
    avatar: { type: String },
    description: { type: String },
    prompt: { type: String, required: true },
    personality: { type: String },
    modelSelection: { type: String, default: "claude-3-haiku-20240307" },
    agentType: { type: String, enum: ["faq", "document", "community", "analytics", "general"], default: "general" },
    temperature: { type: Number, default: 0.7, min: 0, max: 1 },
    maxTokens: { type: Number },
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization" },
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace" },
    isPublished: { type: Boolean, default: false },
    knowledgeSources: [{ type: Schema.Types.ObjectId, ref: "Document" }],
    allowedTools: [{ type: String }],
  },
  { timestamps: true }
);

AgentSchema.index({ workspaceId: 1, isPublished: 1 });
AgentSchema.index({ authorId: 1 });

export const Agent = mongoose.model<IAgent>("Agent", AgentSchema);
