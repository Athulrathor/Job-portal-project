import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type {
  ConfirmUploadResponse,
  ReelUploadStatus,
} from "@/types/storage.types";

import { uploadReelMedia } from "./storage-thunk";

interface StorageState {
  videoStatus: ReelUploadStatus;
  thumbnailStatus: ReelUploadStatus;

  videoError: string | null;
  thumbnailError: string | null;

  videoUri: string | null;
  videoProgress: number;
  video: ConfirmUploadResponse | null;
  videoMimeType: string | null;

  thumbnailUri: string | null;
  thumbnailProgress: number;
  thumbnail: ConfirmUploadResponse | null;
  thumbnailMimeType: string | null;
}

const initialState: StorageState = {
  videoStatus: "IDLE",
  thumbnailStatus: "IDLE",

  videoError: null,
  thumbnailError: null,

  videoUri: null,
  videoProgress: 0,
  video: null,
  videoMimeType: null,

  thumbnailUri: null,
  thumbnailProgress: 0,
  thumbnail: null,
  thumbnailMimeType: null,
};

const storageSlice = createSlice({
  name: "storage",
  initialState,

  reducers: {
    setVideoStatus: (state, action: PayloadAction<ReelUploadStatus>) => {
      state.videoStatus = action.payload;
    },

    setThumbnailStatus: (state, action: PayloadAction<ReelUploadStatus>) => {
      state.thumbnailStatus = action.payload;
    },

    setVideoUri: (state, action: PayloadAction<string>) => {
      state.videoUri = action.payload;
    },

    setThumbnailUri: (state, action: PayloadAction<string | null>) => {
      state.thumbnailUri = action.payload;
    },

    setVideoMimeType: (state, action: PayloadAction<string | null>) => {
      state.videoMimeType = action.payload;
    },

    setThumbnailMimeType: (state, action: PayloadAction<string | null>) => {
      state.thumbnailMimeType = action.payload;
    },

    setVideoProgress: (state, action: PayloadAction<number>) => {
      state.videoProgress = action.payload;
    },

    setThumbnailProgress: (state, action: PayloadAction<number>) => {
      state.thumbnailProgress = action.payload;
    },

    setUploadedVideo: (state, action: PayloadAction<ConfirmUploadResponse>) => {
      state.video = action.payload;
      state.videoProgress = 100;
      state.videoStatus = "COMPLETED";
      state.videoError = null;
    },

    setUploadedThumbnail: (
      state,
      action: PayloadAction<ConfirmUploadResponse>,
    ) => {
      state.thumbnail = action.payload;
      state.thumbnailProgress = 100;
      state.thumbnailStatus = "COMPLETED";
      state.thumbnailError = null;
    },

    resetStorageUpload: () => initialState,
  },

  extraReducers: (builder) => {
    builder
      .addCase(uploadReelMedia.pending, (state, action) => {
        const isVideo = action.meta.arg.type === "REEL_VIDEO";

        if (isVideo) {
          state.videoStatus = "UPLOADING_VIDEO";
          state.videoError = null;
        } else {
          state.thumbnailStatus = "UPLOADING_THUMBNAIL";
          state.thumbnailError = null;
        }
      })

      .addCase(uploadReelMedia.fulfilled, (state, action) => {
        if (action.meta.arg.type === "REEL_VIDEO") {
          state.video = action.payload;
          state.videoProgress = 100;
          state.videoStatus = "COMPLETED";
          state.videoError = null;
        } else {
          state.thumbnail = action.payload;
          state.thumbnailProgress = 100;
          state.thumbnailStatus = "COMPLETED";
          state.thumbnailError = null;
        }
      })

      .addCase(uploadReelMedia.rejected, (state, action) => {
        const isVideo = action.meta.arg.type === "REEL_VIDEO";
        const cancelled = action.payload === "UPLOAD_CANCELLED";

        if (isVideo) {
          state.videoStatus = cancelled ? "CANCELLED" : "FAILED";
          state.videoError = cancelled
            ? null
            : (action.payload ?? "Video upload failed");
        } else {
          state.thumbnailStatus = cancelled ? "CANCELLED" : "FAILED";

          state.thumbnailError = cancelled
            ? null
            : (action.payload ?? "Thumbnail upload failed");
        }
      });
  },
});

export const {
  setVideoStatus,
  setThumbnailStatus,
  setVideoUri,
  setThumbnailUri,
  setVideoProgress,
  setThumbnailProgress,
  setUploadedVideo,
  setUploadedThumbnail,
  setVideoMimeType,
  setThumbnailMimeType,
  resetStorageUpload,
} = storageSlice.actions;

export default storageSlice.reducer;
