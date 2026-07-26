import mongoose, { Document, Schema, Types } from "mongoose";
import { UserRole } from "@yaksha/shared";

export interface IUser extends Document {
  email: string;
  name: string;
  passwordHash?: string;
  role: UserRole;
  oauthProvider?: "google" | "local";
  oauthId?: string;
  avatarUrl?: string;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  refreshTokenHash?: string;
  activeOrganizationId?: Types.ObjectId;
  activeWorkspaceId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    passwordHash: { type: String },
    role: {
      type: String,
      enum: Object.values(UserRole),
      default: UserRole.STUDENT,
    },
    oauthProvider: { type: String, enum: ["google", "local"] },
    oauthId: { type: String, sparse: true },
    avatarUrl: { type: String },
    resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date },
    refreshTokenHash: { type: String },
    activeOrganizationId: { type: Schema.Types.ObjectId, ref: "Organization" },
    activeWorkspaceId: { type: Schema.Types.ObjectId, ref: "Workspace" },
  },
  { timestamps: true }
);

// Text index for admin user search
UserSchema.index({ email: "text", name: "text" });

export const User = mongoose.model<IUser>("User", UserSchema);
