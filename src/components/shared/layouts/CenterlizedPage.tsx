"use client";

import { cn } from "@/lib/utils";
import { ReactNode } from "react";

import { useTranslations } from "next-intl";

export default function CenterlizedPage({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const translations = useTranslations("onboarding");

  const currentYear = new Date().getFullYear();

  return (
    <div className="bg-background flex min-h-screen w-full flex-col items-center justify-center gap-12 px-8 py-12">
      <div className={cn("mx-auto w-full max-w-xl p-0 md:p-8", className)}>
        {children}
      </div>

      <small className="text-muted-foreground absolute bottom-12 text-center text-xs">
        {translations("copyright", { year: currentYear })}
      </small>
    </div>
  );
}
