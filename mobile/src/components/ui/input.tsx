import { cn } from '@/libs/utils';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Platform, TextInput } from 'react-native';

type InputProps = React.ComponentProps<typeof TextInput> & {
  error?: boolean;
};

function Input({
  className,
  editable = true,
  error = false,
  onFocus,
  onBlur,
  ...props
}: InputProps) {
  const focusProgress = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: withTiming(1, { duration: 150 }),
    borderWidth: withTiming(focusProgress.value ? 2 : 1, {
      duration: 150,
    }),
  }));

  return (
    <Animated.View
      style={animatedStyle}
      className={cn(
        'flex h-input w-full flex-row items-center rounded-md border border-input bg-background',
        focusProgress.value === 1 && 'border-ring',
        error && 'border-destructive',
        !editable && 'opacity-50'
      )}
    >
      <TextInput
        editable={editable}
        onFocus={(event) => {
          focusProgress.value = withTiming(1, { duration: 150 });
          onFocus?.(event);
        }}
        onBlur={(event) => {
          focusProgress.value = withTiming(0, { duration: 150 });
          onBlur?.(event);
        }}
        className={cn(
          'h-full w-full min-w-0 px-3 text-base text-foreground',
          Platform.select({
            web: 'outline-none placeholder:text-muted-foreground selection:bg-primary',
            native: 'placeholder:text-muted-foreground/50',
          }),
          className
        )}
        {...props}
      />
    </Animated.View>
  );
}

export { Input };