import { AppError } from "../../common/errors/app-error.js";
import { UserGender } from "../../generated/prisma/enums.js";
import { z } from "zod";

import { candidateRepository } from "./candidate-repository.js";

import { updateCandidateProfileSchema } from "./candidate-validation.js";
import { Prisma } from "../../generated/prisma/client.js";
import { confirmUploadedFile } from "../../common/storage/storage-service.js";

interface CreateCandidateProfileOptions {
  userId: string;
  fullName: string;
  dateOfBirth?: Date;
  gender?: UserGender;
  headline?: string;
  bio?: string;
  location?: string;
  experienceYears: number;
  expectedSalary?: number;
}

type UpdateCandidateProfileOptions = z.infer<
  typeof updateCandidateProfileSchema
>;

export const candidateService = {
  createCandidateProfileService: async (
    data: CreateCandidateProfileOptions,
  ) => {
    const existingProfile =
      await candidateRepository.findCandidateProfileByUserId(data.userId);

    if (existingProfile) {
      throw new AppError("Candidate profile already exists", 409);
    }

    return candidateRepository.createCandidateProfile(data);
  },

  createEducationService: async (
    userId: string,
    data: Prisma.EducationCreateWithoutCandidateProfileInput,
  ) => {
    const profile =
      await candidateRepository.getCandidateProfileByUserId(userId);

    if (!profile) {
      throw new AppError("Candidate profile not found", 404);
    }

    return candidateRepository.createEducation(profile.id, data);
  },

  createResumeService: async (
    userId: string,
    data: {
      path: string;
      fileName: string;
    },
  ) => {
    const profile =
      await candidateRepository.getCandidateProfileByUserId(userId);

    if (!profile) {
      throw new AppError("Candidate profile not found", 404);
    }

    const uploadedFile = await confirmUploadedFile({
      userId,
      type: "RESUME",
      path: data.path,
    });

    const fileType =
      uploadedFile.mimeType === "application/pdf" ? "PDF" : "DOCX";

    return candidateRepository.createResume(profile.id, {
      fileUrl: uploadedFile.path,
      fileName: data.fileName,
      fileType,
      mimeType: uploadedFile.mimeType,
      sizeBytes: uploadedFile.fileSize,
    });
  },

  getCandidateProfileService: async (userId: string) => {
    const profile =
      await candidateRepository.getCandidateProfileByUserId(userId);

    if (!profile) {
      throw new AppError("Candidate profile not found", 404);
    }

    return profile;
  },

  getEducationService: async (userId: string) => {
    const profile =
      await candidateRepository.getCandidateProfileByUserId(userId);

    if (!profile) {
      throw new AppError("Candidate profile not found", 404);
    }

    return candidateRepository.getEducationByProfileId(profile.id);
  },

  getAllSkillsService: async () => {
    return candidateRepository.getAllSkills();
  },

  getResumesService: async (userId: string) => {
    const profile =
      await candidateRepository.getCandidateProfileByUserId(userId);

    if (!profile) {
      throw new AppError("Candidate profile not found", 404);
    }

    return candidateRepository.getResumesByProfileId(profile.id);
  },

  getResumeByIdService: async (userId: string, resumeId: string) => {
    const profile =
      await candidateRepository.getCandidateProfileByUserId(userId);

    if (!profile) {
      throw new AppError("Candidate profile not found", 404);
    }

    const resume = await candidateRepository.findResumeById(
      resumeId,
      profile.id,
    );

    if (!resume) {
      throw new AppError("Resume not found", 404);
    }

    return resume;
  },

  updateCandidateProfileService: async (
    userId: string,
    data: UpdateCandidateProfileOptions,
  ) => {
    const profile =
      await candidateRepository.getCandidateProfileByUserId(userId);

    if (!profile) {
      throw new AppError("Candidate profile not found", 404);
    }

    return candidateRepository.updateCandidateProfile(userId, data);
  },

  confirmProfilePhotoService: async (userId: string, path: string) => {
    const uploadedFile = await confirmUploadedFile({
      userId,
      type: "PROFILE_PHOTO",
      path,
    });

    const result = await candidateRepository.updateCandidateProfileImage(
      userId,
      uploadedFile.path,
    );

    if (result.count === 0) {
      throw new AppError("Candidate profile not found", 404);
    }

    return { message: "Profile photo updated successfully" };
  },

  setDefaultResumeService: async (userId: string, resumeId: string) => {
    const profile =
      await candidateRepository.getCandidateProfileByUserId(userId);

    if (!profile) {
      throw new AppError("Candidate profile not found", 404);
    }

    const updated = await candidateRepository.setDefaultResume(
      resumeId,
      profile.id,
    );

    if (!updated) {
      throw new AppError("Resume not found", 404);
    }

    return { message: "Default resume updated successfully" };
  },

  updateEducationService: async (
    userId: string,
    educationId: string,
    data: Prisma.EducationUpdateManyMutationInput,
  ) => {
    const profile =
      await candidateRepository.getCandidateProfileByUserId(userId);

    if (!profile) {
      throw new AppError("Candidate profile not found", 404);
    }

    const result = await candidateRepository.updateEducation(
      educationId,
      profile.id,
      data,
    );

    if (result.count === 0) {
      throw new AppError("Education record not found", 404);
    }

    return result;
  },

  addCandidateSkillsService: async (userId: string, skillIds: string[]) => {
    const profile =
      await candidateRepository.getCandidateProfileByUserId(userId);

    if (!profile) {
      throw new AppError("Candidate profile not found", 404);
    }

    const uniqueSkillIds = [...new Set(skillIds)];

    const skills = await candidateRepository.findSkillsByIds(uniqueSkillIds);

    if (skills.length !== uniqueSkillIds.length) {
      throw new AppError("One or more skills are invalid", 400);
    }

    return candidateRepository.addCandidateSkills(profile.id, uniqueSkillIds);
  },

  deleteEducationService: async (userId: string, educationId: string) => {
    const profile =
      await candidateRepository.getCandidateProfileByUserId(userId);

    if (!profile) {
      throw new AppError("Candidate profile not found", 404);
    }

    const result = await candidateRepository.deleteEducation(
      educationId,
      profile.id,
    );

    if (result.count === 0) {
      throw new AppError("Education record not found", 404);
    }

    return result;
  },

  removeCandidateSkillsService: async (userId: string, skillIds: string[]) => {
    const profile =
      await candidateRepository.getCandidateProfileByUserId(userId);

    if (!profile) {
      throw new AppError("Candidate profile not found", 404);
    }

    return candidateRepository.removeCandidateSkills(profile.id, [
      ...new Set(skillIds),
    ]);
  },

  deleteResumeService: async (userId: string, resumeId: string) => {
    const profile =
      await candidateRepository.getCandidateProfileByUserId(userId);

    if (!profile) {
      throw new AppError("Candidate profile not found", 404);
    }

    const result = await candidateRepository.deleteResume(resumeId, profile.id);

    if (result.count === 0) {
      throw new AppError("Resume not found", 404);
    }

    return { message: "Resume deleted successfully" };
  },
};
