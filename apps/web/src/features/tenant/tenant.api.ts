import { api } from "@/lib/axios";
import {
  OrganizationDTO,
  WorkspaceDTO,
  OrganizationMemberDTO,
  CreateOrganizationRequest,
  CreateWorkspaceRequest,
  InviteMemberRequest,
} from "@yaksha/shared";

export async function createOrganization(data: CreateOrganizationRequest): Promise<OrganizationDTO> {
  const res = await api.post("/tenant/organizations", data);
  return res.data;
}

export async function getUserOrganizations(): Promise<OrganizationDTO[]> {
  const res = await api.get("/tenant/organizations");
  return res.data;
}

export async function createWorkspace(orgId: string, data: CreateWorkspaceRequest): Promise<WorkspaceDTO> {
  const res = await api.post(`/tenant/organizations/${orgId}/workspaces`, data);
  return res.data;
}

export async function getWorkspaces(orgId: string): Promise<WorkspaceDTO[]> {
  const res = await api.get(`/tenant/organizations/${orgId}/workspaces`);
  return res.data;
}

export async function inviteMember(orgId: string, data: InviteMemberRequest): Promise<OrganizationMemberDTO> {
  const res = await api.post(`/tenant/organizations/${orgId}/members`, data);
  return res.data;
}

export async function getMembers(orgId: string): Promise<OrganizationMemberDTO[]> {
  const res = await api.get(`/tenant/organizations/${orgId}/members`);
  return res.data;
}
