import { Router } from "express";
import {
  signup,
  login,
  refresh,
  logout,
  forgotPassword,
  resetPassword,
  googleCallback,
  getMe,
} from "./auth.controller";
import { authenticate } from "../../middleware/auth";
import { authRateLimiter } from "../../middleware/rateLimit";
import { env } from "../../config/env";

const router = Router();

// Public routes with strict rate limiting
router.post("/signup", authRateLimiter, signup);
router.post("/login", authRateLimiter, login);
router.post("/refresh", authRateLimiter, refresh);
router.post("/forgot-password", authRateLimiter, forgotPassword);
router.post("/reset-password", authRateLimiter, resetPassword);

// Google OAuth — initiate
router.get("/google", (_req, res) => {
  if (!env.GOOGLE_CLIENT_ID) {
    res.status(503).json({ error: "Google OAuth not configured" });
    return;
  }
  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: env.GOOGLE_CALLBACK_URL,
    response_type: "code",
    scope: "openid email profile",
    access_type: "offline",
    prompt: "consent",
  });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
});

// Google OAuth — callback
router.get("/google/callback", googleCallback);

// Authenticated routes
router.post("/logout", authenticate, logout);
router.get("/me", authenticate, getMe);

export default router;
