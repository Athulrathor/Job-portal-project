import { Request, Response } from "express";

import {
  createSignedUploadUrl,
  confirmUploadedFile,
  deleteUploadedFile,
} from "./storage-service.js";

import {
  createUploadUrlSchema,
  confirmUploadSchema,
  deleteUploadSchema,
} from "./storage-validation.js";

type AuthenticatedRequest = Request & {
  user: {
    id: string;
  };
};

export const createUploadUrl = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  const data = createUploadUrlSchema.parse(req.body);

  const result = await createSignedUploadUrl({
    ...data,
    userId: req.user.id,
  });

  return res.status(200).json({
    message: "Upload URL generated successfully",
    data: result,
  });
};

export const confirmUpload = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  const data = confirmUploadSchema.parse(req.body);

  const result = await confirmUploadedFile({
    ...data,
    userId: req.user.id,
  });

  return res.status(200).json({
    message: "Upload verified successfully",
    data: result,
  });
};

export const deleteUpload = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  const data = deleteUploadSchema.parse(req.body);

  const result = await deleteUploadedFile({
    ...data,
    userId: req.user.id,
  });

  return res.status(200).json({
    message: "Uploaded file deleted successfully",
    data: result,
  });
};
