export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

export interface TagDTO {
  id: string;
  name: string;
  slug: string;
}

export interface FAQDTO {
  id: string;
  title: string;
  body: string;
  category?: CategoryDTO;
  tags: string[];
  authorId: string;
  authorName: string;
  votes: number;
  bookmarkCount: number;
  userVote?: 1 | -1 | 0;
  isBookmarked?: boolean;
  organizationId?: string;
  workspaceId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFAQRequest {
  title: string;
  body: string;
  categoryId?: string;
  tags?: string[];
  organizationId?: string;
  workspaceId?: string;
}

export interface UpdateFAQRequest {
  title?: string;
  body?: string;
  categoryId?: string;
  tags?: string[];
}

export interface FAQListResponse {
  data: FAQDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface FAQSearchParams {
  q?: string;
  categoryId?: string;
  tags?: string[];
  page?: number;
  limit?: number;
  sortBy?: "createdAt" | "votes" | "updatedAt";
  order?: "asc" | "desc";
  workspaceId?: string;
}
