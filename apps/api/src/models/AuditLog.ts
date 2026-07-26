import mongoose, { Document, Schema } from "mongoose";

export interface IAuditLog extends Document {
  actorId: string;
  actorType: "user" | "system" | "ai";
  action: string;
  targetId: string;
  targetType: string;
  beforeState?: Record<string, unknown> | null;
  afterState?: Record<string, unknown> | null;
  createdAt: Date;
  updatedAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    actorId: { type: String, required: true, index: true },
    actorType: { type: String, enum: ["user", "system", "ai"], required: true },
    action: { type: String, required: true, index: true },
    targetId: { type: String, required: true },
    targetType: { type: String, required: true },
    beforeState: { type: Schema.Types.Mixed, default: null },
    afterState: { type: Schema.Types.Mixed, default: null },
  },
  { timestamps: true }
);

// Indexes for querying
AuditLogSchema.index({ targetType: 1, targetId: 1 });
AuditLogSchema.index({ createdAt: -1 });

export const AuditLog = mongoose.model<IAuditLog>("AuditLog", AuditLogSchema);
