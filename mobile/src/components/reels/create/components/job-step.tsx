import { Pressable, View } from "react-native";
import {
  BriefcaseBusiness,
  CheckCircle2,
  MapPin,
  RefreshCw,
} from "lucide-react-native";

import { Text } from "@/components/ui/text";
import type { CompanyPublishedJob } from "@/types/jobs.types";

interface JobStepProps {
  jobs: CompanyPublishedJob[];
  selectedJobId: string | null;
  onSelect: (jobId: string) => void;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

const formatSalary = (
  min: number | null,
  max: number | null,
  currency: string,
) => {
  if (min === null && max === null) return "Salary not specified";

  const format = (value: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(value);

  if (min !== null && max !== null) {
    return `${format(min)} - ${format(max)}`;
  }

  return min !== null ? `From ${format(min)}` : `Up to ${format(max!)}`;
};

export function JobStep({
  jobs,
  selectedJobId,
  onSelect,
  isLoading,
  error,
  onRetry,
}: JobStepProps) {
  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <Text className="text-sm text-muted-foreground">
          Loading published jobs...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 items-center justify-center gap-3 px-6">
        <Text className="text-center text-sm text-destructive">{error}</Text>

        <Pressable
          onPress={onRetry}
          className="flex-row items-center gap-2 rounded-lg bg-primary px-4 py-3"
        >
          <RefreshCw size={16} className="text-primary-foreground" />
          <Text className="font-medium text-primary-foreground">
            Try again
          </Text>
        </Pressable>
      </View>
    );
  }

  if (jobs.length === 0) {
    return (
      <View className="flex-1 items-center justify-center gap-3 px-6">
        <BriefcaseBusiness size={36} className="text-muted-foreground" />

        <Text className="text-center text-lg font-semibold text-foreground">
          No published jobs
        </Text>

        <Text className="text-center text-sm text-muted-foreground">
          This company has no published jobs available for a job reel.
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 gap-4 px-4 py-5">
      <View className="gap-3">
        {jobs.map((job) => {
          const isSelected = selectedJobId === job.id;

          return (
            <Pressable
              key={job.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected }}
              onPress={() => onSelect(job.id)}
              className={`gap-3 rounded-xl border p-4 ${
                isSelected
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card"
              }`}
            >
              <View className="flex-row items-start gap-3">
                <View className="flex-1 gap-1">
                  <Text className="font-semibold text-foreground">
                    {job.title}
                  </Text>

                  <Text className="text-sm text-muted-foreground">
                    {job.employmentType.replaceAll("_", " ")} ·{" "}
                    {job.workplaceType.replaceAll("_", " ")}
                  </Text>
                </View>

                {isSelected && (
                  <CheckCircle2 size={21} className="text-primary" />
                )}
              </View>

              <View className="flex-row items-center gap-2">
                <MapPin size={15} className="text-muted-foreground" />
                <Text className="text-sm text-muted-foreground">
                  {job.location || "Location not specified"}
                </Text>
              </View>

              <Text className="text-sm font-medium text-foreground">
                {formatSalary(job.minSalary, job.maxSalary, job.currency)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}