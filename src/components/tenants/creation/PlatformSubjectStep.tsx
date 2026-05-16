"use client";

import { useFormContext } from "@/components/auth/FormContext";
import AnimatedErrorMessage from "@/components/shared/AnimatedErrorMessage";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import useMultistep from "@/hooks/shared/useMultistep";
import { createTenant } from "@/lib/server/tenants/create-tenant";
import {
  CreateTenantFormData,
  SUBJECT_TRANSLATION_KEYS,
  SUBJECT_VALUES,
} from "@/schemas/tenants/create-tenant.schema";
import type { Database } from "@/types/supabase.types";
import { useTranslations } from "next-intl";
import { Controller } from "react-hook-form";
import { StepShell } from "./StepShell";

type TenantRow = Database["public"]["Tables"]["tenants"]["Row"];

export function PlatformSubjectStep({
  orgId,
  onSuccess,
}: {
  orgId: string;
  onSuccess: (tenant: TenantRow) => void;
}) {
  const t = useTranslations("platformCreation");
  const tCategories = useTranslations("platformCreation.categoryStep");
  const multistep = useMultistep({ validateOnChange: false });
  const form = useFormContext<CreateTenantFormData>();
  const {
    control,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = form;

  const handleContinue = async () => {
    await handleSubmit(async (data) => {
      const result = await createTenant(orgId, data);
      if (result.error) {
        setError("root", { message: result.message });
        return;
      }
      onSuccess(result.data);
      await multistep.nextStep();
    })();
  };

  return (
    <StepShell
      title={t("categoryStep.title")}
      description={t("categoryStep.description")}
      onBack={() => multistep.previousStep()}
      backLabel={t("back")}
      onContinue={handleContinue}
      continueLabel={t("create")}
      isDisabled={!watch("subject")}
      isLoading={isSubmitting}
    >
      <Controller
        name="subject"
        control={control}
        render={({ field }) => (
          <Select
            value={field.value || undefined}
            onValueChange={field.onChange}
          >
            <SelectTrigger
              aria-invalid={!!errors.subject}
              className="w-full rounded-full"
            >
              <SelectValue placeholder={t("fields.subject.placeholder")} />
            </SelectTrigger>
            <SelectContent>
              {SUBJECT_VALUES.map((value) => (
                <SelectItem key={value} value={value}>
                  {t(`subjects.${SUBJECT_TRANSLATION_KEYS[value]}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
      {errors.subject?.message && (
        <AnimatedErrorMessage>{errors.subject.message}</AnimatedErrorMessage>
      )}
      {errors.root?.message && (
        <AnimatedErrorMessage>{errors.root.message}</AnimatedErrorMessage>
      )}
    </StepShell>
  );
}
