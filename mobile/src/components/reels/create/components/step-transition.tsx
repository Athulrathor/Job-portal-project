import type { ReactNode } from "react";

import Animated, {
  FadeInLeft,
  FadeInRight,
  FadeOutLeft,
  FadeOutRight,
  ReduceMotion,
} from "react-native-reanimated";

interface StepTransitionProps {
  stepKey: string;
  direction: "forward" | "backward";
  children: ReactNode;
}

export function StepTransition({
  stepKey,
  direction,
  children,
}: StepTransitionProps) {
  const entering =
    direction === "forward"
      ? FadeInRight
      : FadeInLeft;

  const exiting =
    direction === "forward"
      ? FadeOutLeft
      : FadeOutRight;

  return (
    <Animated.View
      key={stepKey}
      entering={entering.duration(250).reduceMotion(ReduceMotion.System)}
      exiting={exiting.duration(200).reduceMotion(ReduceMotion.System)}
      className="flex-1"
    >
      {children}
    </Animated.View>
  );
}