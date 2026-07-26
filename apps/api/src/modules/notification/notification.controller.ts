import type { Request, Response, NextFunction } from "express";
import {
  listNotifications,
  markAsRead,
} from "./notification.service";

export async function listNotificationsHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const notifications = await listNotifications(req.user!.userId);
    res.json(notifications);
  } catch (err) {
    next(err);
  }
}

export async function markAsReadHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    await markAsRead(req.params.id, req.user!.userId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
