import { Redirect, Stack } from "expo-router";
import { useSelector } from "react-redux";
import type { RootState } from "@/features/store";

export default function ProtectedLayout() {
  const { isAuthenticated, isLoading } = useSelector(
    (state: RootState) => state.auth,
  );

  if (isLoading) return null;

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/request-otp" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}