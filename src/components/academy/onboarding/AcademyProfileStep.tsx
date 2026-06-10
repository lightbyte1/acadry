"use client";

import AnimatedErrorMessage from "@/components/shared/AnimatedErrorMessage";
import { useFormContext } from "@/components/shared/auth/FormContext";
import AvatarUploader from "@/components/shared/AvatarUploader";
import { StepShell } from "@/components/studio/platforms/creation/StepShell";
import { Input } from "@/components/ui/input";
import { academyOnboard } from "@/lib/server/auth/academy-onboard";
import { AcademyOnboardingFormData } from "@/schemas/academy/academy-onboarding.schema";
import { useTranslations } from "next-intl";
import { redirect, useParams } from "next/navigation";
import { useState } from "react";

async function blobUrlToBase64(blobUrl: string): Promise<string> {
  const response = await fetch(blobUrl);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export function AcademyProfileStep() {
  const t = useTranslations("onboarding");
  const { academySlug } = useParams<{ academySlug: string }>();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useFormContext<AcademyOnboardingFormData>();

  const avatarUrl = watch("avatar_url");

  const onValidSubmit = async (data: AcademyOnboardingFormData) => {
    setIsLoading(true);
    setError(null);

    let avatarBase64: string | undefined;
    if (data.avatar_url && data.avatar_url.startsWith("blob:")) {
      avatarBase64 = await blobUrlToBase64(data.avatar_url);
    }

    const result = await academyOnboard(data.full_name, academySlug, avatarBase64);

    if (result.error) {
      setError(result.message);
      setIsLoading(false);
    } else {
      redirect("/dashboard");
    }
  };

  const handleContinue = () => handleSubmit(onValidSubmit)();

  return (
    <StepShell
      title={t("nameStep.title")}
      description={t("nameStep.description")}
      onContinue={handleContinue}
      continueLabel={t("submitButton")}
      isLoading={isLoading}
      isDisabled={isLoading}
      hideBack
    >
      <div className="flex flex-col items-center gap-6">
        <AvatarUploader
          value={avatarUrl}
          onChange={(url) => setValue("avatar_url", url)}
        />
        <div className="w-full">
          <Input
            placeholder={t("fields.full_name.placeholder")}
            aria-invalid={!!errors.full_name}
            className="rounded-full px-4 py-2"
            autoFocus
            {...register("full_name")}
          />
          {errors.full_name?.message && (
            <AnimatedErrorMessage>
              {errors.full_name.message}
            </AnimatedErrorMessage>
          )}
        </div>
        {error && <AnimatedErrorMessage>{error}</AnimatedErrorMessage>}
      </div>
    </StepShell>
  );
}
