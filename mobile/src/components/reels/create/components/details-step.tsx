import { View, TextInput } from "react-native";

import { Text } from "@/components/ui/text";

interface DetailsStepProps {
  title: string;
  description: string;
  caption: string;
  onChange: (
    field: "title" | "description" | "caption",
    value: string,
  ) => void;
}

export function DetailsStep({
  title,
  description,
  caption,
  onChange,
}: DetailsStepProps) {
  return (
    <View className="flex-1 gap-5 px-4 py-5">
      {/* Title */}
      <View className="gap-2">
        <View className="flex-row items-center justify-between">
          <Text className="font-medium text-foreground">Title</Text>
          <Text className="text-xs text-muted-foreground">
            {title.length}/120
          </Text>
        </View>

        <TextInput
          value={title}
          onChangeText={(value) => onChange("title", value)}
          placeholder="Enter a reel title"
          placeholderTextColor="hsl(var(--muted-foreground))"
          maxLength={120}
          className="h-input rounded-lg border border-input bg-background px-3 text-base text-foreground"
        />
      </View>

      {/* Description */}
      <View className="gap-2">
        <Text className="font-medium text-foreground">Description</Text>

        <TextInput
          value={description}
          onChangeText={(value) => onChange("description", value)}
          placeholder="Explain what your reel is about..."
          placeholderTextColor="hsl(var(--muted-foreground))"
          multiline
          textAlignVertical="top"
          className="min-h-24 rounded-lg border border-input bg-background px-3 py-3 text-base text-foreground"
        />
      </View>

      {/* Caption */}
      <View className="gap-2">
        <View className="flex-row items-center justify-between">
          <Text className="font-medium text-foreground">Caption</Text>
          <Text className="text-xs text-muted-foreground">
            {caption.length}/2000
          </Text>
        </View>

        <TextInput
          value={caption}
          onChangeText={(value) => onChange("caption", value)}
          placeholder="Write a caption for your audience..."
          placeholderTextColor="hsl(var(--muted-foreground))"
          maxLength={2000}
          multiline
          textAlignVertical="top"
          className="min-h-28 rounded-lg border border-input bg-background px-3 py-3 text-base text-foreground"
        />
      </View>

      <Text className="text-xs text-muted-foreground">
        All fields are optional. You can continue without adding details.
      </Text>
    </View>
  );
}