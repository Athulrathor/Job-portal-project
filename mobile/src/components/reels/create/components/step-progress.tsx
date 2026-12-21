import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { Text } from "@/components/ui/text";

interface StepProgressProps {
  currentStepIndex: number;
  totalSteps: number;
}

export function StepProgress({
  currentStepIndex,
  totalSteps,
}: StepProgressProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    const percentage =
      totalSteps > 1
        ? ((currentStepIndex + 1) / totalSteps) * 100
        : 100;

    progress.value = withTiming(percentage, {
      duration: 350,
    });
  }, [currentStepIndex, totalSteps, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
  }));

  return (
    <View className="gap-2 px-4 py-3">
      <View className="flex-row items-center justify-between">
        <Text className="text-sm font-medium text-foreground">
          Create your reel
        </Text>

        <Text className="text-xs text-muted-foreground">
          Step {currentStepIndex + 1} of {totalSteps}
        </Text>
      </View>

      <View className="h-1.5 overflow-hidden rounded-full bg-muted">
        <Animated.View
          className="h-full rounded-full bg-primary"
          style={animatedStyle}
        />
      </View>
    </View>
  );
}