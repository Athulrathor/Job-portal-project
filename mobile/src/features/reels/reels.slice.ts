import { createSlice } from "@reduxjs/toolkit";

import {
  createReel,
  createReelComment,
  deleteReelComment,
  loadCommentReplies,
  loadReelComments,
  loadReels,
  publishReel,
  recordReelView,
  toggleCommentLike,
  toggleReelLike,
  updateReelComment,
} from "./reels.thunk";
import type { Reel, ReelComment, ReelPagination } from "@/types/reels.type";

interface ReelState {
  reels: Reel[];
  pagination: ReelPagination | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;

  commentsByReelId: Record<string, ReelComment[]>;
  repliesByCommentId: Record<string, ReelComment[]>;

  commentsStatus: Record<string, "idle" | "loading" | "succeeded" | "failed">;
  repliesStatus: Record<string, "idle" | "loading" | "succeeded" | "failed">;

  commentLikeStatus: Record<
    string,
    "idle" | "loading" | "succeeded" | "failed"
  >;

  commentUpdateStatus: Record<
    string,
    "idle" | "loading" | "succeeded" | "failed"
  >;

  commentDeleteStatus: Record<
    string,
    "idle" | "loading" | "succeeded" | "failed"
  >;

  createdReel: Reel | null;
  createReelStatus: "idle" | "loading" | "succeeded" | "failed";

  commentCreateStatus: Record<
    string,
    "idle" | "loading" | "succeeded" | "failed"
  >;

  publishStatus: "idle" | "loading" | "succeeded" | "failed";
}

const initialState: ReelState = {
  reels: [],
  pagination: null,
  status: "idle",
  error: null,

  commentsByReelId: {},
  repliesByCommentId: {},

  commentsStatus: {},
  repliesStatus: {},

  commentLikeStatus: {},

  commentUpdateStatus: {},
  commentDeleteStatus: {},

  createdReel: null,
  createReelStatus: "idle",

  commentCreateStatus: {},

  publishStatus: "idle",
};

const reelSlice = createSlice({
  name: "reels",
  initialState,
  reducers: {
    clearReels: (state) => {
      state.reels = [];
      state.pagination = null;
      state.status = "idle";
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(loadReels.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
      })

      .addCase(loadReels.fulfilled, (state, action) => {
        const { reels, pagination } = action.payload;

        if (pagination.page === 1) {
          state.reels = reels;
        } else {
          const existingIds = new Set(state.reels.map((reel) => reel.id));

          state.reels.push(
            ...reels.filter((reel) => !existingIds.has(reel.id)),
          );
        }

        state.pagination = pagination;
        state.status = "succeeded";
      })
      .addCase(loadReels.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Something went wrong";
      })
      .addCase(toggleReelLike.fulfilled, (state, action) => {
        const reel = state.reels.find(
          (item) => item.id === action.payload.reelId,
        );

        if (reel) {
          reel.isLiked = action.payload.isLiked;
          reel.likeCount = action.payload.likeCount;
        }
      })
      .addCase(recordReelView.fulfilled, (state, action) => {
        const reel = state.reels.find(
          (item) => item.id === action.payload.reelId,
        );

        if (reel) {
          reel.viewCount = action.payload.viewCount;
        }
      })
      // Load comments
      .addCase(loadReelComments.pending, (state, action) => {
        const { reelId } = action.meta.arg;
        state.commentsStatus[reelId] = "loading";
      })

      .addCase(loadReelComments.fulfilled, (state, action) => {
        const { reelId, comments, page } = action.payload;

        if (page === 1) {
          state.commentsByReelId[reelId] = comments;
        } else {
          const existing = state.commentsByReelId[reelId] ?? [];
          const existingIds = new Set(existing.map((item) => item.id));

          state.commentsByReelId[reelId] = [
            ...existing,
            ...comments.filter((item) => !existingIds.has(item.id)),
          ];
        }

        state.commentsStatus[reelId] = "succeeded";
      })

      .addCase(loadReelComments.rejected, (state, action) => {
        const { reelId } = action.meta.arg;
        state.commentsStatus[reelId] = "failed";
      })

      // Load replies
      .addCase(loadCommentReplies.pending, (state, action) => {
        const { commentId } = action.meta.arg;
        state.repliesStatus[commentId] = "loading";
      })

      .addCase(loadCommentReplies.fulfilled, (state, action) => {
        const { commentId, replies, page } = action.payload;

        if (page === 1) {
          state.repliesByCommentId[commentId] = replies;
        } else {
          const existing = state.repliesByCommentId[commentId] ?? [];
          const existingIds = new Set(existing.map((item) => item.id));

          state.repliesByCommentId[commentId] = [
            ...existing,
            ...replies.filter((item) => !existingIds.has(item.id)),
          ];
        }

        state.repliesStatus[commentId] = "succeeded";
      })

      .addCase(loadCommentReplies.rejected, (state, action) => {
        const { commentId } = action.meta.arg;
        state.repliesStatus[commentId] = "failed";
      })
      .addCase(toggleCommentLike.pending, (state, action) => {
        const { commentId } = action.meta.arg;
        state.commentLikeStatus[commentId] = "loading";
      })

      .addCase(toggleCommentLike.fulfilled, (state, action) => {
        const { commentId, isLiked, likeCount } = action.payload;

        // Update regular comments
        Object.values(state.commentsByReelId).forEach((comments) => {
          const comment = comments.find((item) => item.id === commentId);

          if (comment) {
            comment.isLiked = isLiked;
            comment.likeCount = likeCount;
          }
        });

        // Update replies
        Object.values(state.repliesByCommentId).forEach((replies) => {
          const reply = replies.find((item) => item.id === commentId);

          if (reply) {
            reply.isLiked = isLiked;
            reply.likeCount = likeCount;
          }
        });

        state.commentLikeStatus[commentId] = "idle";
      })

      .addCase(toggleCommentLike.rejected, (state, action) => {
        const { commentId } = action.meta.arg;
        state.commentLikeStatus[commentId] = "idle";
        state.error = action.payload || "Failed to update comment like";
      })
      // Update comment or reply
      .addCase(updateReelComment.pending, (state, action) => {
        const { commentId } = action.meta.arg;
        state.commentUpdateStatus[commentId] = "loading";
      })

      .addCase(updateReelComment.fulfilled, (state, action) => {
        const { commentId, content, updatedAt } = action.payload;

        // Update regular comments
        Object.values(state.commentsByReelId).forEach((comments) => {
          const comment = comments.find((item) => item.id === commentId);

          if (comment) {
            comment.content = content;
            comment.updatedAt = updatedAt;
          }
        });

        // Update replies
        Object.values(state.repliesByCommentId).forEach((replies) => {
          const reply = replies.find((item) => item.id === commentId);

          if (reply) {
            reply.content = content;
            reply.updatedAt = updatedAt;
          }
        });

        state.commentUpdateStatus[commentId] = "succeeded";
      })

      .addCase(updateReelComment.rejected, (state, action) => {
        const { commentId } = action.meta.arg;

        state.commentUpdateStatus[commentId] = "failed";
        state.error = action.payload || "Failed to update comment";
      })
      // Delete comment or reply
      .addCase(deleteReelComment.pending, (state, action) => {
        const { commentId } = action.meta.arg;
        state.commentDeleteStatus[commentId] = "loading";
      })

      .addCase(deleteReelComment.fulfilled, (state, action) => {
        const { commentId, parentId } = action.payload;

        // Remove from regular comments
        Object.entries(state.commentsByReelId).forEach(([reelId, comments]) => {
          state.commentsByReelId[reelId] = comments.filter(
            (item) => item.id !== commentId,
          );
        });

        // Remove from replies
        Object.entries(state.repliesByCommentId).forEach(
          ([commentIdKey, replies]) => {
            state.repliesByCommentId[commentIdKey] = replies.filter(
              (item) => item.id !== commentId,
            );
          },
        );

        // If a reply was deleted, update its parent's reply count
        if (parentId) {
          Object.values(state.commentsByReelId).forEach((comments) => {
            const parent = comments.find((item) => item.id === parentId);

            if (parent) {
              parent.replyCount = Math.max(0, parent.replyCount - 1);
            }
          });
        }

        // If a top-level comment was deleted, clear its cached replies
        if (!parentId) {
          delete state.repliesByCommentId[commentId];
          delete state.repliesStatus[commentId];
        }

        state.commentDeleteStatus[commentId] = "succeeded";
      })

      .addCase(deleteReelComment.rejected, (state, action) => {
        const { commentId } = action.meta.arg;

        state.commentDeleteStatus[commentId] = "failed";
        state.error = action.payload || "Failed to delete comment";
      })
      // Create Reel
      .addCase(createReel.pending, (state) => {
        state.createReelStatus = "loading";
        state.error = null;
      })

      .addCase(createReel.fulfilled, (state, action) => {
        state.createdReel = action.payload;
        state.createReelStatus = "succeeded";
      })

      .addCase(createReel.rejected, (state, action) => {
        state.createReelStatus = "failed";
        state.error = action.payload || "Failed to create reel";
      })
      // Create comment or reply
      .addCase(createReelComment.pending, (state, action) => {
        const { reelId, parentId } = action.meta.arg;

        const key = parentId ?? reelId;

        state.commentCreateStatus[key] = "loading";
      })

      .addCase(createReelComment.fulfilled, (state, action) => {
        const comment = action.payload;
        const { reelId, parentId } = comment;

        if (parentId) {
          // Add reply
          const replies = state.repliesByCommentId[parentId] ?? [];

          if (!replies.some((item) => item.id === comment.id)) {
            replies.unshift(comment);
          }

          state.repliesByCommentId[parentId] = replies;

          // Update parent reply count
          Object.values(state.commentsByReelId).forEach((comments) => {
            const parent = comments.find((item) => item.id === parentId);

            if (parent) {
              parent.replyCount += 1;
            }
          });
        } else {
          // Add top-level comment
          const comments = state.commentsByReelId[reelId] ?? [];

          if (!comments.some((item) => item.id === comment.id)) {
            comments.unshift(comment);
          }

          state.commentsByReelId[reelId] = comments;
        }

        // Update reel comment count
        const reel = state.reels.find((item) => item.id === reelId);

        if (reel) {
          reel.commentCount += 1;
        }

        const key = parentId ?? reelId;
        state.commentCreateStatus[key] = "succeeded";
      })

      .addCase(createReelComment.rejected, (state, action) => {
        const { reelId, parentId } = action.meta.arg;

        const key = parentId ?? reelId;

        state.commentCreateStatus[key] = "failed";
        state.error = action.payload || "Failed to create comment";
      })
      // Publish Reel
      .addCase(publishReel.pending, (state) => {
        state.error = null;
        state.publishStatus = "loading";
      })
      .addCase(publishReel.fulfilled, (state) => {
        state.publishStatus = "succeeded";
      })
      .addCase(publishReel.rejected, (state, action) => {
        state.error = action.payload ?? "Failed to publish reel";
        state.publishStatus = "failed";
      });
  },
});

export const { clearReels } = reelSlice.actions;

export default reelSlice.reducer;
