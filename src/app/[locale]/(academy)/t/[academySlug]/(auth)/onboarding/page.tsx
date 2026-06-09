"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";

import AnimatedErrorMessage from "@/components/shared/AnimatedErrorMessage";
import Heading from "@/components/shared/Heading";
import CenterlizedPage from "@/components/shared/layouts/CenterlizedPage";
import { ActionButton } from "@/components/ui/action-button";
import { Input } from "@/components/ui/input";

import {
  FormContextProvider,
  useFormContext,
} from "@/components/shared/auth/FormContext";
import { academyOnboard } from "@/lib/server/auth/academy-onboard";
import {
  AcademyOnboardingFormData,
  useAcademyOnboardingSchema,
} from "@/schemas/academy/academy-onboarding.schema";
import { redirect, useParams } from "next/navigation";

function AcademyOnboardingForm() {
  const translations = useTranslations("onboarding");
  const { academySlug } = useParams<{ academySlug: string }>();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isValid, isSubmitting },
  } = useFormContext<AcademyOnboardingFormData>();

  const onSubmit = async (data: AcademyOnboardingFormData) => {
    const result = await academyOnboard(data.full_name, academySlug);
    if (result.error) {
      setError("root", { message: result.message });
    } else {
      redirect("/dashboard");
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex w-full flex-col gap-6"
    >
      <div className="mt-4 flex flex-col gap-2">
        <Input
          id="full_name"
          placeholder={translations("fields.full_name.placeholder")}
          aria-invalid={!!errors.full_name}
          className="rounded-full px-4 py-2"
          autoFocus
          {...register("full_name")}
        />
        {errors.full_name && (
          <AnimatedErrorMessage>
            {typeof errors.full_name.message === "string"
              ? errors.full_name.message
              : translations("fields.full_name.requiredMessage")}
          </AnimatedErrorMessage>
        )}
        {errors.root && (
          <AnimatedErrorMessage>{errors.root.message}</AnimatedErrorMessage>
        )}
      </div>

      <ActionButton
        type="submit"
        className="glow ml-auto rounded-full"
        action={async () => {
          return { error: false, message: "" };
        }}
        disabled={isValid !== undefined && !isValid}
        isLoading={isSubmitting}
      >
        {translations("submitButton")}
      </ActionButton>
    </form>
  );
}

export default function AcademyOnboardingPage() {
  const form = useForm<AcademyOnboardingFormData>({
    resolver: zodResolver(useAcademyOnboardingSchema()),
    defaultValues: {
      full_name: "",
    },
  });

  return (
    <CenterlizedPage>
      <Heading
        title={"What's your name?"}
        description={
          "Please enter your full name so we can personalize your experience."
        }
        placement="center"
        size="sm"
        hasLogo
      />
      <FormContextProvider form={form}>
        <AcademyOnboardingForm />
      </FormContextProvider>
    </CenterlizedPage>
  );
}
