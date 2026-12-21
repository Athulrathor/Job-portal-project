
import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";

import type {
  User,
  Onboarding,
  VerifyOtpResponse,
} from "@/types/auth.types";

import { setAccessToken } from "@/apis/axios";
import { authService } from "@/apis/services/auth.service";

export const restoreSession = createAsyncThunk(
  "auth/restoreSession",
  async (_, { rejectWithValue }) => {
    try {
      const response = await authService.refreshToken();
      return response.user;
    } catch {
      setAccessToken(null);
      return rejectWithValue("Unable to restore session");
    }
  },
);

interface AuthState {
  user: User | null;
  onboarding: Onboarding | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const initialState: AuthState = {
  user: null,
  onboarding: null,
  isAuthenticated: false,
  isLoading: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    setAuthSession: (
      state,
      action: PayloadAction<VerifyOtpResponse>,
    ) => {
      state.user = action.payload.user;
      state.onboarding = action.payload.onboarding ?? null;
      state.isAuthenticated = true;
      state.isLoading = false;
    },

    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },

    setOnboarding: (
      state,
      action: PayloadAction<Onboarding | null>,
    ) => {
      state.onboarding = action.payload;
    },

    clearUser: (state) => {
      state.user = null;
      state.onboarding = null;
      state.isAuthenticated = false;
    },

    setAuthLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },

    setProfilePhoto: (state, action: PayloadAction<string>) => {
      if (state.user) {
        state.user.profilePhotoUrl = action.payload;
      }
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.onboarding = null;
        state.isAuthenticated = true;
        state.isLoading = false;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.user = null;
        state.onboarding = null;
        state.isAuthenticated = false;
        state.isLoading = false;
      });
  },
});

export const {
  setAuthSession,
  setUser,
  setOnboarding,
  clearUser,
  setAuthLoading,
  setProfilePhoto,
} = authSlice.actions;

export default authSlice.reducer;
