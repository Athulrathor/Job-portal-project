import { Router, type RequestHandler } from "express";

import {
  createUploadUrl,
  confirmUpload,
  deleteUpload,
} from "./storage-controller.js";
import { authenticate } from "../../middlewares/auth-middleware.js";

const storageRouter = Router();

storageRouter.post("/signed-upload", authenticate, createUploadUrl as unknown as RequestHandler);
storageRouter.post("/confirm-upload", authenticate, confirmUpload as unknown as RequestHandler);
storageRouter.patch("/delete-upload",authenticate,deleteUpload as unknown as RequestHandler);

export default storageRouter;