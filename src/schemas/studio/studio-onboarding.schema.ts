import { useTranslations } from "next-intl";
import { z } from "zod";

export function useOnboardingSchema() {
  const translations = useTranslations("onboarding");

  return z.object({
    full_name: z
      .string()
      .min(1, translations("fields.full_name.requiredMessage"))
      .min(2, translations("fields.full_name.minMessage")),
    organization_name: z
      .string()
      .min(1, translations("fields.organization_name.requiredMessage"))
      .min(2, translations("fields.organization_name.minMessage")),
  });
}

export type OnboardingFormData = z.infer<
  ReturnType<typeof useOnboardingSchema>
>;
