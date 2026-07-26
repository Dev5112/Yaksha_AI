import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { User } from "../../models/User";
import { env } from "../../config/env";
import { emailProvider } from "../../lib/emailProvider";
import { AppError } from "../../middleware/errorHandler";
import { JwtPayload } from "../../middleware/auth";
import { UserRole } from "@yaksha/shared";
import type { SignupInput, LoginInput } from "./auth.schema";

const SALT_ROUNDS = 12;

function generateAccessToken(payload: JwtPayload): string {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as any,
  });
}

function generateRefreshToken(payload: JwtPayload): string {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN as any,
  });
}

export async function signupService(data: SignupInput) {
  const exists = await User.findOne({ email: data.email.toLowerCase() });
  if (exists) {
    throw new AppError(409, "Email already registered", "EMAIL_TAKEN");
  }

  const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);
  const user = await User.create({
    name: data.name,
    email: data.email.toLowerCase(),
    passwordHash,
    role: UserRole.USER,
    oauthProvider: "local",
  });

  const payload: JwtPayload = {
    userId: user._id.toString(),
    role: user.role,
    email: user.email,
  };

  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);
  const refreshHash = await bcrypt.hash(refreshToken, 10);

  await User.findByIdAndUpdate(user._id, { refreshTokenHash: refreshHash });

  return { user, accessToken, refreshToken };
}

export async function loginService(data: LoginInput) {
  const user = await User.findOne({ email: data.email.toLowerCase() });
  if (!user || !user.passwordHash) {
    throw new AppError(401, "Invalid credentials", "INVALID_CREDENTIALS");
  }

  const valid = await bcrypt.compare(data.password, user.passwordHash);
  if (!valid) {
    throw new AppError(401, "Invalid credentials", "INVALID_CREDENTIALS");
  }

  const payload: JwtPayload = {
    userId: user._id.toString(),
    role: user.role,
    email: user.email,
  };

  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);
  const refreshHash = await bcrypt.hash(refreshToken, 10);

  await User.findByIdAndUpdate(user._id, { refreshTokenHash: refreshHash });

  return { user, accessToken, refreshToken };
}

export async function refreshTokenService(token: string) {
  let payload: JwtPayload;
  try {
    payload = jwt.verify(token, env.JWT_REFRESH_SECRET) as JwtPayload;
  } catch {
    throw new AppError(401, "Invalid refresh token");
  }

  const user = await User.findById(payload.userId);
  if (!user || !user.refreshTokenHash) {
    throw new AppError(401, "Refresh token revoked");
  }

  const valid = await bcrypt.compare(token, user.refreshTokenHash);
  if (!valid) {
    throw new AppError(401, "Refresh token mismatch");
  }

  const newPayload: JwtPayload = {
    userId: user._id.toString(),
    role: user.role,
    email: user.email,
  };

  const accessToken = generateAccessToken(newPayload);
  const newRefreshToken = generateRefreshToken(newPayload);
  const newHash = await bcrypt.hash(newRefreshToken, 10);

  await User.findByIdAndUpdate(user._id, { refreshTokenHash: newHash });

  return { accessToken, refreshToken: newRefreshToken };
}

export async function logoutService(userId: string) {
  await User.findByIdAndUpdate(userId, { refreshTokenHash: undefined });
}

export async function forgotPasswordService(email: string) {
  const user = await User.findOne({ email: email.toLowerCase() });
  // Always return success to prevent email enumeration
  if (!user) return;

  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await User.findByIdAndUpdate(user._id, {
    resetPasswordToken: token,
    resetPasswordExpires: expires,
  });

  const resetUrl = `${env.FRONTEND_URL}/reset-password?token=${token}`;

  await emailProvider.send({
    to: user.email,
    subject: "Yaksha AI — Reset your password",
    html: `
      <h2>Password Reset</h2>
      <p>Hi ${user.name},</p>
      <p>Click the link below to reset your password. This link expires in 1 hour.</p>
      <a href="${resetUrl}" style="background:#7c3aed;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block">
        Reset Password
      </a>
      <p>If you didn't request this, please ignore this email.</p>
    `,
    text: `Reset your password: ${resetUrl}`,
  });
}

export async function resetPasswordService(token: string, password: string) {
  const user = await User.findOne({
    resetPasswordToken: token,
    resetPasswordExpires: { $gt: new Date() },
  });

  if (!user) {
    throw new AppError(400, "Invalid or expired reset token", "INVALID_TOKEN");
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  await User.findByIdAndUpdate(user._id, {
    passwordHash,
    resetPasswordToken: undefined,
    resetPasswordExpires: undefined,
    refreshTokenHash: undefined, // invalidate all sessions
  });
}

export async function googleOAuthService(profile: {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
}) {
  let user = await User.findOne({ oauthId: profile.id, oauthProvider: "google" });

  if (!user) {
    // Check if email already registered with local auth
    user = await User.findOne({ email: profile.email });
    if (user) {
      // Link OAuth to existing account
      await User.findByIdAndUpdate(user._id, {
        oauthId: profile.id,
        oauthProvider: "google",
        avatarUrl: user.avatarUrl ?? profile.avatarUrl,
      });
    } else {
      // Create new user
      user = await User.create({
        name: profile.name,
        email: profile.email,
        role: UserRole.USER,
        oauthProvider: "google",
        oauthId: profile.id,
        avatarUrl: profile.avatarUrl,
      });
    }
  }

  const payload: JwtPayload = {
    userId: user._id.toString(),
    role: user.role,
    email: user.email,
  };

  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);
  const refreshHash = await bcrypt.hash(refreshToken, 10);

  await User.findByIdAndUpdate(user._id, { refreshTokenHash: refreshHash });

  return { user, accessToken, refreshToken };
}
