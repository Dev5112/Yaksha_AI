import { Router } from "express";
import { authenticate } from "../../middleware/auth";
import {
  getSystemAnalyticsHandler,
} from "./analytics.controller";

const router = Router();

router.use(authenticate);

// Get global system analytics (can be restricted to admin later)
router.get("/", getSystemAnalyticsHandler);

export default router;
