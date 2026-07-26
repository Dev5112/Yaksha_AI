import { Router } from "express";
import { authenticate } from "../../middleware/auth";
import {
  listNotificationsHandler,
  markAsReadHandler,
} from "./notification.controller";

const router = Router();

router.use(authenticate);

router.get("/", listNotificationsHandler);
router.post("/:id/read", markAsReadHandler);

export default router;
