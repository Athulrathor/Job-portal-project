import { cn } from '@/libs/utils';
import { Slot } from '@rn-primitives/slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { Platform, Text as RNText, type Role } from 'react-native';

const textVariants = cva(
  cn(
    'text-foreground text-base',
    Platform.select({
      web: 'select-text',
    })
  ),
  {
    variants: {
      variant: {
        default: '',

        // Headings
        h1: 'text-4xl font-bold tracking-tight',
        h2: 'text-3xl font-semibold tracking-tight',
        h3: 'text-2xl font-semibold tracking-tight',
        h4: 'text-xl font-semibold tracking-tight',
        h5: 'text-lg font-semibold',
        h6: 'text-base font-semibold',

        // Body
        p: 'mt-3 text-base leading-relaxed',
        body: 'text-foreground text-base leading-normal',
        'body-sm': 'text-foreground text-sm leading-normal',

        // Supporting text
        lead: 'text-xl text-muted-foreground leading-relaxed',
        large: 'text-lg font-semibold',
        small: 'text-sm font-medium leading-none',
        muted: 'text-sm text-muted-foreground',
        label: 'text-sm font-medium',
        caption: 'text-muted-foreground text-xs leading-normal',
        overline: 'text-xs font-semibold uppercase tracking-wider text-muted-foreground',

        // Special
        blockquote: 'mt-4 border-l-2 border-border pl-3 italic',
        code: 'relative rounded bg-muted px-1 py-0.5 font-mono text-sm font-semibold',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

type TextVariantProps = VariantProps<typeof textVariants>;
type TextVariant = NonNullable<TextVariantProps['variant']>;

const ROLE: Partial<Record<TextVariant, Role>> = {
  h1: 'heading',
  h2: 'heading',
  h3: 'heading',
  h4: 'heading',
  h5: 'heading',
  h6: 'heading',
  blockquote: Platform.select({ web: 'blockquote' as Role }),
  code: Platform.select({ web: 'code' as Role }),
};

const ARIA_LEVEL: Partial<Record<TextVariant, string>> = {
  h1: '1',
  h2: '2',
  h3: '3',
  h4: '4',
  h5: '5',
  h6: '6',
};

const TextClassContext = React.createContext<string | undefined>(undefined);

function Text({
  className,
  asChild = false,
  variant = 'default',
  ...props
}: React.ComponentProps<typeof RNText> &
  React.RefAttributes<typeof RNText> &
  TextVariantProps & {
    asChild?: boolean;
  }) {
  const textClass = React.useContext(TextClassContext);
  const Component = asChild ? Slot : RNText;

  return (
    <Component
      className={cn(textVariants({ variant }), textClass, className)}
      role={variant ? ROLE[variant] : undefined}
      aria-level={variant ? ARIA_LEVEL[variant] : undefined}
      {...props}
    />
  );
}

export { Text, TextClassContext };

{/* <Text variant="h1">Page title</Text>
<Text variant="h2">Section title</Text>
<Text variant="body">Normal content</Text>
<Text variant="body-sm">Supporting content</Text>
<Text variant="label">Email address</Text>
<Text variant="caption">Last updated today</Text>
<Text variant="overline">Featured jobs</Text> */}