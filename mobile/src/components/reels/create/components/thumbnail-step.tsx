import { useState } from "react";
import { Image, Pressable, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import {
  ImagePlus,
  RefreshCw,
  X,
  CheckCircle2,
} from "lucide-react-native";

import { Text } from "@/components/ui/text";
import type { SelectedThumbnail } from "@/types/create.types";

const MAX_THUMBNAIL_SIZE = 5 * 1024 * 1024;

interface ThumbnailStepProps {
  selectedThumbnailUri: string | null;
  onSelect: (thumbnail: SelectedThumbnail) => void;
  onRemove: () => void;
}

export function ThumbnailStep({
  selectedThumbnailUri,
  onSelect,
  onRemove,
}: ThumbnailStepProps) {
  const [isPicking, setIsPicking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectThumbnail = async () => {
    try {
      setIsPicking(true);
      setError(null);

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [9, 16],
        quality: 0.85,
      });

      if (result.canceled) return;

      const asset = result.assets[0];

      if (!asset) {
        setError("Unable to select the thumbnail.");
        return;
      }

      if (
        asset.fileSize != null &&
        asset.fileSize > MAX_THUMBNAIL_SIZE
      ) {
        setError("Thumbnail size cannot exceed 5 MB.");
        return;
      }

      const extension = asset.uri
        .split("?")[0]
        .split(".")
        .pop()
        ?.toLowerCase();

      const mimeType =
        asset.mimeType ??
        (extension === "jpg" || extension === "jpeg"
          ? "image/jpeg"
          : extension === "png"
            ? "image/png"
            : extension === "webp"
              ? "image/webp"
              : extension === "heic"
                ? "image/heic"
                : null);

      if (!mimeType) {
        setError("Unsupported image format. Please select JPG, PNG or WebP.");
        return;
      }

      onSelect({
        uri: asset.uri,
        mimeType,
        fileSize: asset.fileSize ?? null,
        fileName: asset.fileName ?? null,
      });
    } catch {
      setError("Something went wrong while selecting the thumbnail.");
    } finally {
      setIsPicking(false);
    }
  };

  return (
    <View className="flex-1 gap-5 px-4 py-5">
      {selectedThumbnailUri ? (
        <View className="gap-4 rounded-xl border border-primary bg-primary/5 p-4">
          <View className="items-center">
            <Image
              source={{ uri: selectedThumbnailUri }}
              className="aspect-[9/16] w-40 rounded-xl"
              resizeMode="cover"
            />
          </View>

          <View className="flex-row items-center justify-center gap-2">
            <CheckCircle2 size={18} className="text-primary" />
            <Text className="font-medium text-foreground">
              Thumbnail selected
            </Text>
          </View>

          <View className="flex-row gap-3">
            <Pressable
              onPress={selectThumbnail}
              disabled={isPicking}
              className="flex-1 flex-row items-center justify-center gap-2 rounded-lg border border-border py-3"
            >
              <RefreshCw size={16} className="text-foreground" />
              <Text className="font-medium text-foreground">
                Replace
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                onRemove();
                setError(null);
              }}
              className="flex-1 flex-row items-center justify-center gap-2 rounded-lg border border-border py-3"
            >
              <X size={16} className="text-destructive" />
              <Text className="font-medium text-destructive">
                Remove
              </Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable
          onPress={selectThumbnail}
          disabled={isPicking}
          className="min-h-52 items-center justify-center gap-4 rounded-xl border border-dashed border-border bg-card px-5"
        >
          <View className="h-14 w-14 items-center justify-center rounded-full bg-muted">
            <ImagePlus size={26} className="text-primary" />
          </View>

          <View className="items-center gap-1">
            <Text className="font-semibold text-foreground">
              {isPicking ? "Opening gallery..." : "Choose thumbnail"}
            </Text>

            <Text className="text-center text-sm text-muted-foreground">
              Select an image · Maximum 5 MB
            </Text>
          </View>
        </Pressable>
      )}

      <View className="rounded-lg bg-muted p-3">
        <Text className="text-sm text-muted-foreground">
          This step is optional. If you skip it, we'll use a generated video
          thumbnail where available.
        </Text>
      </View>

      {error && (
        <Text className="text-sm text-destructive">{error}</Text>
      )}
    </View>
  );
}