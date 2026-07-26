export interface AgentDTO {
  id: string;
  name: string;
  avatar?: string;
  description?: string;
  prompt: string;
  personality?: string;
  modelSelection: string;
  temperature: number;
  maxTokens?: number;
  authorId: string;
  organizationId?: string;
  workspaceId?: string;
  isPublished: boolean;
  knowledgeSources: string[]; // Document IDs
  allowedTools: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateAgentDTO {
  name: string;
  avatar?: string;
  description?: string;
  prompt: string;
  personality?: string;
  modelSelection?: string;
  temperature?: number;
  maxTokens?: number;
  isPublished?: boolean;
  knowledgeSources?: string[];
  allowedTools?: string[];
}

export interface UpdateAgentDTO extends Partial<CreateAgentDTO> {}
