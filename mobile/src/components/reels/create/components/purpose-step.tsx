import { Pressable, View } from "react-native";
import {
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  FolderKanban,
  Lightbulb,
  Trophy,
  TrendingUp,
  UserRound,
  UsersRound,
} from "lucide-react-native";

import { Text } from "@/components/ui/text";
import type { ReelType } from "@/types/reels.type";
import type { CreatorRole } from "@/types/create.types";

interface PurposeStepProps {
  role: CreatorRole;
  selectedType: ReelType | null;
  onSelect: (type: ReelType) => void;
  error: string | null;
}

const candidateOptions = [
  {
    type: "SKILL",
    title: "Show Your Skills",
    description: "Demonstrate your technical or professional skills.",
    icon: Lightbulb,
  },
  {
    type: "INTRODUCTION",
    title: "Introduce Yourself",
    description: "Tell employers who you are and what you do.",
    icon: UserRound,
  },
  {
    type: "PROJECT",
    title: "Project Showcase",
    description: "Showcase projects you have built.",
    icon: FolderKanban,
  },
  {
    type: "CAREER_JOURNEY",
    title: "Career Journey",
    description: "Share your learning and career experiences.",
    icon: TrendingUp,
  },
] as const;

const companyOptions = [
  {
    type: "JOB",
    title: "Hiring Announcement",
    description: "Promote an open position at your company.",
    icon: BriefcaseBusiness,
  },
  {
    type: "COMPANY",
    title: "About Company",
    description: "Introduce your company and its work.",
    icon: Building2,
  },
  {
    type: "CULTURE",
    title: "Company Culture",
    description: "Showcase your workplace and team.",
    icon: UsersRound,
  },
  {
    type: "ACHIEVEMENT",
    title: "Company Achievement",
    description: "Share milestones and accomplishments.",
    icon: Trophy,
  },
] as const;

export function PurposeStep({
  role,
  selectedType,
  onSelect,
  error,
}: PurposeStepProps) {
  const options =
    role === "CANDIDATE" ? candidateOptions : companyOptions;

  return (
    <View className="flex-1 gap-5 px-4 py-5 scroll-m-0">
      <View className="gap-3">
        {options.map((option) => {
          const selected = selectedType === option.type;
          const Icon = option.icon;

          return (
            <Pressable
              key={option.type}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => onSelect(option.type)}
              className={`flex-row items-center gap-3 rounded-xl border p-2 ${
                selected
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card"
              }`}
            >
              <View
                className={`h-12 w-12 items-center justify-center rounded-lg ${
                  selected ? "bg-primary/10" : "bg-muted"
                }`}
              >
                <Icon
                  size={23}
                  className={
                    selected ? "text-primary" : "text-muted-foreground"
                  }
                />
              </View>

              <View className="flex-1 gap-1">
                <Text className="font-semibold text-foreground">
                  {option.title}
                </Text>

                <Text className="text-xs leading-5 text-muted-foreground">
                  {option.description}
                </Text>
              </View>

              {selected && (
                <CheckCircle2
                  size={21}
                  className="text-primary"
                />
              )}
            </Pressable>
          );
        })}
      </View>

      {error && (
        <Text className="text-sm text-destructive">{error}</Text>
      )}
    </View>
  );
}