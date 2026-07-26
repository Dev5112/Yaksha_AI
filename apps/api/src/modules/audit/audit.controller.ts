import { Request, Response, NextFunction } from "express";
import * as auditService from "./audit.service";
import { AppError } from "../../middleware/errorHandler";

export async function getAuditLogs(req: Request, res: Response, next: NextFunction) {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    
    const result = await auditService.listAuditLogs({
      page,
      limit,
      actorId: req.query.actorId as string,
      targetType: req.query.targetType as string,
      targetId: req.query.targetId as string,
      action: req.query.action as string,
      startDate: req.query.startDate as string,
      endDate: req.query.endDate as string,
    });
    
    res.json(result);
  } catch (error) {
    next(error);
  }
}
