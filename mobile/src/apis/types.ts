import { InternalAxiosRequestConfig } from "axios";


export interface RetryableRequest extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export interface FailedRequest {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}

export interface UpdateCommentResponse {
  id: string;
  content: string;
  updatedAt: string;
}

export interface DeleteCommentResponse {
  id: string;
  deletedAt: string;
}