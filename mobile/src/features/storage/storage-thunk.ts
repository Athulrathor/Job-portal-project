import { createAsyncThunk } from "@reduxjs/toolkit";

import { storageService } from "@/apis/services/storage.service";
import type {
  ConfirmUploadResponse,
  UploadReelMediaInput,
} from "@/types/storage.types";

import {
  setVideoProgress,
  setThumbnailProgress,
  setVideoStatus,
  setThumbnailStatus,
  resetStorageUpload,
} from "./storage.slice";

import { cancelUpload as cancelActiveUpload } from "./upload-manager";

// Upload media
export const uploadReelMedia = createAsyncThunk<
  ConfirmUploadResponse,
  UploadReelMediaInput,
  { rejectValue: string }
>(
  "storage/uploadReelMedia",
  async (payload, { dispatch, rejectWithValue }) => {
    const { type } = payload;

    try {
      return await storageService.uploadReelMedia({
        ...payload,

        onProgress: (progress) => {
          if (type === "REEL_VIDEO") {
            dispatch(setVideoProgress(progress));
          } else {
            dispatch(setThumbnailProgress(progress));
          }
        },
      });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        return rejectWithValue("UPLOAD_CANCELLED");
      }

      return rejectWithValue(
        error instanceof Error
          ? error.message
          : "Media upload failed",
      );
    }
  },
);

// Cancel media upload
export const cancelReelMediaUpload = createAsyncThunk<
  void,
  "REEL_VIDEO" | "REEL_THUMBNAIL"
>(
  "storage/cancelReelMediaUpload",
  async (type, { dispatch }) => {
    if (type === "REEL_VIDEO") {
      dispatch(setVideoStatus("CANCELLING"));
    } else {
      dispatch(setThumbnailStatus("CANCELLING"));
    }

    cancelActiveUpload(type);
  },
);

// Retry media upload
export const retryReelMediaUpload = createAsyncThunk<
  ConfirmUploadResponse,
  "REEL_VIDEO" | "REEL_THUMBNAIL",
  {
    state: {
      storage: {
        videoUri: string | null;
        thumbnailUri: string | null;
        videoMimeType: string | null;
        thumbnailMimeType: string | null;
      };
    };
    rejectValue: string;
  }
>(
  "storage/retryReelMediaUpload",
  async (type, { getState, dispatch, rejectWithValue }) => {
    const storage = getState().storage;

    const uri =
      type === "REEL_VIDEO"
        ? storage.videoUri
        : storage.thumbnailUri;

    const mimeType =
      type === "REEL_VIDEO"
        ? storage.videoMimeType
        : storage.thumbnailMimeType;

    if (!uri || !mimeType) {
      return rejectWithValue("Original media file not found");
    }

    try {
      return await dispatch(
        uploadReelMedia({
          uri,
          type,
          mimeType,
        }),
      ).unwrap();
    } catch (error) {
      return rejectWithValue(
        typeof error === "string"
          ? error
          : "Media upload retry failed",
      );
    }
  },
);

export const discardReelUpload = createAsyncThunk<
  void,
  void,
  {
    state: {
      storage: {
        video: ConfirmUploadResponse | null;
        thumbnail: ConfirmUploadResponse | null;
      };
    };
    rejectValue: string;
  }
>(
  "storage/discardReelUpload",
  async (_, { getState, dispatch, rejectWithValue }) => {
    const storage = getState().storage;

    try {
      // 1. Cancel active uploads
      await Promise.all([
        dispatch(cancelReelMediaUpload("REEL_VIDEO")),
        dispatch(cancelReelMediaUpload("REEL_THUMBNAIL")),
      ]);

      // 2. Delete confirmed uploaded files
      const filesToDelete = [
        storage.video && {
          type: "REEL_VIDEO" as const,
          path: storage.video.path,
        },
        storage.thumbnail && {
          type: "REEL_THUMBNAIL" as const,
          path: storage.thumbnail.path,
        },
      ].filter((file) => file !== null);

      const results = await Promise.allSettled(
        filesToDelete.map((file) =>
          storageService.deleteUploadedFile(file!),
        ),
      );

      // 3. Preserve state if any deletion failed
      const failed = results.some(
        (result) => result.status === "rejected",
      );

      if (failed) {
        return rejectWithValue(
          "Some uploaded files could not be deleted. Please retry.",
        );
      }

      // 4. Reset upload state
      dispatch(resetStorageUpload());
    } catch {
      return rejectWithValue("Unable to discard reel upload");
    }
  },
);