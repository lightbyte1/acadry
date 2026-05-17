"use client";

import { useMultistepContext } from "@/contexts/shared/MultistepContext";
import { useCallback, useMemo } from "react";

// ─── Types ───────────────────────────────────────────────

export interface UseMultistepReturn {
  nextStep: () => Promise<boolean>;
  previousStep: () => Promise<boolean>;
  goToStep: (step: number) => Promise<boolean>;
  goToFirstStep: () => void;
  goToLastStep: () => void;
  markStepCompleted: (step: number) => void;
  markStepIncomplete: (step: number) => void;
  resetSteps: () => void;
  currentStep: number;
  totalSteps: number;
  completedSteps: Set<number>;
  isTransitioning: boolean;
  canGoNext: boolean;
  canGoPrevious: boolean;
  isStepCompleted: (step: number) => boolean;
  isStepValid: (step: number) => Promise<boolean>;
  isCurrentStepValid: () => Promise<boolean>;
  progress: {
    percentage: number;
    completedCount: number;
    remainingCount: number;
  };
  stepInfo: {
    isFirst: boolean;
    isLast: boolean;
    isCompleted: boolean;
  };
}

// ─── Hook ────────────────────────────────────────────────

export default function useMultistep(): UseMultistepReturn {
  const ctx = useMultistepContext();

  const isCurrentStepValid = useCallback(
    () => ctx.isStepValid(ctx.currentStep),
    [ctx]
  );

  const progress = useMemo(() => {
    const completedCount = ctx.completedSteps.size;
    const percentage =
      ctx.totalSteps > 0
        ? Math.round((completedCount / ctx.totalSteps) * 100)
        : 0;
    return {
      percentage,
      completedCount,
      remainingCount: ctx.totalSteps - completedCount,
    };
  }, [ctx.completedSteps.size, ctx.totalSteps]);

  const stepInfo = useMemo(
    () => ({
      isFirst: ctx.currentStep === 0,
      isLast: ctx.currentStep === ctx.totalSteps - 1,
      isCompleted: ctx.isStepCompleted(ctx.currentStep),
    }),
    [ctx]
  );

  return {
    nextStep: ctx.nextStep,
    previousStep: ctx.previousStep,
    goToStep: ctx.goToStep,
    goToFirstStep: ctx.goToFirstStep,
    goToLastStep: ctx.goToLastStep,
    markStepCompleted: ctx.markStepCompleted,
    markStepIncomplete: ctx.markStepIncomplete,
    resetSteps: ctx.resetSteps,
    currentStep: ctx.currentStep,
    totalSteps: ctx.totalSteps,
    completedSteps: ctx.completedSteps,
    isTransitioning: ctx.isTransitioning,
    canGoNext: ctx.canGoNext,
    canGoPrevious: ctx.canGoPrevious,
    isStepCompleted: ctx.isStepCompleted,
    isStepValid: ctx.isStepValid,
    isCurrentStepValid,
    progress,
    stepInfo,
  };
}
