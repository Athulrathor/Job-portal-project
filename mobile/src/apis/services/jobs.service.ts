import { CompanyPublishedJob } from "@/types/jobs.types";
import { API_ENDPOINTS } from "../endpoint";
import api from "../axios";

export const jobsService = {
  getCompanyPublishedJobs: async (
    companyId: string,
  ): Promise<CompanyPublishedJob[]> => {
    const response = await api.get(API_ENDPOINTS.JOB.COMPANY_JOBS(companyId));

    return response.data.data;
  },
};
