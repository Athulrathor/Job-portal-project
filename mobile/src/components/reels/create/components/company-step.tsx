import { Image, Pressable, View } from "react-native";
import { CheckCircle2, Building2, RefreshCw } from "lucide-react-native";

import { Text } from "@/components/ui/text";
import type { Company } from "@/types/company.types";

interface CompanyStepProps {
  companies: Company[];
  selectedCompanyId: string | null;
  onSelect: (companyId: string) => void;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function CompanyStep({
  companies,
  selectedCompanyId,
  onSelect,
  isLoading,
  error,
  onRetry,
}: CompanyStepProps) {
  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center gap-3">
        <Text className="text-sm text-muted-foreground">
          Loading your companies...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 items-center justify-center gap-3 px-6">
        <Text className="text-center font-medium text-destructive">
          {error}
        </Text>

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

  if (companies.length === 0) {
    return (
      <View className="flex-1 items-center justify-center gap-3 px-6">
        <Building2 size={36} className="text-muted-foreground" />
        <Text className="text-center text-lg font-semibold text-foreground">
          No companies found
        </Text>
        <Text className="text-center text-sm text-muted-foreground">
          You need to create a company or join one before creating a company
          reel.
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 gap-4 px-4 py-5">
      <View className="gap-3">
        {companies.map((company) => {
          const isSelected = selectedCompanyId === company.id;

          return (
            <Pressable
              key={company.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected }}
              onPress={() => onSelect(company.id)}
              className={`flex-row items-center gap-3 rounded-xl border p-4 ${
                isSelected
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card"
              }`}
            >
              {company.logoUrl ? (
                <Image
                  source={{ uri: company.logoUrl }}
                  className="h-12 w-12 rounded-lg"
                  resizeMode="cover"
                />
              ) : (
                <View className="h-12 w-12 items-center justify-center rounded-lg bg-muted">
                  <Building2 size={22} className="text-muted-foreground" />
                </View>
              )}

              <View className="flex-1">
                <Text className="font-semibold text-foreground">
                  {company.name}
                </Text>
              </View>

              {isSelected && (
                <CheckCircle2 size={21} className="text-primary" />
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}