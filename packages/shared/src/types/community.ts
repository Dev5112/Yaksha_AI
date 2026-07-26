export interface QuestionDTO {
  id: string;
  title: string;
  body: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  tags: string[];
  votes: number;
  answerCount: number;
  acceptedAnswerId?: string;
  userVote?: 1 | -1 | 0;
  isBookmarked?: boolean;
  imageUrls?: string[];
  organizationId?: string;
  workspaceId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AnswerDTO {
  id: string;
  questionId: string;
  body: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  votes: number;
  isAccepted: boolean;
  userVote?: 1 | -1 | 0;
  imageUrls?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CommentDTO {
  id: string;
  parentType: "question" | "answer";
  parentId: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  body: string;
  mentionedUserIds?: string[];
  createdAt: string;
}

export interface CreateQuestionRequest {
  title: string;
  body: string;
  tags?: string[];
  imageUrls?: string[];
  organizationId?: string;
  workspaceId?: string;
}

export interface CreateAnswerRequest {
  body: string;
  imageUrls?: string[];
}

export interface CreateCommentRequest {
  body: string;
}

export interface QuestionListResponse {
  data: QuestionDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface QuestionSearchParams {
  q?: string;
  tags?: string[];
  answered?: boolean;
  page?: number;
  limit?: number;
  sortBy?: "createdAt" | "votes" | "activity";
  order?: "asc" | "desc";
  workspaceId?: string;
}
