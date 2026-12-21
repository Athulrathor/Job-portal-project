import { View } from "react-native";
import { Text } from "@/components/ui/text";
import type { CreateReelStep } from "@/types/create.types";

interface WizardHeaderProps {
  currentStep: CreateReelStep;
}

const STEP_CONTENT: Record<
  CreateReelStep,
  { title: string; description: string }
> = {
  PURPOSE: {
    title: "Choose your purpose",
    description: "What kind of reel do you want to create?",
  },
  COMPANY: {
    title: "Select company",
    description: "Choose the company you're creating this reel for.",
  },
  JOB: {
    title: "Select a job",
    description: "Choose the published job related to this reel.",
  },
  VIDEO: {
    title: "Add your video",
    description: "Select the video you want to share.",
  },
  THUMBNAIL: {
    title: "Choose a thumbnail",
    description: "Select an image to represent your reel.",
  },
  DETAILS: {
    title: "Add details",
    description: "Give your reel a title, description and caption.",
  },
  PREVIEW: {
    title: "Review your reel",
    description: "Check your content before publishing.",
  },
  PUBLISH: {
    title: "Ready to publish?",
    description: "Choose whether to publish now or save as a draft.",
  },
};

export function WizardHeader({ currentStep }: WizardHeaderProps) {
  const content = STEP_CONTENT[currentStep];

  return (
    <View className="gap-1 px-4 pt-3">
      <Text className="text-lg font-bold text-foreground">
        {content.title}
      </Text>

      <Text className="text-sm text-muted-foreground">
        {content.description}
      </Text>
    </View>
  );
}