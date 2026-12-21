import { ActivityIndicator, Pressable, View } from "react-native";
import { ChevronLeft, ChevronRight } from "lucide-react-native";

import { Text } from "@/components/ui/text";

interface WizardNavigationProps {
  onPrevious: () => void;
  onNext: () => void;
  isFirstStep: boolean;
  isNextDisabled?: boolean;
  isLoading?: boolean;
  nextLabel?: string;
}

export function WizardNavigation({
  onPrevious,
  onNext,
  isFirstStep,
  isNextDisabled = false,
  isLoading = false,
  nextLabel = "Continue",
}: WizardNavigationProps) {
  return (
    <View className="flex-row items-center gap-3 border-t border-border bg-background px-4 py-4">
      {!isFirstStep && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Previous step"
          disabled={isLoading}
          onPress={onPrevious}
          className="h-button-md flex-1 flex-row items-center justify-center gap-2 rounded-lg border border-border active:bg-muted"
        >
          <ChevronLeft size={18} className="text-foreground" />
          <Text className="font-medium text-foreground">Previous</Text>
        </Pressable>
      )}

      <Pressable
        accessibilityRole="button"
        disabled={isNextDisabled || isLoading}
        onPress={onNext}
        className={`h-button-md flex-1 flex-row items-center justify-center gap-2 rounded-lg bg-primary ${
          isNextDisabled || isLoading ? "opacity-50" : "active:opacity-80"
        }`}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color="white" />
        ) : (
          <>
            <Text className="font-semibold text-primary-foreground">
              {nextLabel}
            </Text>
            <ChevronRight size={18} className="text-primary-foreground" />
          </>
        )}
      </Pressable>
    </View>
  );
}