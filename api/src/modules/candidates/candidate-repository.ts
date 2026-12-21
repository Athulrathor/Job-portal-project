import { prisma } from "../../common/database/prisma-service.js";
import type { Prisma } from "../../generated/prisma/client.js";
import { UserGender } from "../../generated/prisma/enums.js";

export const candidateRepository = {
  findCandidateProfileByUserId: (userId: string) => {
    return prisma.candidateProfile.findUnique({
      where: { userId },
    });
  },
  createCandidateProfile: (data: {
    userId: string;
    fullName: string;
    dateOfBirth?: Date;
    gender?: UserGender;
    headline?: string;
    bio?: string;
    location?: string;
    experienceYears: number;
    expectedSalary?: number;
  }) => {
    return prisma.candidateProfile.create({
      data,
    });
  },

  createEducation: (
    candidateProfileId: string,
    data: Prisma.EducationCreateWithoutCandidateProfileInput,
  ) => {
    return prisma.education.create({
      data: {
        ...data,
        candidateProfile: {
          connect: { id: candidateProfileId },
        },
      },
    });
  },

  createResume: (
    candidateProfileId: string,
    data: Prisma.ResumeCreateWithoutCandidateProfileInput,
  ) => {
    return prisma.resume.create({
      data: {
        ...data,
        candidateProfile: {
          connect: { id: candidateProfileId },
        },
      },
    });
  },

  getCandidateProfileByUserId: (userId: string) => {
    return prisma.candidateProfile.findUnique({
      where: { userId },
      include: {
        education: true,
        candidateSkills: {
          include: {
            skill: true,
          },
        },
        resume: {
          where: { deletedAt: null },
        },
      },
    });
  },

  getEducationByProfileId: (candidateProfileId: string) => {
    return prisma.education.findMany({
      where: { candidateProfileId },
      orderBy: { startDate: "desc" },
    });
  },

  getAllSkills: () => {
    return prisma.skill.findMany({
      orderBy: {
        name: "asc",
      },
    });
  },

  findSkillsByIds: (skillIds: string[]) => {
    return prisma.skill.findMany({
      where: {
        id: { in: skillIds },
      },
      select: { id: true },
    });
  },

  getResumesByProfileId: (candidateProfileId: string) => {
    return prisma.resume.findMany({
      where: {
        candidateProfileId,
        deletedAt: null,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  },

  findResumeById: (resumeId: string, candidateProfileId: string) => {
    return prisma.resume.findFirst({
      where: {
        id: resumeId,
        candidateProfileId,
        deletedAt: null,
      },
    });
  },

  updateCandidateProfile: (
    userId: string,
    data: Prisma.CandidateProfileUpdateInput,
  ) => {
    return prisma.candidateProfile.update({
      where: { userId },
      data,
    });
  },

  updateEducation: (
    educationId: string,
    candidateProfileId: string,
    data: Prisma.EducationUpdateInput,
  ) => {
    return prisma.education.updateMany({
      where: {
        id: educationId,
        candidateProfileId,
      },
      data,
    });
  },

  updateCandidateProfileImage: (userId: string, profileImageUrl: string) => {
    return prisma.candidateProfile.updateMany({
      where: {
        userId,
      },
      data: {
        profileImageUrl,
      },
    });
  },

  setDefaultResume: async (resumeId: string, candidateProfileId: string) => {
    return prisma.$transaction(async (tx) => {
      const resume = await tx.resume.findFirst({
        where: {
          id: resumeId,
          candidateProfileId,
          deletedAt: null,
        },
        select: { id: true },
      });

      if (!resume) return false;

      await tx.resume.updateMany({
        where: {
          candidateProfileId,
          deletedAt: null,
        },
        data: { isDefault: false },
      });

      await tx.resume.update({
        where: { id: resumeId },
        data: { isDefault: true },
      });

      return true;
    });
  },

  addCandidateSkills: (candidateProfileId: string, skillIds: string[]) => {
    return prisma.candidateSkill.createMany({
      data: skillIds.map((skillId) => ({
        candidateProfileId,
        skillId,
      })),
      skipDuplicates: true,
    });
  },

  deleteEducation: (educationId: string, candidateProfileId: string) => {
    return prisma.education.deleteMany({
      where: {
        id: educationId,
        candidateProfileId,
      },
    });
  },

  removeCandidateSkills: (candidateProfileId: string, skillIds: string[]) => {
    return prisma.candidateSkill.deleteMany({
      where: {
        candidateProfileId,
        skillId: { in: skillIds },
      },
    });
  },

  deleteResume: (resumeId: string, candidateProfileId: string) => {
    return prisma.resume.updateMany({
      where: {
        id: resumeId,
        candidateProfileId,
        deletedAt: null,
      },
      data: {
        deletedAt: new Date(),
        isDefault: false,
      },
    });
  },
};
