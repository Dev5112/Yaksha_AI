// ── Role enum ────────────────────────────────────────────────
export enum UserRole {
  STUDENT = "student",
  TEACHER = "teacher",
  MODERATOR = "moderator",
  ADMIN = "admin",
}

// ── DTOs ─────────────────────────────────────────────────────
export interface UserDTO {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role: UserRole;
  oauthProvider?: "google" | "local";
  createdAt: string;
}

export interface UserPublicDTO {
  id: string;
  name: string;
  avatarUrl?: string;
  role: UserRole;
  createdAt: string;
}

// ── Auth DTOs ────────────────────────────────────────────────
export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  user: UserDTO;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
}
