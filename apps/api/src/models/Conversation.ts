import mongoose, { Document, Schema, Types } from "mongoose";

export interface IMessage {
  role: "user" | "assistant";
  content: string;
  sources?: {
    documentId: Types.ObjectId;
    documentName: string;
    chunkText: string;
    score: number;
  }[];
  inputTokens?: number;
  outputTokens?: number;
  createdAt: Date;
}

export interface IConversation extends Document {
  userId: Types.ObjectId;
  messages: IMessage[];
  organizationId?: Types.ObjectId;
  workspaceId?: Types.ObjectId;
  agentId?: Types.ObjectId;
  summary?: string;
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },
    sources: [
      {
        documentId: { type: Schema.Types.ObjectId, ref: "Document" },
        documentName: String,
        chunkText: String,
        score: Number,
      },
    ],
    inputTokens: Number,
    outputTokens: Number,
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const ConversationSchema = new Schema<IConversation>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    messages: [MessageSchema],
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization" },
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace" },
    agentId: { type: Schema.Types.ObjectId, ref: "Agent" },
    summary: { type: String },
  },
  { timestamps: true }
);

ConversationSchema.index({ userId: 1, updatedAt: -1 });

export const Conversation = mongoose.model<IConversation>(
  "Conversation",
  ConversationSchema
);
