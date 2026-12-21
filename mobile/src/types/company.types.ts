
export type CompanyType = "PRIVATE_LIMITED" | "PUBLIC_LIMITED" | "PARTNERSHIP" | "PROPRIETORSHIP";

export type CompanyUploadType =
  | "COMPANY_LOGO"
  | "COMPANY_VERIFICATION_DOCUMENT";

export interface Company {
  id: string;
  name: string;
  logoUrl: string | null;
}

export interface CreateCompanyPayload {
  name: string;
  companyType: CompanyType;
  contactPerson?: string;
  contactEmail?: string;
  contactPhone?: string;
  address: string;
}

export type UpdateCompanyPayload = Partial<CreateCompanyPayload>;

export interface JoinCompanyPayload {
  refercode: string;
}

export interface ConfirmCompanyUploadPayload {
  type: CompanyUploadType;
  path: string;
}
