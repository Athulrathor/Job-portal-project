import { createAsyncThunk } from "@reduxjs/toolkit";

import { reelService } from "@/apis/services/reels.service";
import type {
  GetReelsParams,
  ReelComment,
  ReelFeedResponse,
  ToggleCommentLikeResult,
  ToggleCommentLikeArgs,
  CreateReelInput,
  Reel,
  CreateCommentInput
} from "../../types/reels.type";

export const loadReels = createAsyncThunk<
  ReelFeedResponse,
  GetReelsParams | undefined,
  { rejectValue: string }
>(
  "reels/loadReels",
  async (params, { rejectWithValue }) => {
    try {
      return await reelService.getReels(params);
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ?? "Failed to load reels",
      );
    }
  },
);

export const toggleReelLike = createAsyncThunk<
  {
    reelId: string;
    isLiked: boolean;
    likeCount: number;
  },
  {
    reelId: string;
    isLiked: boolean;
  },
  { rejectValue: string }
>(
  "reels/toggleReelLike",
  async ({ reelId, isLiked }, { rejectWithValue }) => {
    try {
      const result = isLiked
        ? await reelService.unlikeReel(reelId)
        : await reelService.likeReel(reelId);

      return {
        reelId,
        ...result,
      };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ?? "Failed to update reel like"
      );
    }
  }
);

export const recordReelView = createAsyncThunk<
  {
    reelId: string;
    viewCount: number;
  },
  string,
  { rejectValue: string }
>(
  "reels/recordReelView",
  async (reelId, { rejectWithValue }) => {
    try {
      const result = await reelService.viewReel(reelId);

      return {
        reelId,
        viewCount: result.viewCount,
      };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ?? "Failed to record reel view"
      );
    }
  }
);

export const loadReelComments = createAsyncThunk<
  { reelId: string; comments: ReelComment[]; page: number },
  { reelId: string; page?: number; limit?: number },
  { rejectValue: string }
>(
  "reels/loadReelComments",
  async ({ reelId, page = 1, limit = 10 }, { rejectWithValue }) => {
    try {
      const comments = await reelService.getComments(reelId, page, limit);

      return { reelId, comments, page };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ?? "Failed to load comments"
      );
    }
  }
);

export const loadCommentReplies = createAsyncThunk<
  { commentId: string; replies: ReelComment[]; page: number },
  { commentId: string; page?: number; limit?: number },
  { rejectValue: string }
>(
  "reels/loadCommentReplies",
  async ({ commentId, page = 1, limit = 10 }, { rejectWithValue }) => {
    try {
      const replies = await reelService.getReplies(commentId, page, limit);

      return { commentId, replies, page };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ?? "Failed to load replies"
      );
    }
  }
);

export const toggleCommentLike = createAsyncThunk<
  ToggleCommentLikeResult,
  ToggleCommentLikeArgs,
  { rejectValue: string }
>(
  "reels/toggleCommentLike",
  async ({ commentId, isLiked }, { rejectWithValue }) => {
    try {
      const result = isLiked
        ? await reelService.unlikeComment(commentId)
        : await reelService.likeComment(commentId);

      return {
        commentId,
        ...result,
      };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update comment like",
      );
    }
  },
);

export const updateReelComment = createAsyncThunk<
  { commentId: string; content: string; updatedAt: string },
  { commentId: string; content: string },
  { rejectValue: string }
>(
  "reels/updateReelComment",
  async ({ commentId, content }, { rejectWithValue }) => {
    try {
      const result = await reelService.updateComment(commentId, content);

      return {
        commentId: result.id,
        content: result.content,
        updatedAt: result.updatedAt,
      };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update comment",
      );
    }
  },
);

export const deleteReelComment = createAsyncThunk<
  { commentId: string; parentId: string | null },
  { commentId: string; parentId: string | null },
  { rejectValue: string }
>(
  "reels/deleteReelComment",
  async ({ commentId, parentId }, { rejectWithValue }) => {
    try {
      await reelService.deleteComment(commentId);

      return { commentId, parentId };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete comment",
      );
    }
  },
);

export const createReel = createAsyncThunk<
  Reel,
  CreateReelInput,
  { rejectValue: string }
>(
  "reels/createReel",
  async (data, { rejectWithValue }) => {
    try {
      return await reelService.createReel(data);
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create reel",
      );
    }
  },
);

export const createReelComment = createAsyncThunk<
  ReelComment,
  CreateCommentInput,
  { rejectValue: string }
>(
  "reels/createReelComment",
  async (data, { rejectWithValue }) => {
    try {
      return await reelService.createComment(data);
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create comment",
      );
    }
  },
);

export const publishReel = createAsyncThunk<
  Reel,
  string,
  { rejectValue: string }
>(
  "reels/publishReel",
  async (reelId, { rejectWithValue }) => {
    try {
      return await reelService.publishReel(reelId);
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to publish reel",
      );
    }
  },
);
