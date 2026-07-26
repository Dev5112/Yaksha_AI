import { Types } from "mongoose";
import { Notification } from "../../models/Notification";
import { AppError } from "../../middleware/errorHandler";

export async function listNotifications(userId: string) {
  return Notification.find({ userId: new Types.ObjectId(userId) })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
}

export async function markAsRead(id: string, userId: string) {
  const notification = await Notification.findOneAndUpdate(
    { _id: new Types.ObjectId(id), userId: new Types.ObjectId(userId) },
    { isRead: true },
    { new: true }
  );

  if (!notification) {
    throw new AppError(404, "Notification not found");
  }

  return notification;
}
