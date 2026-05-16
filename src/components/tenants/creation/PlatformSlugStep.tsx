"use client";

import { useFormContext } from "@/components/auth/FormContext";
import AnimatedErrorMessage from "@/components/shared/AnimatedErrorMessage";
import { Input } from "@/components/ui/input";
import useMultistep from "@/hooks/shared/useMultistep";
import { checkSlugAvailability } from "@/lib/server/tenants/create-tenant";
import { CreateTenantFormData } from "@/schemas/tenants/create-tenant.schema";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { StepShell } from "./StepShell";

type SlugStatus = "idle" | "checking" | "available" | "taken";

export function PlatformSlugStep() {
  const t = useTranslations("platformCreation");
  const multistep = useMultistep({ validateOnChange: false });
  const {
    register,
    watch,
    trigger,
    setError,
    clearErrors,
    formState: { errors },
  } = useFormContext<CreateTenantFormData>();
  const [isLoading, setIsLoading] = useState(false);

  const slug = watch("slug") ?? "";
  const slugManuallyEdited = useRef(false);
  const [status, setStatus] = useState<SlugStatus>("idle");

  const checkSlug = useCallback(
    async (value: string) => {
      const trimmed = value.trim();
      if (trimmed.length < 3 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(trimmed)) {
        setStatus("idle");
        return;
      }
      setStatus("checking");
      const { available } = await checkSlugAvailability(trimmed);
      if (!available) {
        setStatus("taken");
        setError("slug", { type: "manual", message: t("slugCheck.taken") });
      } else {
        setStatus("available");
        clearErrors("slug");
      }
    },
    [clearErrors, setError, t]
  );

  useEffect(() => {
    const trimmed = slug.trim();
    if (trimmed.length < 3 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(trimmed)) {
      setStatus("idle");
      return;
    }
    const id = window.setTimeout(() => void checkSlug(trimmed), 500);
    return () => window.clearTimeout(id);
  }, [slug, checkSlug]);

  const handleContinue = async () => {
    setIsLoading(true);
    const valid = await trigger("slug");
    if (!valid || status === "taken") return;
    if (status !== "available") {
      const { available } = await checkSlugAvailability(slug.trim());
      if (!available) {
        setStatus("taken");
        setError("slug", { type: "manual", message: t("slugCheck.taken") });
        return;
      }
    }
    await multistep.nextStep();
  };

  // Single message below input
  const slugMessage = () => {
    if (errors.slug?.message) return null; // AnimatedErrorMessage handles it
    if (!slug || slug.length < 3) return null;
    if (status === "checking")
      return (
        <p className="text-muted-foreground text-xs">
          {t("slugCheck.checking")}
        </p>
      );
    if (status === "available")
      return (
        <p className="text-xs text-[#4ade80]">{`${slug}.acadry.com — ${t("slugCheck.available")}`}</p>
      );
    return <p className="text-xs text-[#444444]">{`${slug}.acadry.com`}</p>;
  };

  return (
    <StepShell
      title={t("slugStep.title")}
      description={t("slugStep.description")}
      onBack={() => multistep.previousStep()}
      backLabel={t("back")}
      onContinue={handleContinue}
      continueLabel={t("continue")}
      isLoading={isLoading}
      isDisabled={status === "taken" || status === "checking" || !!errors.slug}
    >
      <Input
        placeholder={t("fields.slug.placeholder")}
        aria-invalid={!!errors.slug}
        className="rounded-full px-4 py-2"
        autoFocus
        {...register("slug", {
          onChange: () => {
            slugManuallyEdited.current = true;
          },
        })}
      />
      {errors.slug?.message && (
        <AnimatedErrorMessage>{errors.slug.message}</AnimatedErrorMessage>
      )}
      {slugMessage()}
    </StepShell>
  );
}
