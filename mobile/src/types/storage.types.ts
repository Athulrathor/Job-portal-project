export interface CreateUploadUrlInput {
  type: "REEL_VIDEO" | "REEL_THUMBNAIL";
  mimeType: string;
  fileSize: number;
}

export interface SignedUploadResponse {
  bucket: string;
  path: string;
  uploadUrl: string;
  token: string;
}

export interface ConfirmUploadResponse {
  bucket: string;
  path: string;
  url: string;
  mimeType: string;
  fileSize: number;
}

export interface UploadReelMediaInput {
  uri: string;
  type: "REEL_VIDEO" | "REEL_THUMBNAIL";
  mimeType: string;
  onProgress?: (progress: number) => void;
}

export type ReelUploadStatus =
  | "IDLE"
  | "PREPARING"
  | "UPLOADING_VIDEO"
  | "UPLOADING_THUMBNAIL"
  | "CONFIRMING"
  | "COMPLETED"
  | "FAILED"
  | "CANCELLING"
  | "CANCELLED";