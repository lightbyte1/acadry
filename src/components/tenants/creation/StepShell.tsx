"use client";

import Heading from "@/components/shared/Heading";
import { ActionButton } from "@/components/ui/action-button";
import { Button } from "@/components/ui/button";
import { ReactNode } from "react";

interface StepShellProps {
  title: string;
  description: string;
  children: ReactNode;
  onBack?: () => void;
  onContinue?: () => void | Promise<void>;
  continueLabel?: string;
  backLabel?: string;
  isLoading?: boolean;
  isDisabled?: boolean;
  hideBack?: boolean;
}

export function StepShell({
  title,
  description,
  children,
  onBack,
  onContinue,
  continueLabel = "Continue",
  backLabel = "Back",
  isLoading,
  isDisabled,
  hideBack,
}: StepShellProps) {
  return (
    <div className="flex w-full flex-col gap-8">
      <Heading
        title={title}
        description={description}
        placement="center"
        size="sm"
        hasLogo
      />

      <div className="flex flex-col gap-2">{children}</div>

      <div className="flex items-center justify-between gap-4">
        {!hideBack && (
          <Button
            type="button"
            variant="link"
            className="text-muted-foreground h-auto p-0"
            onClick={onBack}
          >
            {backLabel}
          </Button>
        )}
        {onContinue && (
          <ActionButton
            type="button"
            className="glow ml-auto rounded-full"
            action={async () => {
              await onContinue();
              return { error: false, message: "" };
            }}
            disabled={isDisabled}
            isLoading={isLoading}
          >
            {continueLabel}
          </ActionButton>
        )}
      </div>
    </div>
  );
}
