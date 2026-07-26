import { Router } from "express";
import { getAuditLogs } from "./audit.controller";
import { authenticate, requireAdmin } from "../../middleware/auth";

const router = Router();

// Only admins can view audit logs
router.get("/", authenticate, requireAdmin, getAuditLogs);

export default router;
