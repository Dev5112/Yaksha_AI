import api from "@/lib/axios";
import type { AgentDTO, CreateAgentDTO, UpdateAgentDTO } from "@yaksha/shared";

export const agentApi = {
  listAgents: () => api.get<AgentDTO[]>("/agents").then((res) => res.data),
  
  getAgent: (id: string) => api.get<AgentDTO>(`/agents/${id}`).then((res) => res.data),
  
  createAgent: (data: CreateAgentDTO) => 
    api.post<AgentDTO>("/agents", data).then((res) => res.data),
    
  updateAgent: (id: string, data: UpdateAgentDTO) => 
    api.put<AgentDTO>(`/agents/${id}`, data).then((res) => res.data),
    
  deleteAgent: (id: string) => 
    api.delete(`/agents/${id}`).then((res) => res.data),
    
  duplicateAgent: (id: string) => 
    api.post<AgentDTO>(`/agents/${id}/duplicate`).then((res) => res.data),
};
