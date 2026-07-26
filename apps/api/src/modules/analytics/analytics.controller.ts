import type { Request, Response, NextFunction } from "express";
import { getSystemAnalytics } from "./analytics.service";

export async function getSystemAnalyticsHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await getSystemAnalytics();
    res.json(data);
  } catch (err) {
    next(err);
  }
}
