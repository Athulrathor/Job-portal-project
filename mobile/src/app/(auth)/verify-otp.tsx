import type { AxiosError } from "axios";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  View,
} from "react-native";
import { useDispatch } from "react-redux";

import { authService } from "@/apis/services/auth.service";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { setAuthSession } from "@/features/auth/auth.slice";
import type { AppDispatch } from "@/features/store";
import type { RequestedRole } from "@/types/auth.types";

export default function VerifyOtpScreen() {
  const dispatch = useDispatch<AppDispatch>();

  const { mobileNumber, requestedRole } = useLocalSearchParams<{
    mobileNumber: string;
    requestedRole: RequestedRole;
    referralCode?: string;
  }>();

  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [resendSeconds, setResendSeconds] = useState(120);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setResendSeconds((previous) => (previous > 0 ? previous - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formattedTime = `${String(Math.floor(resendSeconds / 60)).padStart(2, "0")}:${String(resendSeconds % 60).padStart(2, "0")}`;

  const handleVerifyOtp = async () => {
    if (!/^\d{6}$/.test(otp)) {
      setError("Enter the 6-digit OTP.");
      return;
    }

    if (!mobileNumber || !requestedRole) {
      setError("Authentication details are missing. Please try again.");
      return;
    }

    try {
      setError("");
      setIsLoading(true);

      const response = await authService.verifyOtp({
        mobileNumber,
        otp,
      });

      dispatch(setAuthSession(response));

      // Temporary destination until onboarding screens are created.
      router.replace("/(main)");
    } catch (err) {
      const axiosError = err as AxiosError<{ message?: string }>;
      setError(
        axiosError.response?.data?.message ??
          "OTP verification failed. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendSeconds > 0 || isResending) return;

    if (!mobileNumber || !requestedRole) {
      setError("Authentication details are missing. Please try again.");
      return;
    }

    try {
      setError("");
      setIsResending(true);

      await authService.requestOtp({
        mobileNumber,
        requestedRole,
      });

      // Reset timer only after successful API response.
      setResendSeconds(120);
      setOtp("");
    } catch (err) {
      const axiosError = err as AxiosError<{ message?: string }>;

      setError(
        axiosError.response?.data?.message ??
          "Unable to resend OTP. Please try again.",
      );
    } finally {
      setIsResending(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View className="flex-1 justify-center px-6">
        <Text variant="h2" className="mb-3 border-0 pb-0">
          Verify your number
        </Text>

        <Text className="mb-8 text-muted-foreground">
          Enter the 6-digit OTP sent to {mobileNumber ?? "your mobile number"}.
        </Text>

        <View className="relative mb-2">
          {/* Six OTP boxes */}
          <View pointerEvents="none" className="flex-row gap-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <View
                key={index}
                className={`h-14 flex-1 items-center justify-center rounded-lg border ${
                  otp.length === index ? "border-primary" : "border-input"
                }`}
              >
                <Text className="text-xl font-semibold">
                  {otp[index] ?? ""}
                </Text>
              </View>
            ))}
          </View>

          {/* Hidden input that handles keyboard */}
          <TextInput
            className="absolute inset-0 opacity-0"
            value={otp}
            onChangeText={(value) => {
              const numericOtp = value.replace(/\D/g, "").slice(0, 6);

              setOtp(numericOtp);
              setError("");
            }}
            keyboardType="number-pad"
            maxLength={20}
            textContentType="oneTimeCode"
            autoComplete="sms-otp"
            caretHidden
            selectTextOnFocus
          />
        </View>

        {error ? (
          <Text className="mt-3 text-sm text-destructive">{error}</Text>
        ) : null}

        <Button
          className="mt-4"
          variant="ghost"
          disabled={resendSeconds > 0 || isResending}
          onPress={handleResendOtp}
        >
          {isResending ? (
            <ActivityIndicator />
          ) : (
            <Text
              className={
                resendSeconds > 0
                  ? "text-muted-foreground"
                  : "font-semibold text-primary"
              }
            >
              {resendSeconds > 0
                ? `Resend OTP in ${formattedTime}`
                : "Resend OTP"}
            </Text>
          )}
        </Button>

        <Button
          className="mt-6"
          size="lg"
          disabled={isLoading}
          onPress={handleVerifyOtp}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="font-semibold text-primary-foreground">
              Verify OTP
            </Text>
          )}
        </Button>

        <Button
          className="mt-3"
          variant="ghost"
          onPress={() => router.replace("/(auth)/request-otp")}
          disabled={isLoading}
        >
          <Text>Change mobile number</Text>
        </Button>
      </View>
    </KeyboardAvoidingView>
  );
}
