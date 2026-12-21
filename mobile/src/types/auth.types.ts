
export type UserRole = "CANDIDATE" | "HR" | "ADMIN";

export type RequestedRole = "CANDIDATE" | "HR";

export type AccountStatus =
  | "ACTIVE"
  | "SUSPENDED"
  | "DELETED_PENDING"
  | "DELETED";

export interface User {
  id: string;
  mobileNumber: string;
  role: UserRole;
  accountStatus: AccountStatus;
  mobileVerifiedAt: string | null;
  profilePhotoUrl: string | null;
  lastLoginAt: string | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RequestOtpPayload {
  mobileNumber: string;
  requestedRole: RequestedRole;
  referralCode?: string;
}

export interface RequestOtpResponse {
  message: string;
}

export interface VerifyOtpPayload {
  mobileNumber: string;
  otp: string;
}

export interface CompanyMembership {
  id: string;
  role: string;
  company: {
    id: string;
    name: string;
    verificationStatus: string;
  };
}

export interface CandidateOnboarding {
  completed: boolean;
  nextStep: "DASHBOARD" | "CREATE_PROFILE";
}

export interface HrOnboarding {
  completed: boolean;
  nextStep: "DASHBOARD" | "COMPANY_ONBOARDING";
  companies: CompanyMembership[];
}

export type Onboarding = CandidateOnboarding | HrOnboarding;

export interface VerifyOtpResponse {
  accessToken: string;
  user: User;
  onboarding?: Onboarding;
}

export interface RefreshTokenResponse {
  accessToken: string;
  user: User;
}
