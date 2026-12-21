import api from "../axios";
import { API_ENDPOINTS } from "../endpoint";

import type {
  CreateCandidateProfilePayload,
  UpdateCandidateProfilePayload,
  CreateEducationPayload,
  UpdateEducationPayload,
  AddCandidateSkillsPayload,
} from "../../types/candidate.types";

// Profile

export const createCandidateProfile = async (
  payload: CreateCandidateProfilePayload,
) => {
  const response = await api.post(API_ENDPOINTS.CANDIDATE.PROFILE, payload);

  return response.data;
};

export const getCandidateProfile = async () => {
  const response = await api.get(API_ENDPOINTS.CANDIDATE.PROFILE);

  return response.data;
};

export const updateCandidateProfile = async (
  payload: UpdateCandidateProfilePayload,
) => {
  const response = await api.patch(API_ENDPOINTS.CANDIDATE.PROFILE, payload);

  return response.data;
};

// Education

export const createEducation = async (payload: CreateEducationPayload) => {
  const response = await api.post(API_ENDPOINTS.CANDIDATE.EDUCATION, payload);

  return response.data;
};

export const getEducation = async () => {
  const response = await api.get(API_ENDPOINTS.CANDIDATE.EDUCATION);

  return response.data;
};

export const updateEducation = async (
  educationId: string,
  payload: UpdateEducationPayload,
) => {
  const response = await api.patch(
    API_ENDPOINTS.CANDIDATE.EDUCATION_BY_ID(educationId),
    payload,
  );

  return response.data;
};

export const deleteEducation = async (educationId: string) => {
  const response = await api.delete(
    API_ENDPOINTS.CANDIDATE.EDUCATION_BY_ID(educationId),
  );

  return response.data;
};

// Skills

export const addCandidateSkills = async (
  payload: AddCandidateSkillsPayload,
) => {
  const response = await api.post(API_ENDPOINTS.CANDIDATE.SKILLS, payload);

  return response.data;
};

export const getCandidateSkills = async () => {
  const response = await api.get(API_ENDPOINTS.CANDIDATE.SKILLS);

  return response.data;
};

// Resumes

export const getResumes = async () => {
  const response = await api.get(API_ENDPOINTS.CANDIDATE.RESUMES);

  return response.data;
};

export const setDefaultResume = async (resumeId: string) => {
  const response = await api.patch(
    API_ENDPOINTS.CANDIDATE.RESUME_DEFAULT(resumeId),
  );

  return response.data;
};

export const deleteResume = async (resumeId: string) => {
  const response = await api.delete(
    API_ENDPOINTS.CANDIDATE.RESUME_BY_ID(resumeId),
  );

  return response.data;
};
