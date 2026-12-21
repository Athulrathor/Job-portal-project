import { Slot } from "expo-router";
import { View } from "react-native";

import { AppBottomTabs } from "../../components/app-bottom-tab";
import { AppHeader } from "@/components/app-header";

export default function MainLayout() {
  return (
    <View className="flex-1 bg-background">
      <AppHeader />
      <View className="flex-1">
        <Slot />
      </View>

      <AppBottomTabs />
    </View>
  );
}