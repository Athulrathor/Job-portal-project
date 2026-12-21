import { Text } from "@/components/ui/text";
import { View } from "react-native";

export default function HomeScreen() {
  return (
    <View className="flex-1 justify-center gap-4 bg-background p-2">
      {/* <Text className="text-2xl font-bold">Home Feed</Text> */}
      <Text variant="h1">Page title</Text>
      <Text variant="h2">Section title</Text>
      <Text variant="body">Normal content</Text>
      <Text variant="body-sm">Supporting content</Text>
      <Text variant="label">Email address</Text>
      <Text variant="caption">Last updated today</Text>
      <Text variant="overline">Featured jobs</Text>
    </View>
  );
}
