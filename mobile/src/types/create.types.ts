import type { ReelType } from "@/types/reels.type";

export type CreatorRole = "CANDIDATE" | "HR";

export type CreateReelStep =
  | "PURPOSE"
  | "COMPANY"
  | "JOB"
  | "VIDEO"
  | "THUMBNAIL"
  | "DETAILS"
  | "PREVIEW"
  | "PUBLISH";

export type ReelPublishChoice = "PUBLISH" | "DRAFT" | null;

export interface WizardStep {
  id: CreateReelStep;
  title: string;
  description: string;
}

export interface CreateReelForm {
  type: ReelType | null;
  companyId: string | null;
  jobId: string | null;
  title: string;
  description: string;
  caption: string;
  videoUri: string | null;
  thumbnailUri: string | null;
  publishChoice: ReelPublishChoice;
  videoDurationSeconds: number | null;
}

export interface CreateReelWizardState {
  currentStep: CreateReelStep;
  form: CreateReelForm;
  error: string | null;
}

export const INITIAL_CREATE_REEL_FORM: CreateReelForm = {
  type: null,
  companyId: null,
  jobId: null,
  title: "",
  description: "",
  caption: "",
  videoUri: null,
  thumbnailUri: null,
  publishChoice: null,
  videoDurationSeconds: null,
};

export const CANDIDATE_REEL_TYPES: ReelType[] = [
  "SKILL",
  "INTRODUCTION",
  "PROJECT",
  "CAREER_JOURNEY",
];

export const COMPANY_REEL_TYPES: ReelType[] = [
  "JOB",
  "COMPANY",
  "CULTURE",
  "ACHIEVEMENT",
];

export interface SelectedVideo {
  uri: string;
  durationSeconds: number;
  fileSize: number | null;
  mimeType: string | null;
  fileName: string | null;
}

export interface SelectedThumbnail {
  uri: string;
  mimeType: string;
  fileSize: number | null;
  fileName: string | null;
}