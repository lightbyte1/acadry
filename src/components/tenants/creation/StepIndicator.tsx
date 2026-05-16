"use client";

import { useMultistepContext } from "@/contexts/shared/MultistepContext";
import { useTranslations } from "next-intl";

export default function StepIndicator() {
  const t = useTranslations("platformCreation.steps");
  const { currentStep } = useMultistepContext();
  const step1Complete = currentStep >= 1;
  const step2Active = currentStep === 1;

  return (
    <div className="flex w-full items-center justify-center gap-3 px-1">
      <div className="flex flex-col items-center gap-2">
        <span
          className={
            currentStep === 0 || step1Complete
              ? "size-2 rounded-full bg-white"
              : "size-2 rounded-full border border-[#2a2a2a] bg-transparent"
          }
          aria-hidden
        />
        <span className="text-muted-foreground text-xs">
          {t("platformInfo")}
        </span>
      </div>

      <div className="relative mx-1 h-px max-w-[120px] min-w-[72px] flex-1 bg-[#2a2a2a]">
        <div
          className="absolute inset-y-0 left-0 bg-white transition-[width] duration-300 ease-out"
          style={{ width: step1Complete ? "100%" : "0%" }}
        />
      </div>

      <div className="flex flex-col items-center gap-2">
        <span
          className={
            step2Active
              ? "size-2 rounded-full bg-white"
              : "size-2 rounded-full border border-[#2a2a2a] bg-transparent"
          }
          aria-hidden
        />
        <span className="text-muted-foreground text-xs">{t("done")}</span>
      </div>
    </div>
  );
}
