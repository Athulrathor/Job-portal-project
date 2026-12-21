import { useState } from "react";
import { Pressable, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import {
  Video,
  Upload,
  X,
  RefreshCw,
  CheckCircle2,
} from "lucide-react-native";

import { Text } from "@/components/ui/text";
import { SelectedVideo } from "@/types/create.types";

const MAX_VIDEO_DURATION = 180;
const MAX_VIDEO_SIZE = 100 * 1024 * 1024;

interface VideoStepProps {
  selectedVideo: SelectedVideo | null;
  onSelect: (video: SelectedVideo) => void;
  onRemove: () => void;
}

export function VideoStep({
  selectedVideo,
  onSelect,
  onRemove,
}: VideoStepProps) {
  const [isPicking, setIsPicking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectVideo = async () => {
    try {
      setIsPicking(true);
      setError(null);

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["videos"],
        allowsEditing: false,
        quality: 1,
        videoMaxDuration: MAX_VIDEO_DURATION,
      });

      if (result.canceled) return;

      const asset = result.assets[0];

      if (!asset) {
        setError("Unable to select this video. Please try again.");
        return;
      }

      const durationSeconds = Math.ceil((asset.duration ?? 0) / 1000);

      if (!durationSeconds) {
        setError("Unable to determine video duration.");
        return;
      }

      if (durationSeconds > MAX_VIDEO_DURATION) {
        setError("Video duration cannot exceed 3 minutes.");
        return;
      }

      if (
        asset.fileSize !== null &&
        asset.fileSize !== undefined &&
        asset.fileSize > MAX_VIDEO_SIZE
      ) {
        setError("Video size cannot exceed 100 MB.");
        return;
      }

      onSelect({
        uri: asset.uri,
        durationSeconds,
        fileSize: asset.fileSize ?? null,
        mimeType: asset.mimeType ?? null,
        fileName: asset.fileName ?? null,
      });
    } catch {
      setError("Something went wrong while selecting the video.");
    } finally {
      setIsPicking(false);
    }
  };

  return (
    <View className="flex-1 gap-5 px-4 py-5">
      {/* <View className="gap-1">
        <Text className="text-lg font-semibold text-foreground">
          Choose your video
        </Text>
        <Text className="text-sm text-muted-foreground">
          Select a video to share with your audience.
        </Text>
      </View> */}

      {selectedVideo ? (
        <View className="gap-4 rounded-xl border border-primary bg-primary/5 p-4">
          <View className="flex-row items-center gap-3">
            <View className="h-12 w-12 items-center justify-center rounded-lg bg-muted">
              <Video size={24} className="text-primary" />
            </View>

            <View className="flex-1 gap-1">
              <Text className="font-semibold text-foreground">
                Video selected
              </Text>
              <Text className="text-sm text-muted-foreground">
                {selectedVideo.durationSeconds}s ·{" "}
                {selectedVideo.fileSize
                  ? `${(selectedVideo.fileSize / (1024 * 1024)).toFixed(1)} MB`
                  : "Size unavailable"}
              </Text>
            </View>

            <CheckCircle2 size={22} className="text-primary" />
          </View>

          <View className="flex-row gap-3">
            <Pressable
              onPress={selectVideo}
              disabled={isPicking}
              className="flex-1 flex-row items-center justify-center gap-2 rounded-lg border border-border py-3"
            >
              <RefreshCw size={16} className="text-foreground" />
              <Text className="font-medium text-foreground">Replace</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                onRemove();
                setError(null);
              }}
              className="flex-1 flex-row items-center justify-center gap-2 rounded-lg border border-border py-3"
            >
              <X size={16} className="text-destructive" />
              <Text className="font-medium text-destructive">Remove</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable
          onPress={selectVideo}
          disabled={isPicking}
          className="min-h-52 items-center justify-center gap-4 rounded-xl border border-dashed border-border bg-card px-5"
        >
          <View className="h-14 w-14 items-center justify-center rounded-full bg-muted">
            <Upload size={26} className="text-primary" />
          </View>

          <View className="items-center gap-1">
            <Text className="font-semibold text-foreground">
              {isPicking ? "Opening gallery..." : "Choose from gallery"}
            </Text>
            <Text className="text-center text-sm text-muted-foreground">
              MP4 or WebM · Maximum 100 MB · Maximum 3 minutes
            </Text>
          </View>
        </Pressable>
      )}

      {error && (
        <Text className="text-sm text-destructive">{error}</Text>
      )}
    </View>
  );
}