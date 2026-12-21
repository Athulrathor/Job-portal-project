
import api from "../axios";
import { API_ENDPOINTS } from "../endpoint";
import { setAccessToken } from "../axios";

import type {
  RequestOtpPayload,
  RequestOtpResponse,
  VerifyOtpPayload,
  VerifyOtpResponse,
  RefreshTokenResponse,
} from "../../types/auth.types";

export const authService = {
  requestOtp: async (
    payload: RequestOtpPayload,
  ): Promise<RequestOtpResponse> => {
    const response = await api.post(
      API_ENDPOINTS.AUTH.REQUEST_OTP,
      payload,
    );

    return response.data;
  },

  verifyOtp: async (
    payload: VerifyOtpPayload,
  ): Promise<VerifyOtpResponse> => {
    const response = await api.post(
      API_ENDPOINTS.AUTH.VERIFY_OTP,
      payload,
    );

    const data: VerifyOtpResponse = response.data;

    setAccessToken(data.accessToken);

    return data;
  },

  refreshToken: async (): Promise<RefreshTokenResponse> => {
    const response = await api.post(API_ENDPOINTS.AUTH.REFRESH);

    const data: RefreshTokenResponse = response.data;

    setAccessToken(data.accessToken);

    return data;
  },

  logout: async (): Promise<void> => {
    try {
      await api.post(API_ENDPOINTS.AUTH.LOGOUT);
    } finally {
      setAccessToken(null);
    }
  },
};
