import {
  CreateUploadUrlInput,
  SignedUploadResponse,
  UploadReelMediaInput,
} from "@/types/storage.types";
import api from "../axios";
import { API_ENDPOINTS } from "../endpoint";
import { File, UploadType } from "expo-file-system";
import {
  clearUploadController,
  createUploadController,
} from "@/features/storage/upload-manager";

export const storageService = {
  createSignedUploadUrl: async (data: CreateUploadUrlInput) => {
    const response = await api.post(API_ENDPOINTS.STORAGE.SIGNED_UPLOAD, data);

    return response.data.data as SignedUploadResponse;
  },

  uploadFile: async ({
    uri,
    uploadUrl,
    mimeType,
    onProgress,
    signal,
  }: {
    uri: string;
    uploadUrl: string;
    mimeType: string;
    onProgress?: (progress: number) => void;
    signal?: AbortSignal;
  }) => {
    const file = new File(uri);

    const result = await file.upload(uploadUrl, {
      httpMethod: "PUT",
      uploadType: UploadType.BINARY_CONTENT,
      mimeType,
      signal,
      onProgress: ({ bytesSent, totalBytes }) => {
        if (totalBytes > 0) {
          onProgress?.(Math.round((bytesSent / totalBytes) * 100));
        }
      },
    });

    if (result.status < 200 || result.status >= 300) {
      throw new Error("File upload failed");
    }

    return true;
  },

  confirmUpload: async ({
    type,
    path,
  }: {
    type: "REEL_VIDEO" | "REEL_THUMBNAIL";
    path: string;
  }) => {
    const response = await api.post(API_ENDPOINTS.STORAGE.CONFIRM_UPLOAD, {
      type,
      path,
    });

    return response.data.data as {
      bucket: string;
      path: string;
      url: string;
      mimeType: string;
      fileSize: number;
    };
  },

  uploadReelMedia: async ({
    uri,
    type,
    mimeType,
    onProgress,
  }: UploadReelMediaInput) => {
    const controller = createUploadController(type);

    let uploadedPath: string | null = null;
    let uploadCompleted = false;

    try {
      const file = new File(uri);

      // 1. Generate signed upload URL
      const signedUpload = await storageService.createSignedUploadUrl({
        type,
        mimeType,
        fileSize: file.size,
      });

      uploadedPath = signedUpload.path;

      if (controller.signal.aborted) {
        const error = new Error("Upload cancelled");
        error.name = "AbortError";
        throw error;
      }

      // 2. Upload file
      await storageService.uploadFile({
        uri,
        uploadUrl: signedUpload.uploadUrl,
        mimeType,
        onProgress,
        signal: controller.signal,
      });

      uploadCompleted = true;

      if (controller.signal.aborted) {
        const error = new Error("Upload cancelled");
        error.name = "AbortError";
        throw error;
      }

      // 3. Confirm uploaded file
      const confirmedFile = await storageService.confirmUpload({
        type,
        path: signedUpload.path,
      });

      if (controller.signal.aborted) {
        const error = new Error("Upload cancelled");
        error.name = "AbortError";
        throw error;
      }

      return confirmedFile;
    } catch (error) {
      // 4. Rollback successfully uploaded file
      if (uploadedPath && uploadCompleted) {
        try {
          await storageService.deleteUploadedFile({
            type,
            path: uploadedPath,
          });
        } catch (cleanupError) {
          console.error("Failed to clean up uploaded file:", cleanupError);
        }
      }

      if (controller.signal.aborted) {
        const cancellationError = new Error("Upload cancelled");
        cancellationError.name = "AbortError";
        throw cancellationError;
      }

      throw error;
    } finally {
      clearUploadController(type, controller);
    }
  },

  deleteUploadedFile: async ({
    type,
    path,
  }: {
    type: "REEL_VIDEO" | "REEL_THUMBNAIL";
    path: string;
  }) => {
    const response = await api.delete(API_ENDPOINTS.STORAGE.DELETE_UPLOAD, {
      data: { type, path },
    });

    return response.data.data;
  },
};
