"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import {
  FieldErrors,
  SubmitErrorHandler,
  SubmitHandler,
  useForm,
} from "react-hook-form";

import AnimatedErrorMessage from "@/components/shared/AnimatedErrorMessage";
import { ActionButton } from "@/components/ui/action-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  FormContextProvider,
  useFormContext,
} from "@/components/shared/auth/FormContext";
import { onboard } from "@/lib/server/auth/onboard";
import {
  OnboardingFormData,
  useOnboardingSchema,
} from "@/schemas/studio/studio-onboarding.schema";
import clsx from "clsx";
import { redirect } from "next/navigation";

function OnboardingForm() {
  const translations = useTranslations("onboarding");
  const form = useFormContext<OnboardingFormData>();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = form;

  const onSubmit: SubmitHandler<OnboardingFormData> = async (data) => {
    console.log("Onboarding data:", data);
    const result = await onboard(data);
    console.log(result);
    if (result.error) {
      setError("root", { message: result.message });
    } else {
      redirect("/dashboard");
    }
  };

  const onError: SubmitErrorHandler<OnboardingFormData> = (
    errors: FieldErrors<OnboardingFormData>
  ) => {
    console.log("Form errors:", errors);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit, onError)}
      className="flex w-full flex-col space-y-6"
    >
      <div
        className={clsx(
          "max-md:bg-background bg-card mx-auto flex w-full max-w-2xl flex-col gap-6 rounded-xl max-md:border-0 md:max-w-full md:p-6"
        )}
      >
        <div className="flex flex-col space-y-2">
          <Label
            htmlFor="organization_name"
            className={clsx({ "text-destructive": !!errors.organization_name })}
          >
            {translations("fields.organization_name.label")}
          </Label>
          <Input
            id="organization_name"
            placeholder={translations("fields.organization_name.placeholder")}
            aria-invalid={!!errors.organization_name}
            {...register("organization_name")}
          />
          {errors.organization_name && (
            <AnimatedErrorMessage>
              {typeof errors.organization_name.message === "string"
                ? errors.organization_name.message
                : translations("fields.organization_name.requiredMessage")}
            </AnimatedErrorMessage>
          )}
        </div>

        <div className="flex flex-col items-center gap-6 md:flex-row md:gap-2">
          <div className="flex w-full flex-col space-y-2">
            <Label
              htmlFor="full_name"
              className={clsx({ "text-destructive": !!errors.full_name })}
            >
              {translations("fields.full_name.label")}
            </Label>
            <Input
              id="full_name"
              placeholder={translations("fields.full_name.placeholder")}
              aria-invalid={!!errors.full_name}
              {...register("full_name")}
            />
            {errors.full_name && (
              <AnimatedErrorMessage>
                {typeof errors.full_name.message === "string"
                  ? errors.full_name.message
                  : translations("fields.full_name.requiredMessage")}
              </AnimatedErrorMessage>
            )}
          </div>
        </div>
      </div>

      <ActionButton
        type="submit"
        action={async () => {
          await form.trigger();
          return { error: false, message: "Onboarding completed successfully" };
        }}
        disabled={!form.formState.isValid}
        isLoading={form.formState.isSubmitting}
      >
        {translations("submitButton")}
      </ActionButton>
    </form>
  );
}

export default function OnboardingStep() {
  const form = useForm<OnboardingFormData>({
    resolver: zodResolver(useOnboardingSchema()),
    defaultValues: {
      full_name: "",
      organization_name: "",
    },
  });

  return (
    <div className="flex w-full flex-col space-y-6">
      <FormContextProvider form={form}>
        <OnboardingForm />
      </FormContextProvider>
    </div>
  );
}
