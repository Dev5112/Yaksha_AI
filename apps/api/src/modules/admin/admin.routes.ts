import { Router } from "express";
import {
  listUsersHandler,
  updateUserRoleHandler,
  deleteUserHandler,
  listReportsHandler,
  updateReportHandler,
  getAnalyticsHandler,
} from "./admin.controller";
import { authenticate, requireAdmin, requireModerator } from "../../middleware/auth";

const router = Router();

// All admin routes require authentication
router.use(authenticate);

// Analytics — admin only
router.get("/analytics", requireAdmin, getAnalyticsHandler);

// User management — admin only
router.get("/users", requireAdmin, listUsersHandler);
router.put("/users/:id/role", requireAdmin, updateUserRoleHandler);
router.delete("/users/:id", requireAdmin, deleteUserHandler);

// Reports — moderator+
router.get("/reports", requireModerator, listReportsHandler);
router.put("/reports/:id", requireModerator, updateReportHandler);

export default router;
