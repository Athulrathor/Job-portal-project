
import api from "../axios";
import { API_ENDPOINTS } from "../endpoint";

import type {
  CreateCompanyPayload,
  UpdateCompanyPayload,
  JoinCompanyPayload, 
  ConfirmCompanyUploadPayload,
  Company} from "../../types/company.types";

export const createCompany = async (
  payload: CreateCompanyPayload,
) => {
  const response = await api.post(
    API_ENDPOINTS.COMPANY.BASE,
    payload,
  );

  return response.data;
};

export const joinCompany = async (
  payload: JoinCompanyPayload,
) => {
  const response = await api.post(
    API_ENDPOINTS.COMPANY.JOIN,
    payload,
  );

  return response.data;
};

export const getCompany = async () => {
  const response = await api.get(
    API_ENDPOINTS.COMPANY.BASE,
  );

  return response.data;
};

export const getMyCompanies = async (): Promise<Company[]> => {
  const response = await api.get(API_ENDPOINTS.COMPANY.MY_COMPANIES);
  return response.data.data;
};

export const updateCompany = async (
  payload: UpdateCompanyPayload,
) => {
  const response = await api.patch(
    API_ENDPOINTS.COMPANY.BASE,
    payload,
  );

  return response.data;
};

export const confirmCompanyLogo = async (
  path: string,
) => {
  const payload: ConfirmCompanyUploadPayload = {
    type: "COMPANY_LOGO",
    path,
  };

  const response = await api.post(
    API_ENDPOINTS.COMPANY.LOGO_CONFIRM,
    payload,
  );

  return response.data;
};

export const confirmCompanyVerificationDocument = async (
  path: string,
) => {
  const payload: ConfirmCompanyUploadPayload = {
    type: "COMPANY_VERIFICATION_DOCUMENT",
    path,
  };

  const response = await api.post(
    API_ENDPOINTS.COMPANY.VERIFICATION_DOCUMENT_CONFIRM,
    payload,
  );

  return response.data;
};
