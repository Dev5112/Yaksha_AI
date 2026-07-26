import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import {
  createOrganizationHandler,
  getUserOrganizationsHandler,
  createWorkspaceHandler,
  getWorkspacesHandler,
  inviteMemberHandler,
  getMembersHandler,
} from "./tenant.controller";

const router = Router();

// All tenant routes require authentication
router.use(requireAuth);

router.post("/organizations", createOrganizationHandler);
router.get("/organizations", getUserOrganizationsHandler);

router.post("/organizations/:orgId/workspaces", createWorkspaceHandler);
router.get("/organizations/:orgId/workspaces", getWorkspacesHandler);

router.post("/organizations/:orgId/members", inviteMemberHandler);
router.get("/organizations/:orgId/members", getMembersHandler);

export default router;
