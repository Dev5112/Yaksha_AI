import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getUserOrganizations,
  getWorkspaces,
  getMembers,
  createOrganization,
  createWorkspace,
  inviteMember,
} from "./tenant.api";
import { CreateOrganizationRequest, CreateWorkspaceRequest, InviteMemberRequest } from "@yaksha/shared";

export function useOrganizations() {
  return useQuery({
    queryKey: ["organizations"],
    queryFn: getUserOrganizations,
  });
}

export function useWorkspaces(orgId: string | null) {
  return useQuery({
    queryKey: ["workspaces", orgId],
    queryFn: () => getWorkspaces(orgId!),
    enabled: !!orgId,
  });
}

export function useMembers(orgId: string | null) {
  return useQuery({
    queryKey: ["members", orgId],
    queryFn: () => getMembers(orgId!),
    enabled: !!orgId,
  });
}

export function useCreateOrganization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateOrganizationRequest) => createOrganization(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organizations"] });
    },
  });
}

export function useCreateWorkspace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ orgId, data }: { orgId: string; data: CreateWorkspaceRequest }) =>
      createWorkspace(orgId, data),
    onSuccess: (_, { orgId }) => {
      queryClient.invalidateQueries({ queryKey: ["workspaces", orgId] });
    },
  });
}

export function useInviteMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ orgId, data }: { orgId: string; data: InviteMemberRequest }) =>
      inviteMember(orgId, data),
    onSuccess: (_, { orgId }) => {
      queryClient.invalidateQueries({ queryKey: ["members", orgId] });
    },
  });
}
