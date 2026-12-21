import { View } from "react-native";

import { Text } from "@/components/ui/text";

interface UploadProgressProps {
  progress: number;
  status: "idle" | "uploading" | "success" | "error";
}

const STATUS_LABELS = {
  idle: "Waiting to upload",
  uploading: "Uploading your reel...",
  success: "Upload completed",
  error: "Upload failed",
};

export function UploadProgress({ progress, status }: UploadProgressProps) {
  const percentage = Math.min(100, Math.max(0, progress));

  return (
    <View className="gap-2 rounded-xl border border-border bg-card p-4">
      <View className="flex-row items-center justify-between">
        <Text className="text-sm font-medium text-foreground">
          {STATUS_LABELS[status]}
        </Text>

        <Text className="text-sm font-semibold text-foreground">
          {percentage}%
        </Text>
      </View>

      <View className="h-2 overflow-hidden rounded-full bg-muted">
        <View
          className="h-full rounded-full bg-primary"
          style={{ width: `${percentage}%` }}
        />
      </View>

      {status === "error" && (
        <Text className="text-xs text-destructive">
          Please try uploading again.
        </Text>
      )}
    </View>
  );
}