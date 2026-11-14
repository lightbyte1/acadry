"use client";

import { ActionButton } from "@/components/ui/action-button";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslations } from "next-intl";

export function CoursePricingSaveBar({
  isDirty,
  isSubmitting,
  onSave,
  onDismiss,
}: {
  isDirty: boolean;
  isSubmitting: boolean;
  onSave: () => Promise<void>;
  onDismiss: () => void;
}) {
  const t = useTranslations("coursePricing");
  const { state, isMobile } = useSidebar();
  const sidebarOffset = isMobile
    ? 0
    : state === "collapsed"
      ? "var(--sidebar-width-icon)"
      : "var(--sidebar-width)";

  return (
    <AnimatePresence>
      {isDirty && (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="fixed inset-x-0 bottom-0 z-50 px-4 transition-[left] duration-200 ease-linear sm:px-8"
          style={{ left: sidebarOffset }}
        >
          <div className="flex w-full justify-center pb-4">
            <div className="bg-card flex w-full max-w-2xl items-center gap-3 rounded-full border py-2 pr-2 pl-4 shadow-lg backdrop-blur-sm">
              <p className="text-muted-foreground text-sm">
                {t("unsavedChanges")}
              </p>
              <div className="ml-auto flex items-center gap-2">
                <Button
                  variant="ghost"
                  onClick={onDismiss}
                  disabled={isSubmitting}
                  aria-label={t("dismiss")}
                >
                  {t("dismiss")}
                </Button>
                <ActionButton
                  action={async () => {
                    await onSave();
                    return { error: false };
                  }}
                  isLoading={isSubmitting}
                >
                  {t("saveChanges")}
                </ActionButton>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
