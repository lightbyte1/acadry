"use client";

import { useFormContext } from "@/components/shared/auth/FormContext";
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
} from "@/schemas/studio/create-tenant.schema";
import type { Database } from "@/types/supabase.types";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { Controller } from "react-hook-form";
import { toast } from "sonner";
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
  const form = useFormContext<CreateTenantFormData>();
  const { nextStep, previousStep } = useMultistep();
  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = form;

  useEffect(() => {
    if (errors.root?.message) {
      toast.error(errors.root.message);
    }
  }, [errors.root?.message]);

  const handleContinue = async () => {
    await handleSubmit(async (data) => {
      const result = await createTenant(orgId, data);
      if (result.error) {
        toast.error(result.message);
        return;
      }
      onSuccess(result.data);
      await nextStep();
    })();
  };

  return (
    <StepShell
      title={t("categoryStep.title")}
      description={t("categoryStep.description")}
      onBack={() => previousStep()}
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
    </StepShell>
  );
}
