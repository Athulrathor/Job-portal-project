export interface ISmsProvider {
  sendOtp(
    mobileNumber: string,
    otp: string,
  ): Promise<void>;
}