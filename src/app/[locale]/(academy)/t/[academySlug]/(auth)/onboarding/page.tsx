"use client";

import { AcademyProfileStep } from "@/components/academy/onboarding/AcademyProfileStep";
import { FormContextProvider } from "@/components/shared/auth/FormContext";
import CenterlizedPage from "@/components/shared/layouts/CenterlizedPage";
import {
  AcademyOnboardingFormData,
  useAcademyOnboardingSchema,
} from "@/schemas/academy/academy-onboarding.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

export default function AcademyOnboardingPage() {
  const form = useForm<AcademyOnboardingFormData>({
    resolver: zodResolver(useAcademyOnboardingSchema()),
    defaultValues: {
      full_name: "",
      avatar_url: "",
    },
  });

  return (
    <CenterlizedPage>
      <FormContextProvider form={form}>
        <AcademyProfileStep />
      </FormContextProvider>
    </CenterlizedPage>
  );
}
