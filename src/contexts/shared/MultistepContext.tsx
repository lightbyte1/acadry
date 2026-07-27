"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

// ─── Types ───────────────────────────────────────────────

export interface StepConfig {
  id: string;
  title: string;
  description?: string;
  isCompleted?: boolean;
  isOptional?: boolean;
  validationFn?: () => boolean | Promise<boolean>;
}

export interface MultistepContextValue {
  currentStep: number;
  totalSteps: number;
  completedSteps: Set<number>;
  isTransitioning: boolean;
  stepConfigs: StepConfig[];
  canGoNext: boolean;
  canGoPrevious: boolean;
  goToStep: (step: number) => Promise<boolean>;
  nextStep: () => Promise<boolean>;
  previousStep: () => Promise<boolean>;
  goToFirstStep: () => void;
  goToLastStep: () => void;
  markStepCompleted: (step: number) => void;
  markStepIncomplete: (step: number) => void;
  resetSteps: () => void;
  isStepCompleted: (step: number) => boolean;
  isStepValid: (step: number) => Promise<boolean>;
}

// ─── Context ─────────────────────────────────────────────

const MultistepContext = createContext<MultistepContextValue | null>(null);

export function useMultistepContext(): MultistepContextValue {
  const ctx = useContext(MultistepContext);
  if (!ctx) {
    throw new Error(
      "useMultistepContext must be used within a MultistepProvider"
    );
  }
  return ctx;
}

// ─── Provider ────────────────────────────────────────────

interface MultistepProviderProps {
  steps: ReactNode[];
  stepConfigs?: StepConfig[];
  onStepChange?: (step: number, previousStep: number) => void;
  onComplete?: () => void;
  onError?: (error: Error) => void;
  enableValidation?: boolean;
  allowSkipping?: boolean;
  animated?: boolean;
  animationDuration?: number;
  className?: string;
  children?: ReactNode;
}

export default function MultistepProvider({
  steps,
  stepConfigs = [],
  onStepChange,
  onComplete,
  onError,
  enableValidation = true,
  allowSkipping = false,
  animated = false,
  animationDuration = 250,
  className,
  children,
}: MultistepProviderProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [animState, setAnimState] = useState<
    "idle" | "exit-next" | "exit-back" | "enter-next" | "enter-back"
  >("idle");
  const animating = useRef(false);

  const totalSteps = steps.length;

  const isValidStep = useCallback(
    (step: number) => step >= 0 && step < totalSteps,
    [totalSteps]
  );

  const canNavigateToStep = useCallback(
    async (targetStep: number): Promise<boolean> => {
      if (!isValidStep(targetStep)) return false;
      if (!enableValidation) return true;

      if (!allowSkipping && targetStep > currentStep) {
        for (let i = 0; i < currentStep; i++) {
          if (!completedSteps.has(i)) return false;
        }
      }

      const config = stepConfigs[currentStep];
      if (config?.validationFn) {
        try {
          return await config.validationFn();
        } catch (err) {
          onError?.(err as Error);
          return false;
        }
      }

      return true;
    },
    [
      currentStep,
      completedSteps,
      stepConfigs,
      enableValidation,
      allowSkipping,
      isValidStep,
      onError,
    ]
  );

  const goToStep = useCallback(
    async (step: number): Promise<boolean> => {
      if (!isValidStep(step)) return false;
      if (animating.current) return false;

      const canNavigate = await canNavigateToStep(step);
      if (!canNavigate) return false;

      const prev = currentStep;
      const forward = step > prev;

      if (animated) {
        animating.current = true;
        setIsTransitioning(true);

        // Phase 1 — exit
        setAnimState(forward ? "exit-next" : "exit-back");
        await new Promise((r) => setTimeout(r, animationDuration));

        // Phase 2 — swap
        setCurrentStep(step);
        setCompletedSteps((cs) => (forward ? new Set([...cs, prev]) : cs));

        // Phase 3 — enter
        setAnimState(forward ? "enter-next" : "enter-back");
        await new Promise((r) => setTimeout(r, animationDuration));

        // Phase 4 — settle
        setAnimState("idle");
        setIsTransitioning(false);
        animating.current = false;
      } else {
        setIsTransitioning(true);
        setCurrentStep(step);
        setCompletedSteps((cs) => (forward ? new Set([...cs, prev]) : cs));
        setIsTransitioning(false);
      }

      onStepChange?.(step, prev);
      return true;
    },
    [
      currentStep,
      animated,
      animationDuration,
      canNavigateToStep,
      isValidStep,
      onStepChange,
    ]
  );

  const nextStep = useCallback(async (): Promise<boolean> => {
    if (currentStep >= totalSteps - 1) {
      onComplete?.();
      return false;
    }
    return goToStep(currentStep + 1);
  }, [currentStep, totalSteps, goToStep, onComplete]);

  const previousStep = useCallback(async (): Promise<boolean> => {
    if (currentStep <= 0) return false;
    return goToStep(currentStep - 1);
  }, [currentStep, goToStep]);

  const goToFirstStep = useCallback(() => goToStep(0), [goToStep]);
  const goToLastStep = useCallback(
    () => goToStep(totalSteps - 1),
    [goToStep, totalSteps]
  );

  const markStepCompleted = useCallback((step: number) => {
    setCompletedSteps((cs) => new Set([...cs, step]));
  }, []);

  const markStepIncomplete = useCallback((step: number) => {
    setCompletedSteps((cs) => {
      const next = new Set(cs);
      next.delete(step);
      return next;
    });
  }, []);

  const resetSteps = useCallback(() => {
    setCurrentStep(0);
    setCompletedSteps(new Set());
    setIsTransitioning(false);
    setAnimState("idle");
    animating.current = false;
  }, []);

  const isStepCompleted = useCallback(
    (step: number) => completedSteps.has(step),
    [completedSteps]
  );

  const isStepValid = useCallback(
    async (step: number): Promise<boolean> => {
      if (!isValidStep(step)) return false;
      const config = stepConfigs[step];
      if (!config?.validationFn) return true;
      try {
        return await config.validationFn();
      } catch {
        return false;
      }
    },
    [stepConfigs, isValidStep]
  );

  // Auto mark previous step completed when step advances
  useEffect(() => {
    if (currentStep > 0) markStepCompleted(currentStep - 1);
  }, [currentStep, markStepCompleted]);

  const canGoNext = currentStep < totalSteps - 1;
  const canGoPrevious = currentStep > 0;

  const contextValue = useMemo<MultistepContextValue>(
    () => ({
      currentStep,
      totalSteps,
      completedSteps,
      isTransitioning,
      stepConfigs,
      canGoNext,
      canGoPrevious,
      goToStep,
      nextStep,
      previousStep,
      goToFirstStep,
      goToLastStep,
      markStepCompleted,
      markStepIncomplete,
      resetSteps,
      isStepCompleted,
      isStepValid,
    }),
    [
      currentStep,
      totalSteps,
      completedSteps,
      isTransitioning,
      stepConfigs,
      canGoNext,
      canGoPrevious,
      goToStep,
      nextStep,
      previousStep,
      goToFirstStep,
      goToLastStep,
      markStepCompleted,
      markStepIncomplete,
      resetSteps,
      isStepCompleted,
      isStepValid,
    ]
  );

  // Animation styles
  const animStyles: Record<string, React.CSSProperties> = {
    idle: { opacity: 1, transform: "translateX(0)" },
    "exit-next": {
      opacity: 0,
      transform: "translateX(-20px)",
      transition: `opacity ${animationDuration}ms ease, transform ${animationDuration}ms ease`,
    },
    "exit-back": {
      opacity: 0,
      transform: "translateX(20px)",
      transition: `opacity ${animationDuration}ms ease, transform ${animationDuration}ms ease`,
    },
    "enter-next": {
      opacity: 1,
      transform: "translateX(0)",
      animation: `multistep-enter-next ${animationDuration}ms ease forwards`,
    },
    "enter-back": {
      opacity: 1,
      transform: "translateX(0)",
      animation: `multistep-enter-back ${animationDuration}ms ease forwards`,
    },
  };

  return (
    <MultistepContext.Provider value={contextValue}>
      {animated && (
        <style>{`
          @keyframes multistep-enter-next {
            from { opacity: 0; transform: translateX(20px); }
            to   { opacity: 1; transform: translateX(0); }
          }
          @keyframes multistep-enter-back {
            from { opacity: 0; transform: translateX(-20px); }
            to   { opacity: 1; transform: translateX(0); }
          }
        `}</style>
      )}
      <div
        className={className}
        data-current-step={currentStep}
        style={animated ? animStyles[animState] : undefined}
      >
        {children}
        {steps[currentStep]}
      </div>
    </MultistepContext.Provider>
  );
}
