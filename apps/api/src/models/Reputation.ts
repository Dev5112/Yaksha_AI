import mongoose, { Document, Schema, Types } from "mongoose";

export interface IReputation extends Document {
  userId: Types.ObjectId;
  points: number;
  badges: string[];
  createdAt: Date;
  updatedAt: Date;
}

const ReputationSchema = new Schema<IReputation>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    points: { type: Number, default: 0 },
    badges: [{ type: String }], // e.g., "AI Expert", "Knowledge Master"
  },
  { timestamps: true }
);

export const Reputation = mongoose.model<IReputation>("Reputation", ReputationSchema);
