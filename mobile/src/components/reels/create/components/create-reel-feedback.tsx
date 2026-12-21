import { View } from "react-native";
import { CheckCircle2, CircleAlert } from "lucide-react-native";

import { Text } from "@/components/ui/text";

interface CreateReelFeedbackProps {
  status: "success" | "error";
  title: string;
  message: string;
}

export function CreateReelFeedback({
  status,
  title,
  message,
}: CreateReelFeedbackProps) {
  const isSuccess = status === "success";
  const Icon = isSuccess ? CheckCircle2 : CircleAlert;

  return (
    <View className="flex-1 items-center justify-center gap-4 px-6">
      <View
        className={`h-16 w-16 items-center justify-center rounded-full ${
          isSuccess ? "bg-success/10" : "bg-destructive/10"
        }`}
      >
        <Icon
          size={32}
          className={isSuccess ? "text-success" : "text-destructive"}
        />
      </View>

      <View className="items-center gap-2">
        <Text className="text-xl font-semibold text-foreground">
          {title}
        </Text>

        <Text className="text-center text-sm text-muted-foreground">
          {message}
        </Text>
      </View>
    </View>
  );
}