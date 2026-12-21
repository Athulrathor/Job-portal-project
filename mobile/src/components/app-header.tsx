
import { router } from "expo-router";
import { Bell, UserRound } from "lucide-react-native";
import { Image, Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSelector } from "react-redux";

import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import type { RootState } from "@/features/store";

function HeaderAction({
  onPress,
  label,
  children,
}: {
  onPress: () => void;
  label: string;
  children: React.ReactNode;
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={onPress}
        onPressIn={() => {
          scale.value = withTiming(0.92, { duration: 120 });
        }}
        onPressOut={() => {
          scale.value = withTiming(1, { duration: 120 });
        }}
        className="h-10 w-10 items-center justify-center rounded-full active:bg-muted"
        accessibilityRole="button"
        accessibilityLabel={label}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

export function AppHeader() {
  const { isAuthenticated, user } = useSelector(
    (state: RootState) => state.auth,
  );

  return (
    <SafeAreaView edges={["top"]} className="bg-background">
      <View className="h-header flex-row items-center justify-between border-b border-border bg-background px-4">
        <Pressable
          onPress={() => router.navigate("/")}
          accessibilityRole="button"
          accessibilityLabel="Home"
        >
          <Text className="text-xl font-bold text-primary">
            JOBSEEKER
          </Text>
        </Pressable>

        {!isAuthenticated ? (
          <Button
            size="sm"
            onPress={() => router.push("/(auth)/request-otp")}
          >
            <Text>Login</Text>
          </Button>
        ) : (
          <View className="flex-row items-center gap-2">
            <HeaderAction
              label="Notifications"
              onPress={() => router.push("/notifications" as never)}
            >
              <Bell
                size={24}
                className="text-muted-foreground"
                strokeWidth={2}
              />
            </HeaderAction>

            <HeaderAction
              label="Profile"
              onPress={() => router.push("/profile")}
            >
              {user?.profilePhotoUrl ? (
                <Image
                  source={{ uri: user.profilePhotoUrl }}
                  className="h-9 w-9 rounded-full"
                />
              ) : (
                <View className="h-9 w-9 items-center justify-center rounded-full bg-muted">
                  <UserRound
                    size={25}
                    className="text-muted-foreground"
                  />
                </View>
              )}
            </HeaderAction>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}
