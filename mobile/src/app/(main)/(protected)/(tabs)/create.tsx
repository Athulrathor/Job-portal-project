import { useState } from "react";
import { View, Pressable } from "react-native";
import { router } from "expo-router";
import { useDispatch, useSelector } from "react-redux";
import { X } from "lucide-react-native";

import { Text } from "@/components/ui/text";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

// Api services
import { reelService } from "@/apis/services/reels.service";

// Store types
import type { AppDispatch, RootState } from "@/features/store";

// Store method
import {
  setThumbnailMimeType,
  setThumbnailUri,
  setVideoMimeType,
  setVideoUri,
} from "@/features/storage/storage.slice";

// Create reels type
import type { CreateReelInput } from "@/types/reels.type";
import type { SelectedThumbnail, SelectedVideo } from "@/types/create.types";

// Persistence Storage service
import { uploadReelMedia } from "@/features/storage/storage-thunk";

// Steps
import { PurposeStep } from "@/components/reels/create/components/purpose-step";
import { VideoStep } from "@/components/reels/create/components/video-step";
import { ThumbnailStep } from "@/components/reels/create/components/thumbnail-step";
import { DetailsStep } from "@/components/reels/create/components/details-step";
import { PreviewStep } from "@/components/reels/create/components/prev-step";
import { PublishStep } from "@/components/reels/create/components/publish-step";

// UI Components
import { useCreateReelWizard } from "@/components/reels/create/hooks/useCreateReelWizard";
import { StepProgress } from "@/components/reels/create/components/step-progress";
import { WizardHeader } from "@/components/reels/create/components/wizard-header";
import { WizardNavigation } from "@/components/reels/create/components/wizard-navigation";
import { StepTransition } from "@/components/reels/create/components/step-transition";
import { CreateReelFeedback } from "@/components/reels/create/components/create-reel-feedback";
import { UploadProgress } from "@/components/reels/create/components/upload-progress";

export default function CreateScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const [selectedVideo, setSelectedVideo] = useState<SelectedVideo | null>(
    null,
  );
  const [selectedThumbnail, setSelectedThumbnail] =
    useState<SelectedThumbnail | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [submissionSuccess, setSubmissionSuccess] = useState<string | null>(
    null,
  );

  const [showDiscardDialog, setShowDiscardDialog] = useState(false);

  const role = useSelector((state: RootState) => state.auth.user?.role);

  const {
    videoStatus,
    videoProgress,
    videoError,
    thumbnailStatus,
    thumbnailProgress,
    thumbnailError,
  } = useSelector((state: RootState) => state.storage);

  const wizard = useCreateReelWizard(role === "HR" ? "HR" : "CANDIDATE");

  type UploadProgressStatus = "idle" | "uploading" | "success" | "error";

  function getUploadProgressStatus(status: string): UploadProgressStatus {
    if (status === "COMPLETED") return "success";
    if (status === "FAILED") return "error";

    if (
      [
        "PREPARING",
        "UPLOADING_VIDEO",
        "UPLOADING_THUMBNAIL",
        "CONFIRMING",
        "CANCELLING",
      ].includes(status)
    ) {
      return "uploading";
    }

    return "idle";
  }

  const renderStep = () => {
    switch (wizard.currentStep) {
      case "PURPOSE":
        return (
          <PurposeStep
            role={role === "HR" ? "HR" : "CANDIDATE"}
            selectedType={wizard.form.type}
            onSelect={(type) => wizard.updateForm("type", type)}
            error={wizard.error}
          />
        );
      case "VIDEO":
        return (
          <VideoStep
            selectedVideo={selectedVideo}
            onSelect={(video) => {
              setSelectedVideo(video);

              wizard.updateVideo(video.uri, video.durationSeconds);

              dispatch(setVideoUri(video.uri));
              dispatch(setVideoMimeType(video.mimeType));
            }}
            onRemove={() => {
              setSelectedVideo(null);
              wizard.removeVideo();

              dispatch(setVideoUri(''));
              dispatch(setVideoMimeType(null));
            }}
          />
        );
      case "THUMBNAIL":
        return (
          <ThumbnailStep
            selectedThumbnailUri={selectedThumbnail?.uri ?? null}
            onSelect={(thumbnail) => {
              setSelectedThumbnail(thumbnail);

              wizard.updateForm("thumbnailUri", thumbnail.uri);

              dispatch(setThumbnailUri(thumbnail.uri));
              dispatch(setThumbnailMimeType(thumbnail.mimeType));
            }}
            onRemove={() => {
              setSelectedThumbnail(null);

              wizard.updateForm("thumbnailUri", null);

              dispatch(setThumbnailUri(null));
              dispatch(setThumbnailMimeType(null));
            }}
          />
        );
      case "DETAILS":
        return (
          <DetailsStep
            title={wizard.form.title}
            description={wizard.form.description}
            caption={wizard.form.caption}
            onChange={(field, value) => {
              wizard.updateForm(field, value);
            }}
          />
        );
      case "PREVIEW":
        return (
          <PreviewStep
            type={wizard.form.type}
            videoUri={wizard.form.videoUri}
            thumbnailUri={wizard.form.thumbnailUri}
            title={wizard.form.title}
            description={wizard.form.description}
            caption={wizard.form.caption}
          />
        );
      case "PUBLISH":
        return (
          <PublishStep
            selectedChoice={wizard.form.publishChoice}
            onSelect={(choice) => {
              wizard.updateForm("publishChoice", choice);
            }}
            error={wizard.error}
          />
        );

      default:
        return null;
    }
  };

  const handleNext = async () => {
    if (wizard.currentStep !== "PUBLISH") {
      wizard.next();
      return;
    }

    if (!wizard.form.publishChoice || isSubmitting) return;

    const {
      type,
      videoUri,
      videoDurationSeconds,
      thumbnailUri,
      companyId,
      jobId,
    } = wizard.form;

    if (!type || !videoUri || !videoDurationSeconds) {
      setSubmissionError("Please complete the required reel details.");
      return;
    }

    if (!selectedVideo?.mimeType) {
      setSubmissionError(
        "Unable to identify the video format. Please select it again.",
      );
      return;
    }

    if (role === "HR" && !companyId) {
      setSubmissionError("Please select a company.");
      return;
    }

    if (type === "JOB" && !jobId) {
      setSubmissionError("Please select a job.");
      return;
    }

    setIsSubmitting(true);
    setSubmissionError(null);
    setSubmissionSuccess(null);

    try {
      // 1. Upload video
      const uploadedVideo = await dispatch(
        uploadReelMedia({
          uri: videoUri,
          type: "REEL_VIDEO",
          mimeType: selectedVideo.mimeType,
        }),
      ).unwrap();

      // 2. Upload optional thumbnail
      let uploadedThumbnail = null;

      if (selectedThumbnail) {
        uploadedThumbnail = await dispatch(
          uploadReelMedia({
            uri: selectedThumbnail.uri,
            type: "REEL_THUMBNAIL",
            mimeType: selectedThumbnail.mimeType,
          }),
        ).unwrap();
      }

      // 3. Prepare reel payload
      const payload: CreateReelInput = {
        type,
        title: wizard.form.title.trim() || undefined,
        description: wizard.form.description.trim() || undefined,
        caption: wizard.form.caption.trim() || undefined,
        videoUrl: uploadedVideo.url,
        durationSeconds: videoDurationSeconds,
        ...(uploadedThumbnail ? { thumbnailUrl: uploadedThumbnail.url } : {}),
        ...(role === "HR"
          ? {
              companyId: companyId!,
              ...(type === "JOB" ? { jobId: jobId! } : {}),
            }
          : {}),
      };

      // 4. Create draft
      const createdReel = await reelService.createReel(payload);

      // 5. Publish if requested
      if (wizard.form.publishChoice === "PUBLISH") {
        try {
          await reelService.publishReel(createdReel.id);
          setSubmissionSuccess("Your reel has been published successfully!");
        } catch {
          setSubmissionSuccess(
            "Your reel was saved as a draft, but publishing failed. You can publish it later.",
          );
        }
      } else {
        setSubmissionSuccess("Your reel has been saved as a draft!");
      }
    } catch (error) {
      setSubmissionError(
        typeof error === "string"
          ? error
          : error instanceof Error
            ? error.message
            : "Unable to create your reel. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!role || role === "ADMIN") {
    return (
      <View className="flex-1 items-center justify-center bg-background px-6">
        <Text className="text-center text-base text-muted-foreground">
          Reel creation is not available for this account.
        </Text>
      </View>
    );
  }

  if (submissionSuccess) {
    return (
      <View className="flex-1 bg-background">
        <CreateReelFeedback
          status="success"
          title="Reel created!"
          message={submissionSuccess}
        />

        <Pressable
          onPress={() => router.back()}
          className="mx-4 mb-6 h-button-md items-center justify-center rounded-lg bg-primary"
        >
          <Text className="font-semibold text-primary-foreground">Done</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      {/* Progress */}
      <StepProgress
        currentStepIndex={wizard.currentStepIndex}
        totalSteps={wizard.totalSteps}
      />

      {/* Step Header */}
      <WizardHeader currentStep={wizard.currentStep} />

      {/* Step Content */}
      <View className="flex-1">
        <StepTransition
          key={wizard.currentStep}
          stepKey={wizard.currentStep}
          direction="forward"
        >
          {/* {renderStep()} */}
          {isSubmitting ? (
            <View className="flex-1 justify-center gap-4 px-4">
              <Text className="text-lg font-semibold text-foreground">
                Uploading your reel
              </Text>

              <UploadProgress
                progress={videoProgress}
                status={getUploadProgressStatus(videoStatus)}
              />

              {selectedThumbnail && (
                <UploadProgress
                  progress={thumbnailProgress}
                  status={getUploadProgressStatus(thumbnailStatus)}
                />
              )}

              {(videoError || thumbnailError) && (
                <Text className="text-sm text-destructive">
                  {videoError || thumbnailError}
                </Text>
              )}
            </View>
          ) : submissionError ? (
            <CreateReelFeedback
              status="error"
              title="Unable to create reel"
              message={submissionError}
            />
          ) : (
            renderStep()
          )}
        </StepTransition>
      </View>

      {/* Navigation */}
      <WizardNavigation
        onPrevious={() => {
          if (!isSubmitting) wizard.previous();
        }}
        onNext={handleNext}
        isFirstStep={wizard.isFirstStep}
        nextLabel={
          wizard.currentStep === "PUBLISH"
            ? wizard.form.publishChoice === "PUBLISH"
              ? "Publish Reel"
              : wizard.form.publishChoice === "DRAFT"
                ? "Save Draft"
                : "Finish"
            : "Continue"
        }
      />

      {/* Discard Confirmation */}
      <AlertDialog open={showDiscardDialog} onOpenChange={setShowDiscardDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard Reel?</AlertDialogTitle>

            <AlertDialogDescription>
              Your uploaded media and current progress will be discarded. This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>
              <Text>Keep editing</Text>
            </AlertDialogCancel>

            <AlertDialogAction onPress={() => router.back()}>
              <Text>Discard</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </View>
  );
}
