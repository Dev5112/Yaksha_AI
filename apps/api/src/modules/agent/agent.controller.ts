import type { Request, Response, NextFunction } from "express";
import {
  listAgents,
  getAgent,
  createAgent,
  updateAgent,
  deleteAgent,
  duplicateAgent,
} from "./agent.service";
import { createAgentSchema, updateAgentSchema } from "./agent.schema";

export async function listAgentsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const agents = await listAgents(req.workspaceId);
    res.json(agents);
  } catch (err) { next(err); }
}

export async function getAgentHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const agent = await getAgent(req.params.id);
    res.json(agent);
  } catch (err) { next(err); }
}

export async function createAgentHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createAgentSchema.parse(req.body);
    if (req.organizationId) data.organizationId = req.organizationId;
    if (req.workspaceId) data.workspaceId = req.workspaceId;
    const agent = await createAgent(data, req.user!.userId);
    res.status(201).json(agent);
  } catch (err) { next(err); }
}

export async function updateAgentHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = updateAgentSchema.parse(req.body);
    const agent = await updateAgent(req.params.id, data, req.user!.userId);
    res.json(agent);
  } catch (err) { next(err); }
}

export async function deleteAgentHandler(req: Request, res: Response, next: NextFunction) {
  try {
    await deleteAgent(req.params.id, req.user!.userId);
    res.status(204).send();
  } catch (err) { next(err); }
}

export async function duplicateAgentHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const agent = await duplicateAgent(req.params.id, req.user!.userId);
    res.status(201).json(agent);
  } catch (err) { next(err); }
}
