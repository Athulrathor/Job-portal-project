import { randomUUID } from "node:crypto";

import { supabase } from "./supabase-client.js";
import { AppError } from "../errors/app-error.js";
import {
  STORAGE_BUCKETS,
  STORAGE_CONFIG,
} from "../constants/storage-constants.js";

type UploadType = keyof typeof STORAGE_CONFIG;

interface CreateSignedDownloadUrlOptions {
  type: UploadType;
  path: string;
  expiresIn?: number;
}

interface CreateUploadUrlOptions {
  userId: string;
  type: UploadType;
  mimeType: string;
  fileSize: number;
}

interface ConfirmUploadOptions {
  userId: string;
  type: UploadType;
  path: string;
}

interface DeleteUploadedFileOptions {
  userId: string;
  type: "REEL_VIDEO" | "REEL_THUMBNAIL";
  path: string;
}

const BUCKET_MAP: Record<UploadType, string> = {
  PROFILE_PHOTO: STORAGE_BUCKETS.PROFILE_PHOTOS,
  COMPANY_LOGO: STORAGE_BUCKETS.PROFILE_PHOTOS,
  REEL_VIDEO: STORAGE_BUCKETS.REELS,
  REEL_THUMBNAIL: STORAGE_BUCKETS.REELS,
  RESUME: STORAGE_BUCKETS.RESUME,
  COMPANY_VERIFICATION_DOCUMENT: STORAGE_BUCKETS.COMPANY_DOCUMENTS,
};

const EXTENSION_MAP: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "docx",
};

export const createSignedDownloadUrl = async ({
  type,
  path,
  expiresIn = 300,
}: CreateSignedDownloadUrlOptions) => {
  const config = STORAGE_CONFIG[type];
  const bucket = BUCKET_MAP[type];

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresIn);

  if (error || !data) {
    throw new AppError("Unable to generate download URL", 500);
  }

  return {
    signedUrl: data.signedUrl,
    expiresIn,
  };
};

export const createSignedUploadUrl = async ({
  userId,
  type,
  mimeType,
  fileSize,
}: CreateUploadUrlOptions) => {
  const config = STORAGE_CONFIG[type];

  if (!config.allowedMimeTypes.includes(mimeType as never)) {
    throw new AppError("Unsupported file type", 400);
  }

  if (fileSize <= 0 || fileSize > config.maxSize) {
    throw new AppError("File size exceeds the allowed limit", 400);
  }

  const extension = EXTENSION_MAP[mimeType];

  if (!extension) {
    throw new AppError("Unsupported file extension", 400);
  }

  const bucket = BUCKET_MAP[type];
  const filePath = `${config.folder}/${userId}/${randomUUID()}.${extension}`;

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUploadUrl(filePath);

  if (error || !data) {
    throw new AppError("Unable to generate upload URL", 500);
  }

  return {
    bucket,
    path: filePath,
    uploadUrl: data.signedUrl,
    token: data.token,
  };
};

export const confirmUploadedFile = async ({
  userId,
  type,
  path,
}: ConfirmUploadOptions) => {
  const config = STORAGE_CONFIG[type];
  const bucket = BUCKET_MAP[type];

  // Verify ownership of the storage path.
  const expectedPrefix = `${config.folder}/${userId}/`;

  if (!path.startsWith(expectedPrefix)) {
    throw new AppError("Invalid upload path", 403);
  }

  // Verify that the object exists and retrieve its metadata.
  const { data, error } = await supabase.storage.from(bucket).info(path);

  if (error || !data) {
    throw new AppError("Uploaded file not found", 404);
  }

  const metadata = data.metadata;

  if (!metadata) {
    throw new AppError("Unable to verify uploaded file", 400);
  }

  const mimeType = metadata.mimetype;
  const fileSize = Number(metadata.size);

  if (!config.allowedMimeTypes.includes(mimeType as never)) {
    throw new AppError("Uploaded file type is not allowed", 400);
  }

  if (
    !Number.isFinite(fileSize) ||
    fileSize <= 0 ||
    fileSize > config.maxSize
  ) {
    throw new AppError("Uploaded file size is not allowed", 400);
  }

  const { data: publicUrlData } = supabase.storage
    .from(bucket)
    .getPublicUrl(path);

  return {
    bucket,
    path,
    url: publicUrlData.publicUrl,
    mimeType,
    fileSize,
  };
};

export const deleteUploadedFile = async ({
  userId,
  type,
  path,
}: DeleteUploadedFileOptions) => {
  const config = STORAGE_CONFIG[type];
  const bucket = BUCKET_MAP[type];

  // Verify ownership
  const expectedPrefix = `${config.folder}/${userId}/`;

  if (!path.startsWith(expectedPrefix)) {
    throw new AppError("Invalid upload path", 403);
  }

  // Delete uploaded file
  const { data, error } = await supabase.storage
    .from(bucket)
    .remove([path]);

  if (error) {
    throw new AppError("Unable to delete uploaded file", 500);
  }

  return {
    success: true,
    path,
  };
};
