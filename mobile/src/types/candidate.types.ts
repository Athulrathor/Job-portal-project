
export type UserGender = "MALE" | "FEMALE" | "OTHER";

export type InstitutionStatus = "SCHOOL" | "COLLEGE";

export interface CreateCandidateProfilePayload {
  fullName: string;
  dateOfBirth?: string;
  gender?: UserGender;
  headline?: string;
  bio?: string;
  location?: string;
  experienceYears?: number;
  expectedSalary?: number;
}

export type UpdateCandidateProfilePayload =
  Partial<CreateCandidateProfilePayload>;

export interface CreateEducationPayload {
  institution: InstitutionStatus;
  qualification: string;
  specialization: string;
  startDate: string;
  endDate?: string;
  grade: string;
}

export type UpdateEducationPayload =
  Partial<CreateEducationPayload>;

export interface AddCandidateSkillsPayload {
  skillIds: string[];
}
