import type { Request, Response, NextFunction } from "express";
import {
  listUsers,
  updateUserRole,
  deleteUser,
  listReports,
  updateReportStatus,
  getAnalytics,
} from "./admin.service";
import {
  adminUserSearchSchema,
  updateUserRoleSchema,
  updateReportStatusSchema,
} from "./admin.schema";
import { z } from "zod";

export async function listUsersHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const params = adminUserSearchSchema.parse(req.query);
    res.json(await listUsers(params));
  } catch (err) {
    next(err);
  }
}

export async function updateUserRoleHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { role } = updateUserRoleSchema.parse(req.body);
    res.json(await updateUserRole(req.params.id, role));
  } catch (err) {
    next(err);
  }
}

export async function deleteUserHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    await deleteUser(req.params.id, req.user!.userId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function listReportsHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const statusSchema = z.object({
      status: z.enum(["pending", "resolved", "dismissed"]).optional(),
      page: z.coerce.number().min(1).default(1),
      limit: z.coerce.number().min(1).max(100).default(20),
    });
    const params = statusSchema.parse(req.query);
    res.json(await listReports(params));
  } catch (err) {
    next(err);
  }
}

export async function updateReportHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { status } = updateReportStatusSchema.parse(req.body);
    res.json(
      await updateReportStatus(req.params.id, status, req.user!.userId)
    );
  } catch (err) {
    next(err);
  }
}

export async function getAnalyticsHandler(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    res.json(await getAnalytics());
  } catch (err) {
    next(err);
  }
}
