import {
  GetReelsParams,
  ReelFeedResponse,
  ApiResponse,
  CreateReelInput,
  CreateCommentInput,
} from "@/types/reels.type";
import api from "../axios";
import { API_ENDPOINTS } from "../endpoint";

export const reelService = {
  createReel: async (data: CreateReelInput) => {
    const response = await api.post(API_ENDPOINTS.REEL.BASE, data);

    return response.data.data;
  },

  createComment: async ({ reelId, content, parentId }: CreateCommentInput) => {
    const response = await api.post(API_ENDPOINTS.REEL.COMMENTS(reelId), {
      content,
      parentId: parentId ?? null,
    });

    return response.data.data;
  },

  getReels: async (params: GetReelsParams = {}) => {
    const response = await api.get<ApiResponse<ReelFeedResponse>>(
      API_ENDPOINTS.REEL.BASE,
      {
        params: {
          page: params.page ?? 1,
          limit: params.limit ?? 5,
          ...(params.type && { type: params.type }),
        },
      },
    );

    return response.data.data;
  },

  likeReel: async (reelId: string) => {
    const response = await api.post(API_ENDPOINTS.REEL.REEL_LIKE(reelId));

    return response.data.data as {
      isLiked: boolean;
      likeCount: number;
    };
  },

  unlikeReel: async (reelId: string) => {
    const response = await api.delete(API_ENDPOINTS.REEL.REEL_LIKE(reelId));

    return response.data.data as {
      isLiked: boolean;
      likeCount: number;
    };
  },

  viewReel: async (reelId: string) => {
    const response = await api.post(API_ENDPOINTS.REEL.VIEW(reelId));

    return response.data.data as {
      id: string;
      viewCount: number;
    };
  },

  getComments: async (reelId: string, page = 1, limit = 10) => {
    const response = await api.get(API_ENDPOINTS.REEL.COMMENTS(reelId), {
      params: { page, limit },
    });

    return response.data.data;
  },

  getReplies: async (commentId: string, page = 1, limit = 10) => {
    const response = await api.get(
      API_ENDPOINTS.REEL.COMMENT_REPLIES(commentId),
      {
        params: { page, limit },
      },
    );

    return response.data.data;
  },

  likeComment: async (commentId: string) => {
    const response = await api.post(API_ENDPOINTS.REEL.COMMENT_LIKE(commentId));

    return response.data.data as {
      isLiked: boolean;
      likeCount: number;
    };
  },

  unlikeComment: async (commentId: string) => {
    const response = await api.delete(
      API_ENDPOINTS.REEL.COMMENT_LIKE(commentId),
    );

    return response.data.data as {
      isLiked: boolean;
      likeCount: number;
    };
  },

  updateComment: async (commentId: string, content: string) => {
    const response = await api.patch(
      API_ENDPOINTS.REEL.UPDATE_COMMENT(commentId),
      { content },
    );

    return response.data.data;
  },

  deleteComment: async (commentId: string) => {
    const response = await api.delete(
      API_ENDPOINTS.REEL.DELETE_COMMENT(commentId),
    );

    return response.data.data;
  },

  publishReel: async (reelId: string) => {
    const response = await api.patch(API_ENDPOINTS.REEL.PUBLISH(reelId));

    return response.data.data;
  },
};
