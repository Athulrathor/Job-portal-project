import type { Request, Response } from "express";

import {
  addCandidateSkillsSchema,
  createCandidateProfileSchema,
  createEducationSchema,
  updateCandidateProfileSchema,
  updateEducationSchema,
} from "./candidate-validation.js";
import { candidateService } from "./candidate-service.js";
import {
  confirmUploadSchema,
  createResumeSchema,
} from "../../common/storage/storage-validation.js";
import { AppError } from "../../common/errors/app-error.js";

type AuthenticatedRequest = Request & {
  user: {
    id: string;
  };
};

export const candidateController = {
  createCandidateProfile: async (req: AuthenticatedRequest, res: Response) => {
    const data = createCandidateProfileSchema.parse(req.body);

    const profile = await candidateService.createCandidateProfileService({
      ...data,
      userId: req.user.id,
    });

    return res.status(201).json({
      message: "Candidate profile created successfully",
      data: profile,
    });
  },

  createEducationController: async (
    req: AuthenticatedRequest,
    res: Response,
  ) => {
    const data = createEducationSchema.parse(req.body);

    const education = await candidateService.createEducationService(
      req.user.id,
      data,
    );

    return res.status(201).json({
      message: "Education added successfully",
      data: education,
    });
  },

  createResumeController: async (req: AuthenticatedRequest, res: Response) => {
    const data = createResumeSchema.parse(req.body);

    const resume = await candidateService.createResumeService(
      req.user.id,
      data,
    );

    return res.status(201).json({
      message: "Resume uploaded successfully",
      data: resume,
    });
  },

  getCandidateProfile: async (req: AuthenticatedRequest, res: Response) => {
    const profile = await candidateService.getCandidateProfileService(
      req.user.id,
    );

    return res.status(200).json({
      message: "Candidate profile fetched successfully",
      data: profile,
    });
  },

  getEducationController: async (req: AuthenticatedRequest, res: Response) => {
    const education = await candidateService.getEducationService(req.user.id);

    return res.status(200).json({
      message: "Education fetched successfully",
      data: education,
    });
  },

  updateCandidateProfile: async (req: AuthenticatedRequest, res: Response) => {
    const data = updateCandidateProfileSchema.parse(req.body);

    const profile = await candidateService.updateCandidateProfileService(
      req.user.id,
      data,
    );

    return res.status(200).json({
      message: "Candidate profile updated successfully",
      data: profile,
    });
  },

  getAllSkillsController: async (req: Request, res: Response) => {
    const skills = await candidateService.getAllSkillsService();

    return res.status(200).json({
      message: "Skills fetched successfully",
      data: skills,
    });
  },

  getResumesController: async (req: AuthenticatedRequest, res: Response) => {
    const resumes = await candidateService.getResumesService(req.user.id);

    return res.status(200).json({
      message: "Resumes fetched successfully",
      data: resumes,
    });
  },

  updateEducationController: async (
    req: AuthenticatedRequest,
    res: Response,
  ) => {
    const data = updateEducationSchema.parse(req.body);

    const result = await candidateService.updateEducationService(
      req.user.id,
      req.params.educationId as string,
      data,
    );

    return res.status(200).json({
      message: "Education updated successfully",
      data: result,
    });
  },

  confirmProfilePhotoController: async (
    req: AuthenticatedRequest,
    res: Response,
  ) => {
    const { type, path } = confirmUploadSchema.parse(req.body);

    if (type !== "PROFILE_PHOTO") {
      throw new AppError("Invalid upload type", 400);
    }

    const result = await candidateService.confirmProfilePhotoService(
      req.user.id,
      path,
    );

    return res.status(200).json(result);
  },

  setDefaultResumeController: async (
    req: AuthenticatedRequest,
    res: Response,
  ) => {
    let { resumeId } = req.params;
    if (Array.isArray(resumeId)) {
      resumeId = resumeId[0];
    }

    await candidateService.setDefaultResumeService(
      req.user.id,
      resumeId as string,
    );

    return res.status(200).json({
      message: "Default resume updated successfully",
    });
  },

  addCandidateSkillsController: async (
    req: AuthenticatedRequest,
    res: Response,
  ) => {
    const { skillIds } = addCandidateSkillsSchema.parse(req.body);

    const result = await candidateService.addCandidateSkillsService(
      req.user.id,
      skillIds,
    );

    return res.status(200).json({
      message: "Skills added successfully",
      data: result,
    });
  },

  deleteEducationController: async (
    req: AuthenticatedRequest,
    res: Response,
  ) => {
    await candidateService.deleteEducationService(
      req.user.id,
      req.params.educationId as string,
    );

    return res.status(200).json({
      message: "Education deleted successfully",
    });
  },

  removeCandidateSkillsController: async (
    req: AuthenticatedRequest,
    res: Response,
  ) => {
    const { skillIds } = addCandidateSkillsSchema.parse(req.body);

    const result = await candidateService.removeCandidateSkillsService(
      req.user.id,
      skillIds,
    );

    return res.status(200).json({
      message: "Skills removed successfully",
      data: result,
    });
  },

  deleteResumeController: async (req: AuthenticatedRequest, res: Response) => {
    let { resumeId } = req.params;
    if (Array.isArray(resumeId)) {
      resumeId = resumeId[0];
    }

    await candidateService.deleteResumeService(req.user.id, resumeId as string);

    return res.status(200).json({
      message: "Resume deleted successfully",
    });
  },
};
