
import { z } from "zod";

export const createUploadUrlSchema = z
  .object({
    type: z.enum([
      "PROFILE_PHOTO",
      "COMPANY_LOGO",
      "REEL_VIDEO",
      "REEL_THUMBNAIL",
      "RESUME",
    ]),
    mimeType: z.string().min(1, "MIME type is required"),
    fileSize: z.number().int().positive(),
  })
  .superRefine((data, ctx) => {
    if (data.type === "REEL_VIDEO") {
      if (!["video/mp4", "video/webm"].includes(data.mimeType)) {
        ctx.addIssue({
          code: "custom",
          path: ["mimeType"],
          message: "Only MP4 and WebM videos are supported",
        });
      }

      if (data.fileSize > 100 * 1024 * 1024) {
        ctx.addIssue({
          code: "custom",
          path: ["fileSize"],
          message: "Video size cannot exceed 100 MB",
        });
      }
    }

    if (data.type === "REEL_THUMBNAIL") {
      if (
        !["image/jpeg", "image/png", "image/webp"].includes(data.mimeType)
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["mimeType"],
          message: "Only JPEG, PNG and WebP images are supported",
        });
      }

      if (data.fileSize > 5 * 1024 * 1024) {
        ctx.addIssue({
          code: "custom",
          path: ["fileSize"],
          message: "Thumbnail size cannot exceed 5 MB",
        });
      }
    }
  });

export const createResumeSchema = z.object({
  path: z.string().min(1),
  fileName: z.string().trim().min(1).max(255),
  fileType: z.enum(["PDF", "DOCX"]),
  mimeType: z.enum([
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ]),
  sizeBytes: z.number().int().positive().max(10 * 1024 * 1024),
});

export const confirmUploadSchema = z.object({
  type: z.enum([
    "PROFILE_PHOTO",
    "COMPANY_LOGO",
    "REEL_VIDEO",
    "REEL_THUMBNAIL",
    "RESUME",
    "COMPANY_VERIFICATION_DOCUMENT"
  ]),
  path: z.string().min(1),
});

export const deleteUploadSchema = z.object({
  type: z.enum(["REEL_VIDEO", "REEL_THUMBNAIL"]),
  path: z.string().min(1, "File path is required"),
});