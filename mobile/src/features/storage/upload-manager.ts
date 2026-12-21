type UploadKey = "REEL_VIDEO" | "REEL_THUMBNAIL";

const activeUploads = new Map<UploadKey, AbortController>();

export const createUploadController = (key: UploadKey) => {
  // Prevent duplicate uploads for the same media.
  if (activeUploads.has(key)) {
    throw new Error(`${key} upload is already running`);
  }

  const controller = new AbortController();

  activeUploads.set(key, controller);

  return controller;
};

export const cancelUpload = (key: UploadKey) => {
  const controller = activeUploads.get(key);

  if (!controller) return;

  controller.abort();
//   activeUploads.delete(key);
};

export const clearUploadController = (
  key: UploadKey,
  controller: AbortController,
) => {
  // Don't accidentally remove a newer retry's controller.
  if (activeUploads.get(key) === controller) {
    activeUploads.delete(key);
  }
};

export const cancelAllUploads = () => {
  for (const controller of activeUploads.values()) {
    controller.abort();
  }

  activeUploads.clear();
};