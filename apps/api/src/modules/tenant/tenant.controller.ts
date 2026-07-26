import type { Request, Response, NextFunction } from "express";
import { TenantService } from "./tenant.service";
import { createOrganizationSchema, createWorkspaceSchema, inviteMemberSchema } from "./tenant.schema";

export async function createOrganizationHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createOrganizationSchema.parse(req.body).body;
    const org = await TenantService.createOrganization(req.user!.userId, data);
    res.status(201).json(org);
  } catch (err) {
    next(err);
  }
}

export async function getUserOrganizationsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const orgs = await TenantService.getUserOrganizations(req.user!.userId);
    res.json(orgs);
  } catch (err) {
    next(err);
  }
}

export async function createWorkspaceHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createWorkspaceSchema.parse(req.body).body;
    const orgId = req.params.orgId;
    const workspace = await TenantService.createWorkspace(orgId, data);
    res.status(201).json(workspace);
  } catch (err) {
    next(err);
  }
}

export async function getWorkspacesHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const orgId = req.params.orgId;
    const workspaces = await TenantService.getWorkspaces(orgId);
    res.json(workspaces);
  } catch (err) {
    next(err);
  }
}

export async function inviteMemberHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = inviteMemberSchema.parse(req.body).body;
    const orgId = req.params.orgId;
    const member = await TenantService.inviteMember(orgId, req.user!.userId, data.email, data.role);
    res.status(201).json(member);
  } catch (err) {
    next(err);
  }
}

export async function getMembersHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const orgId = req.params.orgId;
    const members = await TenantService.getMembers(orgId);
    res.json(members);
  } catch (err) {
    next(err);
  }
}
