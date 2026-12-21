import { Image, ScrollView, View } from "react-native";
import { useVideoPlayer, VideoView } from "expo-video";
import { Building2, BriefcaseBusiness, Video } from "lucide-react-native";

import { Text } from "@/components/ui/text";
import type { ReelType } from "@/types/reels.type";

interface PreviewStepProps {
  type: ReelType | null;
  videoUri: string | null;
  thumbnailUri: string | null;
  title: string;
  description: string;
  caption: string;
  companyName?: string | null;
  jobTitle?: string | null;
}

const REEL_LABELS: Record<ReelType, string> = {
  SKILL: "Skill Showcase",
  INTRODUCTION: "Introduction",
  PROJECT: "Project Showcase",
  CAREER_JOURNEY: "Career Journey",
  JOB: "Job Promotion",
  COMPANY: "Company Introduction",
  CULTURE: "Company Culture",
  ACHIEVEMENT: "Company Achievement",
};

export function PreviewStep({
  type,
  videoUri,
  thumbnailUri,
  title,
  description,
  caption,
  companyName,
  jobTitle,
}: PreviewStepProps) {
  const player = useVideoPlayer(videoUri, (player) => {
    player.loop = true;
  });

  return (
    <ScrollView
      className="flex-1"
      contentContainerClassName="gap-5 px-4 py-5"
      showsVerticalScrollIndicator={false}
    >
      {/* Video preview */}
      <View className="overflow-hidden rounded-xl bg-muted">
        {videoUri ? (
          <VideoView
            player={player}
            nativeControls
            contentFit="contain"
            style={{ width: "100%", aspectRatio: 9 / 16 }}
          />
        ) : (
          <View className="aspect-[9/16] items-center justify-center">
            <Video size={36} className="text-muted-foreground" />
            <Text className="mt-2 text-sm text-muted-foreground">
              No video selected
            </Text>
          </View>
        )}
      </View>

      {/* Thumbnail */}
      {thumbnailUri && (
        <View className="gap-2">
          <Text className="font-semibold text-foreground">
            Custom thumbnail
          </Text>
          <Image
            source={{ uri: thumbnailUri }}
            className="aspect-[9/16] w-28 rounded-lg"
            resizeMode="cover"
          />
        </View>
      )}

      {/* Reel information */}
      <View className="gap-3 rounded-xl border border-border bg-card p-4">
        <View className="gap-1">
          <Text className="text-xs font-medium text-muted-foreground">
            REEL TYPE
          </Text>
          <Text className="font-semibold text-foreground">
            {type ? REEL_LABELS[type] : "Not selected"}
          </Text>
        </View>

        {companyName && (
          <View className="flex-row items-center gap-2">
            <Building2 size={17} className="text-muted-foreground" />
            <Text className="text-sm text-foreground">{companyName}</Text>
          </View>
        )}

        {jobTitle && (
          <View className="flex-row items-center gap-2">
            <BriefcaseBusiness size={17} className="text-muted-foreground" />
            <Text className="text-sm text-foreground">{jobTitle}</Text>
          </View>
        )}

        {title ? (
          <View className="gap-1">
            <Text className="text-xs font-medium text-muted-foreground">
              TITLE
            </Text>
            <Text className="font-semibold text-foreground">{title}</Text>
          </View>
        ) : null}

        {description ? (
          <View className="gap-1">
            <Text className="text-xs font-medium text-muted-foreground">
              DESCRIPTION
            </Text>
            <Text className="text-sm text-foreground">{description}</Text>
          </View>
        ) : null}

        {caption ? (
          <View className="gap-1">
            <Text className="text-xs font-medium text-muted-foreground">
              CAPTION
            </Text>
            <Text className="text-sm text-foreground">{caption}</Text>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}