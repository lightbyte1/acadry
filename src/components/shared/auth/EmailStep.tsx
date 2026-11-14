"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { SubmitHandler, useForm } from "react-hook-form";

import AnimatedErrorMessage from "@/components/shared/AnimatedErrorMessage";
import Heading from "@/components/shared/Heading";
import { ActionButton } from "@/components/ui/action-button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

import {
  FormContextProvider,
  useFormContext,
} from "@/components/shared/auth/FormContext";
import OauthProviders from "@/components/shared/auth/oauth-providers";
import { useSignInFlowContext } from "@/contexts/auth/SignInFlowContext";
import useMultistep from "@/hooks/shared/useMultistep";
import { signIn } from "@/lib/server/auth/signIn";
import {
  SignInFormData,
  useSignInSchema,
} from "@/schemas/shared/auth/sign-in.schema";

function EmailForm() {
  const translations = useTranslations("auth");
  const form = useFormContext<SignInFormData>();
  const { setTargetEmail } = useSignInFlowContext();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;
  const { nextStep } = useMultistep();

  const onSubmit: SubmitHandler<SignInFormData> = async (data) => {
    const { error } = await signIn(data.email, "saas");
    if (error) {
      toast.error("Failed to send verification code. Please try again later.");
      console.log(error);
      return;
    }
    setTargetEmail(data.email);
    await nextStep();
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex w-full flex-col space-y-4"
    >
      <OauthProviders />
      <div className="flex w-full items-center gap-4">
        <Separator className="w-full flex-1" />
        <p className="muted m-0">Or</p>
        <Separator className="w-full flex-1" />
      </div>
      <div className="flex flex-col">
        <Input
          placeholder={translations("fields.email.placeholder")}
          aria-invalid={!!errors.email}
          disabled={form.formState.isSubmitting}
          {...register("email")}
        />
        {errors.email && (
          <AnimatedErrorMessage>
            {typeof errors.email.message === "string"
              ? errors.email.message
              : translations("fields.email.requiredMessage")}
          </AnimatedErrorMessage>
        )}
      </div>
      <ActionButton
        className="glow w-full"
        type="submit"
        action={async () => {
          await form.trigger();
          return { error: false, message: "Email sent successfully" };
        }}
        isLoading={form.formState.isSubmitting}
      >
        {translations("oauthButtons.signIn")}
      </ActionButton>
      <p className="text-muted-foreground text-center text-xs">
        By signing in, you agree to our{" "}
        <a href="/terms" className="underline underline-offset-2 hover:text-foreground">
          Terms of Service
        </a>{" "}
        and{" "}
        <a href="/privacy" className="underline underline-offset-2 hover:text-foreground">
          Privacy Policy
        </a>
        .
      </p>
    </form>
  );
}

export default function EmailStep() {
  const translations = useTranslations("auth");
  const form = useForm<SignInFormData>({
    resolver: zodResolver(useSignInSchema()),
    defaultValues: {
      email: "",
    },
  });

  return (
    <div className="flex min-w-full flex-col space-y-6">
      <Heading
        title={translations("title")}
        description={translations("description")}
        placement="center"
        size="lg"
      />
      <FormContextProvider form={form}>
        <EmailForm />
      </FormContextProvider>
    </div>
  );
}
