export const STORAGE_BUCKETS = {
  PROFILE_PHOTOS: "public-media",
  REELS: "public-media",
  RESUME: "private-document",
  COMPANY_DOCUMENTS: "private-document",
} as const;

export const STORAGE_CONFIG = {
  PROFILE_PHOTO: {
    maxSize: 5 * 1024 * 1024,
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
    folder: "profiles",
  },

  COMPANY_LOGO: {
    maxSize: 5 * 1024 * 1024,
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
    folder: "companies",
  },

  REEL_VIDEO: {
    maxSize: 100 * 1024 * 1024,
    allowedMimeTypes: ["video/mp4"],
    folder: "videos",
  },

  REEL_THUMBNAIL: {
    maxSize: 5 * 1024 * 1024,
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
    folder: "thumbnails",
  },

  RESUME: {
    maxSize: 10 * 1024 * 1024,
    allowedMimeTypes: [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    folder: "resumes",
  },

  COMPANY_VERIFICATION_DOCUMENT: {
    maxSize: 10 * 1024 * 1024,
    allowedMimeTypes: ["application/pdf", "image/jpeg", "image/png"],
    folder: "company-documents",
  },
} as const;