import { AxiosError } from "axios";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  View,
} from "react-native";

import { authService } from "@/apis/services/auth.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import type { RequestedRole } from "@/types/auth.types";

export default function RequestOtpScreen() {
  const [role, setRole] = useState<RequestedRole>("CANDIDATE");
  const [mobileNumber, setMobileNumber] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [referralCode, setReferralCode] = useState("");

  const handleRequestOtp = async () => {
    const phone = mobileNumber.replace(/\D/g, "");

    if (phone.length !== 10) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }

    try {
      setError("");
      setIsLoading(true);

      const formattedNumber = `+91${phone}`;

      await authService.requestOtp({
        mobileNumber: formattedNumber,
        requestedRole: role,
        referralCode: role === "HR" ? referralCode.trim() : undefined,
      });

      router.push({
        pathname: "/(auth)/verify-otp",
        params: {
          mobileNumber: formattedNumber,
          requestedRole: role,
          referralCode: role === "HR" ? referralCode.trim() : "",
        },
      });
    } catch (err) {
      const axiosError = err as AxiosError<{ message?: string }>;
      setError(
        axiosError.response?.data?.message ??
          "Unable to send OTP. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View className="flex-1 justify-center px-2">
        <View className="mb-10">
          <Text variant="h2" className="mb-3 border-0 pb-0">
            Welcome
          </Text>
          <Text className="text-muted-foreground">
            Choose how you want to use the platform.
          </Text>
        </View>
        <View className="mb-7 gap-3">
          <Pressable
            onPress={() => setRole("CANDIDATE")}
            className={`rounded-xl border p-4 ${
              role === "CANDIDATE"
                ? "border-primary bg-primary/5"
                : "border-border"
            }`}
          >
            <Text className="font-semibold">I need a job</Text>
            <Text className="mt-1 text-sm text-muted-foreground">
              Find jobs and connect with companies.
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setRole("HR")}
            className={`rounded-xl border p-4 ${
              role === "HR" ? "border-primary bg-primary/5" : "border-border"
            }`}
          >
            <Text className="font-semibold">I want to hire</Text>
            <Text className="mt-1 text-sm text-muted-foreground">
              Find candidates and manage hiring.
            </Text>
          </Pressable>
        </View>
        <Text className="mb-2 font-medium">Mobile number</Text>
        <View className="flex-row items-center gap-1 relative justify-between w-[86%]">
          <View className="h-10 justify-center rounded-md border border-input px-2">
            <Text>+91</Text>
          </View>

          <Input
            className="flex-1"
            placeholder="Enter 10-digit number"
            keyboardType="number-pad"
            maxLength={10}
            value={mobileNumber}
            onChangeText={(value) => {
              setMobileNumber(value.replace(/\D/g, ""));
              setError("");
            }}
          />
        </View>
        {error ? (
          <Text className="mt-3 text-sm text-destructive">{error}</Text>
        ) : null}
        {role === "HR" && (
          <View className="mt-5">
            <Text className="mb-2 font-medium">Referral Code (Optional)</Text>

            <Input
              placeholder="Enter company referral code"
              autoCapitalize="characters"
              value={referralCode}
              onChangeText={setReferralCode}
            />

            <Text className="mt-2 text-xs text-muted-foreground">
              Have a company referral code? Enter it to join an existing
              company.
            </Text>
          </View>
        )}

        <Button
          className="mt-6"
          size="lg"
          disabled={isLoading}
          onPress={handleRequestOtp}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="font-semibold text-primary-foreground">
              Continue
            </Text>
          )}
        </Button>
        <Text className="mt-5 text-center text-xs text-muted-foreground">
          By continuing, you agree to our terms and privacy policy.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}
