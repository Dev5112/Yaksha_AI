import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import {
  listAgentsHandler,
  getAgentHandler,
  createAgentHandler,
  updateAgentHandler,
  deleteAgentHandler,
  duplicateAgentHandler,
} from "./agent.controller";

export const agentRoutes = Router();

agentRoutes.use(requireAuth);

agentRoutes.get("/", listAgentsHandler);
agentRoutes.post("/", createAgentHandler);
agentRoutes.get("/:id", getAgentHandler);
agentRoutes.put("/:id", updateAgentHandler);
agentRoutes.delete("/:id", deleteAgentHandler);
agentRoutes.post("/:id/duplicate", duplicateAgentHandler);
