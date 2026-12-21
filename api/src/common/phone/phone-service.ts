import { parsePhoneNumberFromString } from "libphonenumber-js";

import { AppError } from "../errors/app-error.js";

export function normalize(mobileNumber: string): string {
  const phoneNumber = parsePhoneNumberFromString(mobileNumber.trim());

  if (!phoneNumber || !phoneNumber.isValid()) {
    throw new AppError("Invalid mobile number", 400, "INVALID_MOBILE_NUMBER");
  }

  return phoneNumber.number;
}

export function isValid(mobileNumber: string): boolean {
  const phoneNumber = parsePhoneNumberFromString(mobileNumber.trim());

  return phoneNumber?.isValid() ?? false;
}
