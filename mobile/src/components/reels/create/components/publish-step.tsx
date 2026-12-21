import { Pressable, View } from "react-native";
import { CheckCircle2, FileText, Send } from "lucide-react-native";

import { Text } from "@/components/ui/text";
import type { ReelPublishChoice } from "@/types/create.types";

interface PublishStepProps {
  selectedChoice: ReelPublishChoice;
  onSelect: (choice: ReelPublishChoice) => void;
  error: string | null;
}

export function PublishStep({
  selectedChoice,
  onSelect,
  error,
}: PublishStepProps) {
  const choices = [
    {
      id: "PUBLISH" as const,
      title: "Publish now",
      description: "Make your reel visible to your audience.",
      icon: Send,
    },
    {
      id: "DRAFT" as const,
      title: "Save as draft",
      description: "Keep your reel private and publish it later.",
      icon: FileText,
    },
  ];

  return (
    <View className="flex-1 gap-5 px-4 py-5">
      <View className="gap-3">
        {choices.map((choice) => {
          const selected = String(selectedChoice) === choice.id;
          const Icon = choice.icon;

          return (
            <Pressable
              key={choice.id}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => onSelect(choice.id as ReelPublishChoice)}
              className={`flex-row items-center gap-3 rounded-xl border p-4 ${
                selected
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card"
              }`}
            >
              <View className="h-11 w-11 items-center justify-center rounded-full bg-muted">
                <Icon size={20} className="text-foreground" />
              </View>

              <View className="flex-1 gap-1">
                <Text className="font-semibold text-foreground">
                  {choice.title}
                </Text>
                <Text className="text-sm text-muted-foreground">
                  {choice.description}
                </Text>
              </View>

              {selected && (
                <CheckCircle2 size={21} className="text-primary" />
              )}
            </Pressable>
          );
        })}
      </View>

      {error && (
        <Text className="text-sm text-destructive">{error}</Text>
      )}

      <Text className="text-xs text-muted-foreground">
        You can manage your saved drafts and published reels later.
      </Text>
    </View>
  );
}