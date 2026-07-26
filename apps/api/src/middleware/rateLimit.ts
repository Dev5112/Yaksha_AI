import rateLimit from "express-rate-limit";
import { env } from "../config/env";

const baseOptions = {
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req: any, res: any) => {
    res.status(429).json({
      error: "Too many requests — please try again later.",
    });
  },
};

// Global rate limiter
export const globalRateLimiter = rateLimit({
  ...baseOptions,
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX_REQUESTS,
  message: "Too many requests from this IP",
});

// Strict limiter for auth endpoints
export const authRateLimiter = rateLimit({
  ...baseOptions,
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: env.AUTH_RATE_LIMIT_MAX,
  skipSuccessfulRequests: false,
});

// Per-user chatbot limiter
export const chatbotRateLimiter = rateLimit({
  ...baseOptions,
  windowMs: 60 * 60 * 1000, // 1 hour
  max: env.CHATBOT_RATE_LIMIT_MAX,
  keyGenerator: (req) => req.user?.userId ?? req.ip ?? "anonymous",
});
