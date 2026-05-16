"use client";

import { useFormContext } from "@/components/auth/FormContext";
import AnimatedErrorMessage from "@/components/shared/AnimatedErrorMessage";
import { Input } from "@/components/ui/input";
import useMultistep from "@/hooks/shared/useMultistep";
import { CreateTenantFormData } from "@/schemas/tenants/create-tenant.schema";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { StepShell } from "./StepShell";

export function PlatformNameStep() {
  const t = useTranslations("platformCreation");
  const router = useRouter();
  const multistep = useMultistep({ validateOnChange: false });
  const [isLoading, setIsLoading] = useState(false);
  const {
    register,
    trigger,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<CreateTenantFormData>();

  const handleContinue = async () => {
    setIsLoading(true);
    const valid = await trigger("name");
    if (valid) await multistep.nextStep();
  };

  return (
    <StepShell
      title={t("nameStep.title")}
      description={t("nameStep.description")}
      onBack={() => router.back()}
      backLabel={t("cancel")}
      onContinue={handleContinue}
      continueLabel={t("continue")}
      isLoading={isLoading}
      isDisabled={!!errors.name}
    >
      <Input
        placeholder={t("fields.name.placeholder")}
        aria-invalid={!!errors.name}
        className="rounded-full px-4 py-2"
        autoFocus
        {...register("name", {
          onChange: (e) => {
            // auto-generate slug if not manually edited
            const slugified = e.target.value
              .toLowerCase()
              .trim()
              .replace(/[^a-z0-9\s-]/g, "")
              .replace(/\s+/g, "-")
              .replace(/-+/g, "-");
            setValue("slug", slugified, {
              shouldValidate: true,
              shouldDirty: true,
            });
          },
        })}
      />
      {errors.name?.message && (
        <AnimatedErrorMessage>{errors.name.message}</AnimatedErrorMessage>
      )}
    </StepShell>
  );
}
