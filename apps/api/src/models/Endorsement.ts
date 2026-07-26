import mongoose, { Document, Schema, Types } from "mongoose";

export interface IEndorsement extends Document {
  endorserId: Types.ObjectId;
  endorseeId: Types.ObjectId;
  skill: string;
  createdAt: Date;
  updatedAt: Date;
}

const EndorsementSchema = new Schema<IEndorsement>(
  {
    endorserId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    endorseeId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    skill: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

// A user can endorse another user for a specific skill only once
EndorsementSchema.index({ endorserId: 1, endorseeId: 1, skill: 1 }, { unique: true });

export const Endorsement = mongoose.model<IEndorsement>("Endorsement", EndorsementSchema);
