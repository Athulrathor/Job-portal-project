import { log } from "../logger/logger-service.js";
import { ISmsProvider } from "./interfaces/sms-provider-interface.js";

export async function sendOtp(mobileNumber: string, otp: string): Promise<void> {
  // await this.smsProvider.sendOtp(mobileNumber, otp);
  log(`Otp sent to ${mobileNumber}: ${otp}`, "sented...");
}
