import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { agentApi } from "./agent.api";
import { useTenant } from "../tenant/TenantContext";
import type { CreateAgentDTO, UpdateAgentDTO } from "@yaksha/shared";

export function useAgents() {
  const { activeWorkspaceId } = useTenant();
  return useQuery({
    queryKey: ["agents", activeWorkspaceId],
    queryFn: () => agentApi.listAgents(),
  });
}

export function useAgent(id?: string) {
  return useQuery({
    queryKey: ["agents", id],
    queryFn: () => agentApi.getAgent(id!),
    enabled: !!id,
  });
}

export function useCreateAgent() {
  const queryClient = useQueryClient();
  const { activeWorkspaceId } = useTenant();
  return useMutation({
    mutationFn: (data: CreateAgentDTO) => agentApi.createAgent(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agents", activeWorkspaceId] });
    },
  });
}

export function useUpdateAgent() {
  const queryClient = useQueryClient();
  const { activeWorkspaceId } = useTenant();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateAgentDTO }) =>
      agentApi.updateAgent(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["agents", data.id] });
      queryClient.invalidateQueries({ queryKey: ["agents", activeWorkspaceId] });
    },
  });
}

export function useDuplicateAgent() {
  const queryClient = useQueryClient();
  const { activeWorkspaceId } = useTenant();
  return useMutation({
    mutationFn: (id: string) => agentApi.duplicateAgent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agents", activeWorkspaceId] });
    },
  });
}

export function useDeleteAgent() {
  const queryClient = useQueryClient();
  const { activeWorkspaceId } = useTenant();
  return useMutation({
    mutationFn: (id: string) => agentApi.deleteAgent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agents", activeWorkspaceId] });
    },
  });
}
