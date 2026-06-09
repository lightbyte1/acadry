"use client";

import Heading from "@/components/shared/Heading";
import OnboardingStep from "@/components/shared/onboarding/OnboardingStep";
import { useTranslations } from "next-intl";

export default function OnboardingPage() {
  const translations = useTranslations("onboarding");

  return (
    <div className="flex flex-col items-center justify-center space-y-6">
      <Heading
        title={translations("title")}
        description={translations("description")}
        placement="center"
      />
      <OnboardingStep />
    </div>
  );
}
