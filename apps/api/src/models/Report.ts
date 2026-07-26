import mongoose, { Document, Schema, Types } from "mongoose";

export interface IReport extends Document {
  targetType: "question" | "answer" | "comment" | "faq";
  targetId: Types.ObjectId;
  reporterId: Types.ObjectId;
  reason: string;
  status: "pending" | "resolved" | "dismissed";
  resolvedBy?: Types.ObjectId;
  resolvedAt?: Date;
  organizationId?: Types.ObjectId;
  workspaceId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ReportSchema = new Schema<IReport>(
  {
    targetType: {
      type: String,
      enum: ["question", "answer", "comment", "faq"],
      required: true,
    },
    targetId: { type: Schema.Types.ObjectId, required: true },
    reporterId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    reason: { type: String, required: true, maxlength: 500 },
    status: {
      type: String,
      enum: ["pending", "resolved", "dismissed"],
      default: "pending",
    },
    resolvedBy: { type: Schema.Types.ObjectId, ref: "User" },
    resolvedAt: { type: Date },
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization" },
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace" },
  },
  { timestamps: true }
);

ReportSchema.index({ status: 1, createdAt: -1 });
ReportSchema.index({ targetId: 1, targetType: 1 });

export const Report = mongoose.model<IReport>("Report", ReportSchema);
