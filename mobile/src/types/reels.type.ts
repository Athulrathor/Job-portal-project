export type ReelType =
  | "SKILL"
  | "INTRODUCTION"
  | "PROJECT"
  | "CAREER_JOURNEY"
  | "JOB"
  | "COMPANY"
  | "CULTURE"
  | "ACHIEVEMENT";

export interface GetReelsParams {
  page?: number;
  limit?: number;
  type?: ReelType;
}

export interface ReelCreator {
  id: string;
  name: string;
  image: string | null;
  type: "CANDIDATE" | "COMPANY";
}

export interface ReelJob {
  id: string;
  title: string;
  employmentType: string;
  workplaceType: string;
  location: string | null;
  minSalary: string | null;
  maxSalary: string | null;
  currency: string;
}

export interface Reel {
  id: string;
  type: ReelType;
  title: string | null;
  description: string | null;
  videoUrl: string;
  thumbnailUrl: string | null;
  caption: string | null;
  durationSeconds: number;
  isLiked?: boolean;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  publishedAt: string | null;
  creator: ReelCreator | null;
  job: ReelJob | null;
}

export interface ReelPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
}

export interface ReelFeedResponse {
  reels: Reel[];
  pagination: ReelPagination;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ReelCommentAuthor {
  id: string;
  name: string;
  image: string | null;
  type: "CANDIDATE" | "COMPANY";
}

export interface ReelComment {
  id: string;
  reelId: string;
  userId: string;
  parentId: string | null;
  content: string;
  likeCount: number;
  replyCount: number;
  isLiked: boolean;
  createdAt: string;
  updatedAt: string;
  author: ReelCommentAuthor | null;
}

export interface ReelCommentsResponse {
  comments: ReelComment[];
  page: number;
  limit: number;
  hasNextPage: boolean;
}

export interface ReelRepliesResponse {
  replies: ReelComment[];
  page: number;
  limit: number;
  hasNextPage: boolean;
}

export interface ToggleCommentLikeArgs {
  commentId: string;
  isLiked: boolean;
}

interface CommentLikeResponse {
  likeCount: number;
  isLiked: boolean;
}

export interface ToggleCommentLikeResult extends CommentLikeResponse {
  commentId: string;
}

export interface CreateReelInput {
  type: ReelType;
  title?: string;
  description?: string;
  caption?: string;
  videoUrl: string;
  thumbnailUrl?: string;
  durationSeconds: number;
  companyId?: string;
  jobId?: string;
}

export interface CreateCommentInput {
  reelId: string;
  content: string;
  parentId?: string | null;
}

export interface UpdateReelInput {
  title?: string | null;
  description?: string | null;
  caption?: string | null;
  thumbnailUrl?: string | null;
}