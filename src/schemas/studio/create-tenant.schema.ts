import { useTranslations } from "next-intl";
import { z } from "zod";

export const SUBJECT_VALUES = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Arabic Language",
  "English Language",
  "History",
  "Geography",
  "Computer Science",
  "Other",
] as const;

export type SubjectValue = (typeof SUBJECT_VALUES)[number];

export const SUBJECT_TRANSLATION_KEYS: Record<SubjectValue, string> = {
  Mathematics: "mathematics",
  Physics: "physics",
  Chemistry: "chemistry",
  Biology: "biology",
  "Arabic Language": "arabicLanguage",
  "English Language": "englishLanguage",
  History: "history",
  Geography: "geography",
  "Computer Science": "computerScience",
  Other: "other",
};

export function useCreateTenantSchema() {
  const t = useTranslations("platformCreation.validation");

  return z.object({
    name: z.string().min(3, t("nameMin")),
    slug: z
      .string()
      .min(3, t("slugMin"))
      .max(63, t("slugMax"))
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, t("slugPattern")),
    subject: z
      .string()
      .min(1, t("subjectRequired"))
      .refine(
        (v: string): v is SubjectValue =>
          (SUBJECT_VALUES as readonly string[]).includes(v),
        { message: t("subjectRequired") }
      ),
  });
}

export type CreateTenantFormData = z.infer<
  ReturnType<typeof useCreateTenantSchema>
>;
