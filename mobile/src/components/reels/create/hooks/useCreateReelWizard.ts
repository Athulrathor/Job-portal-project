import { useMemo, useState } from "react";

import {
  INITIAL_CREATE_REEL_FORM,
  type CreateReelForm,
  type CreateReelStep,
  type CreatorRole,
} from "@/types/create.types";

export const useCreateReelWizard = (role: CreatorRole) => {
  const [currentStep, setCurrentStep] = useState<CreateReelStep>("PURPOSE");

  const [form, setForm] = useState<CreateReelForm>(INITIAL_CREATE_REEL_FORM);

  const [error, setError] = useState<string | null>(null);

  // Dynamically build steps according to creator role and reel type.
  const steps = useMemo<CreateReelStep[]>(() => {
    const commonSteps: CreateReelStep[] = ["PURPOSE"];

    if (role === "HR") {
      commonSteps.push("COMPANY");

      if (form.type === "JOB") {
        commonSteps.push("JOB");
      }
    }

    commonSteps.push("VIDEO", "THUMBNAIL", "DETAILS", "PREVIEW", "PUBLISH");

    return commonSteps;
  }, [role, form.type]);

  const currentStepIndex = steps.indexOf(currentStep);

  const updateForm = <K extends keyof CreateReelForm>(
    field: K,
    value: CreateReelForm[K],
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError(null);
  };

  const updateVideo = (uri: string, durationSeconds: number) => {
    setForm((prev) => ({
      ...prev,
      videoUri: uri,
      videoDurationSeconds: durationSeconds,
    }));
    setError(null);
  };

  const removeVideo = () => {
    setForm((prev) => ({
      ...prev,
      videoUri: null,
      videoDurationSeconds: null,
    }));
    setError(null);
  };

  const validateStep = (): boolean => {
    switch (currentStep) {
      case "PURPOSE":
        if (!form.type) {
          setError("Please select a reel purpose.");
          return false;
        }
        break;

      case "COMPANY":
        if (!form.companyId) {
          setError("Please select a company.");
          return false;
        }
        break;

      case "JOB":
        if (!form.jobId) {
          setError("Please select a job.");
          return false;
        }
        break;

      case "VIDEO":
        if (!form.videoUri) {
          setError("Please select a video.");
          return false;
        }
        break;
      case "PUBLISH":
        if (!form.publishChoice) {
          setError("Please choose whether to publish or save as draft.");
          return false;
        }
        break;
    }

    setError(null);
    return true;
  };

  const next = () => {
    if (!validateStep()) return;

    const nextStep = steps[currentStepIndex + 1];

    if (nextStep) {
      setCurrentStep(nextStep);
    }
  };

  const previous = () => {
    if (currentStepIndex <= 0) return;

    setError(null);
    setCurrentStep(steps[currentStepIndex - 1]);
  };

  const goToStep = (step: CreateReelStep) => {
    const targetIndex = steps.indexOf(step);

    // Only allow navigation to already visited steps.
    if (targetIndex >= 0 && targetIndex < currentStepIndex) {
      setError(null);
      setCurrentStep(step);
    }
  };

  const reset = () => {
    setCurrentStep("PURPOSE");
    setForm(INITIAL_CREATE_REEL_FORM);
    setError(null);
  };

  return {
    currentStep,
    currentStepIndex,
    totalSteps: steps.length,
    steps,
    form,
    error,
    updateForm,
    updateVideo,
    removeVideo,
    next,
    previous,
    goToStep,
    reset,
    isFirstStep: currentStepIndex === 0,
    isLastStep: currentStep === "PUBLISH",
  };
};
