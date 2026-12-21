
import { Pressable, View } from "react-native";
import { router, usePathname } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import {
  Home,
  Search,
  Plus,
  MessageCircle,
  BriefcaseBusiness,
} from "lucide-react-native";

import { Text } from "@/components/ui/text";

const tabs = [
  { label: "Home", path: "/", Icon: Home },
  { label: "Explore", path: "/explore", Icon: Search },
  { label: "Create", path: "/create", Icon: Plus },
  { label: "Chats", path: "/chats", Icon: MessageCircle },
  { label: "My Work", path: "/jobs", Icon: BriefcaseBusiness },
] as const;

function TabItem({
  label,
  path,
  Icon,
  active,
}: {
  label: string;
  path: (typeof tabs)[number]["path"];
  Icon: (typeof tabs)[number]["Icon"];
  active: boolean;
}) {
  const scale = useSharedValue(1);
  const isCreate = label === "Create";

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[{ flex: 1, minWidth: 0 }, animatedStyle]}>
      <Pressable
        onPress={() => router.navigate(path)}
        onPressIn={() => {
          scale.value = withTiming(0.94, { duration: 120 });
        }}
        onPressOut={() => {
          scale.value = withTiming(1, { duration: 150 });
        }}
        className="h-full items-center justify-center gap-1"
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ selected: active }}
      >
        <View className="w-full items-center justify-center ">
          {isCreate ? (
            <View className="h-10 w-12 items-center justify-center rounded-full bg-primary">
              <Plus
                size={28}
                className="text-primary-foreground"
                strokeWidth={2.5}
              />
            </View>
          ) : (
            <Icon
              size={24}
              strokeWidth={active ? 2.4 : 1.8}
              className={
                active ? "text-primary" : "text-muted-foreground"
              }
            />
          )}
        </View>

        {/* <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
          variant="caption"
          className={
            active
              ? "font-semibold text-primary"
              : "font-medium text-muted-foreground"
          }
        >
          {label}
        </Text> */}

        {active && !isCreate && (
          <Animated.View
            entering={FadeIn.duration(180)}
            exiting={FadeOut.duration(120)}
            className="absolute top-0 h-0.5 w-5 rounded-full bg-primary"
          />
        )}
      </Pressable>
    </Animated.View>
  );
}

export function AppBottomTabs() {
  const pathname = usePathname();

  return (
    <SafeAreaView
      edges={["bottom"]}
      className="h-tab-bar border-t border-border bg-background"
    >
      <View className="flex-row items-center bg-background">
        {tabs.map(({ label, path, Icon }) => {
          const active =
            path === "/"
              ? pathname === "/"
              : pathname === path || pathname.startsWith(`${path}/`);

          return (
            <TabItem
              key={path}
              label={label}
              path={path}
              Icon={Icon}
              active={active}
            />
          );
        })}
      </View>
    </SafeAreaView>
  );
}
