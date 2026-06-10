import { useTranslations } from "next-intl";
import { z } from "zod";

export function useAcademyOnboardingSchema() {
  const translations = useTranslations("onboarding");

  return z.object({
    full_name: z
      .string()
      .min(1, translations("fields.full_name.requiredMessage"))
      .min(2, translations("fields.full_name.minMessage")),
    avatar_url: z.string().optional(),
  });
}

export type AcademyOnboardingFormData = z.infer<
  ReturnType<typeof useAcademyOnboardingSchema>
>;
