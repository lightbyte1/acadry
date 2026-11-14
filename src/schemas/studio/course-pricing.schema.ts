import { useTranslations } from "next-intl";
import { z } from "zod";

export const COURSE_CURRENCIES = [
  "USD",
  "EUR",
  "GBP",
  "EGP",
  "SAR",
  "AED",
  "KWD",
  "QAR",
  "JOD",
  "MAD",
  "DZD",
  "TND",
] as const;

export type CourseCurrency = (typeof COURSE_CURRENCIES)[number];

export function useCoursePricingSchema() {
  const t = useTranslations("coursePricing.validation");

  return z.object({
    price: z.string().refine(
      (value) => {
        const trimmed = value.trim();
        if (trimmed === "") return false;
        const parsed = Number(trimmed);
        return !Number.isNaN(parsed) && parsed >= 0;
      },
      { message: t("invalid") }
    ),
    currency: z.enum(COURSE_CURRENCIES, { message: t("currency") }),
  });
}

export type CoursePricingFormData = z.infer<
  ReturnType<typeof useCoursePricingSchema>
>;
