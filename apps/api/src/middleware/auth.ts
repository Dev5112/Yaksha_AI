import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { UserRole } from "@yaksha/shared";

export interface JwtPayload {
  userId: string;
  role: UserRole;
  email: string;
}

// Extend Express Request with authenticated user
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
      organizationId?: string;
      workspaceId?: string;
    }
  }
}

// Alias for authenticate to keep backward compatibility where it was imported as requireAuth
export const requireAuth = authenticate;

export function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // Extract tenant context from headers
  const orgId = req.headers["x-organization-id"] as string;
  const workspaceId = req.headers["x-workspace-id"] as string;
  if (orgId) req.organizationId = orgId;
  if (workspaceId) req.workspaceId = workspaceId;
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }

  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload;
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

export function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  // Extract tenant context from headers
  const orgId = req.headers["x-organization-id"] as string;
  const workspaceId = req.headers["x-workspace-id"] as string;
  if (orgId) req.organizationId = orgId;
  if (workspaceId) req.workspaceId = workspaceId;

  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7);
    try {
      const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload;
      req.user = payload;
    } catch {
      // Silently ignore — optional
    }
  }
  next();
}

export function requireRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: "Insufficient permissions" });
      return;
    }
    next();
  };
}

// Convenience role guards
export const requireTeacher = requireRole(
  UserRole.TEACHER,
  UserRole.MODERATOR,
  UserRole.ADMIN
);
export const requireModerator = requireRole(
  UserRole.MODERATOR,
  UserRole.ADMIN
);
export const requireAdmin = requireRole(UserRole.ADMIN);
