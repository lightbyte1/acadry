import PageHeader from "@/components/shared/PageHeader";
import { StudioCoursePricingForm } from "@/components/studio/courses/pricing/StudioCoursePricingForm";
import { useTranslations } from "next-intl";

export default function StudioCoursePricingPage() {
  const translations = useTranslations("coursePricing");

  return (
    <div className="container-7xl flex flex-col gap-8">
      <PageHeader
        title={translations("title")}
        description={translations("description")}
        action={<StudioCoursePricingForm />}
        size="sm"
      />
    </div>
  );
}
