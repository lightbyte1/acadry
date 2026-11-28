import type { ComponentProps } from "react";

import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** Flat hairline card used across the overview (no shadow, 12px radius). */
export function Panel({ className, ...props }: ComponentProps<typeof Card>) {
  return <Card className={cn("gap-5 shadow-none", className)} {...props} />;
}

/** 14px medium card title (weights stay 400/500). */
export function PanelTitle({
  className,
  ...props
}: ComponentProps<typeof CardTitle>) {
  return (
    <CardTitle
      className={cn("text-sm leading-5 font-medium", className)}
      {...props}
    />
  );
}

/** 12px muted helper line under a title. */
export function PanelDescription({
  className,
  ...props
}: ComponentProps<typeof CardDescription>) {
  return (
    <CardDescription
      className={cn("text-xs leading-4", className)}
      {...props}
    />
  );
}
