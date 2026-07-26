import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { pinoHttp } from "pino-http";
import { logger } from "./lib/logger";
import { env } from "./config/env";
import { globalRateLimiter } from "./middleware/rateLimit";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";

// Routes
import authRoutes from "./modules/auth/auth.routes";
import faqRoutes from "./modules/faq/faq.routes";
import communityRoutes from "./modules/community/community.routes";
import chatbotRoutes from "./modules/chatbot/chatbot.routes";
import adminRoutes from "./modules/admin/admin.routes";
import auditRoutes from "./modules/audit/audit.routes";
import tenantRoutes from "./modules/tenant/tenant.routes";
import { agentRoutes } from "./modules/agent/agent.routes";
import notificationRoutes from "./modules/notification/notification.routes";
import analyticsRoutes from "./modules/analytics/analytics.routes";
import quizRoutes from "./modules/quiz/quiz.routes";

export function createApp() {
  const app = express();

  // ── Security headers ────────────────────────────────────────
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    })
  );

  // ── CORS ─────────────────────────────────────────────────────
  app.use(
    cors({
      origin: [env.FRONTEND_URL, "http://localhost:5173"],
      credentials: true, // Allow cookies
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "x-organization-id", "x-workspace-id"],
    })
  );

  // ── Request logging ──────────────────────────────────────────
  app.use(
    pinoHttp({
      logger,
      customLogLevel: (_req, res) =>
        res.statusCode >= 500
          ? "error"
          : res.statusCode >= 400
          ? "warn"
          : "info",
      serializers: {
        req: (req) => ({
          method: req.method,
          url: req.url,
        }),
        res: (res) => ({ statusCode: res.statusCode }),
      },
    })
  );

  // ── Body parsers ─────────────────────────────────────────────
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  // ── Global rate limiting ─────────────────────────────────────
  app.use(globalRateLimiter);

  // ── Health check ──────────────────────────────────────────────
  app.get("/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // ── API Routes ───────────────────────────────────────────────
  app.use("/api/auth", authRoutes);
  app.use("/api/faqs", faqRoutes);
  app.use("/api/community", communityRoutes);
  app.use("/api/chatbot", chatbotRoutes);
  app.use("/api/admin", adminRoutes);
  app.use("/api/audit", auditRoutes);
  app.use("/api/tenant", tenantRoutes);
  app.use("/api/agents", agentRoutes);
  app.use("/api/notifications", notificationRoutes);
  app.use("/api/analytics", analyticsRoutes);
  app.use("/api/quizzes", quizRoutes);

  // ── 404 + Error handling ─────────────────────────────────────
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
