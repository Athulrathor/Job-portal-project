
import { useEffect } from "react";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

interface PulseProps {
  children: React.ReactNode;
  duration?: number;
  scale?: number;
}

export function Pulse({
  children,
  duration = 700,
  scale = 1.08,
}: PulseProps) {
  const progress = useSharedValue(1);

  useEffect(() => {
    progress.value = withRepeat(
      withSequence(
        withTiming(scale, { duration }),
        withTiming(1, { duration }),
      ),
      -1,
      false,
    );

    return () => cancelAnimation(progress);
  }, [duration, scale, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: progress.value }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      {children}
    </Animated.View>
  );
}
