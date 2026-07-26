export interface MessageDTO {
  role: "user" | "assistant";
  content: string;
  sources?: SourceCitationDTO[];
  createdAt: string;
}

export interface SourceCitationDTO {
  documentId: string;
  documentName: string;
  chunkText: string;
  score: number;
}

export interface ConversationDTO {
  id: string;
  userId: string;
  messages: MessageDTO[];
  organizationId?: string;
  workspaceId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatRequest {
  conversationId?: string;
  message: string;
  workspaceId?: string;
}

export interface DocumentDTO {
  id: string;
  filename: string;
  originalName: string;
  uploaderId: string;
  status: "processing" | "ready" | "failed";
  chunkCount?: number;
  cloudinaryUrl?: string;
  organizationId?: string;
  workspaceId?: string;
  createdAt: string;
}

export interface UploadDocumentResponse {
  document: DocumentDTO;
  message: string;
}
