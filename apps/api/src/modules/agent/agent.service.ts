import { Types } from "mongoose";
import { Agent } from "../../models/Agent";
import { AppError } from "../../middleware/errorHandler";
import type { CreateAgentInput, UpdateAgentInput } from "./agent.schema";

export async function listAgents(workspaceId?: string) {
  const filter: any = {};
  if (workspaceId) {
    filter.workspaceId = new Types.ObjectId(workspaceId);
  } else {
    // If no workspace context, maybe only public or global agents
    filter.isPublished = true;
  }
  return Agent.find(filter).sort({ createdAt: -1 }).lean();
}

export async function getAgent(id: string) {
  const agent = await Agent.findById(id).lean();
  if (!agent) throw new AppError(404, "Agent not found");
  return agent;
}

export async function createAgent(data: CreateAgentInput, authorId: string) {
  const agent = await Agent.create({
    ...data,
    authorId: new Types.ObjectId(authorId),
    organizationId: data.organizationId ? new Types.ObjectId(data.organizationId) : undefined,
    workspaceId: data.workspaceId ? new Types.ObjectId(data.workspaceId) : undefined,
    knowledgeSources: data.knowledgeSources?.map((id) => new Types.ObjectId(id)),
  });
  return agent;
}

export async function updateAgent(id: string, data: UpdateAgentInput, userId: string) {
  const agent = await Agent.findById(id);
  if (!agent) throw new AppError(404, "Agent not found");

  if (agent.authorId.toString() !== userId) {
    throw new AppError(403, "Not authorized to update this agent");
  }

  const updateData: any = { ...data };
  if (data.knowledgeSources) {
    updateData.knowledgeSources = data.knowledgeSources.map((kId) => new Types.ObjectId(kId));
  }

  Object.assign(agent, updateData);
  return agent.save();
}

export async function deleteAgent(id: string, userId: string) {
  const agent = await Agent.findById(id);
  if (!agent) throw new AppError(404, "Agent not found");

  if (agent.authorId.toString() !== userId) {
    throw new AppError(403, "Not authorized to delete this agent");
  }

  await agent.deleteOne();
}

export async function duplicateAgent(id: string, userId: string) {
  const original = await Agent.findById(id).lean();
  if (!original) throw new AppError(404, "Agent not found");

  const duplicate = await Agent.create({
    ...original,
    _id: undefined,
    name: `${original.name} (Copy)`,
    authorId: new Types.ObjectId(userId),
    createdAt: undefined,
    updatedAt: undefined,
  });

  return duplicate;
}
