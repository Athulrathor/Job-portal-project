import { useState } from 'react';
import { Pressable } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { ChevronRight } from 'lucide-react-native';

import { Text } from '@/components/ui/text';

type CollapsibleProps = {
  children: React.ReactNode;
  title: string;
};

function Collapsible({ children, title }: CollapsibleProps) {
  const [isOpen, setIsOpen] = useState(false);
  const rotation = useSharedValue(0);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const toggle = () => {
    setIsOpen((previous) => !previous);
    rotation.value = withTiming(isOpen ? 0 : 90, {
      duration: 200,
    });
  };

  return (
    <Animated.View layout={LinearTransition.duration(200)}>
      <Pressable
        onPress={toggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        className="flex-row items-center gap-2 py-2"
      >
        <Animated.View
          style={iconStyle}
          className="h-8 w-8 items-center justify-center rounded-md bg-muted"
        >
          <ChevronRight
            size={16}
            className="text-foreground"
          />
        </Animated.View>

        <Text variant="label" className="flex-1">
          {title}
        </Text>
      </Pressable>

      {isOpen && (
        <Animated.View
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(150)}
          className="ml-8 mt-3 rounded-lg border border-border bg-card p-4"
        >
          {children}
        </Animated.View>
      )}
    </Animated.View>
  );
}

export { Collapsible };