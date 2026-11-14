"use client";

import { Loader2 } from "lucide-react";

export type AutosaveStatus = "idle" | "saving" | "saved" | "error";

export function AutosaveIndicator({ status }: { status: AutosaveStatus }) {
  if (status === "idle") return null;

  return (
    <span className="text-muted-foreground flex items-center gap-1.5 text-xs font-normal">
      {status === "saving" && <Loader2 className="size-3 animate-spin" />}
      {status === "saving" && "Saving…"}
      {status === "saved" && "Saved"}
      {status === "error" && "Save failed"}
    </span>
  );
}
