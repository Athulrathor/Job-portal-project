import { Router } from "express";
import { AuthController } from "./auth-controller.js";

const authRouter = Router();

authRouter.post("/request-otp", AuthController.requestOtp);
authRouter.post("/verify-otp", AuthController.verify);
authRouter.post("/refresh", AuthController.refresh);
authRouter.post("/logout", AuthController.logout);

export default authRouter;