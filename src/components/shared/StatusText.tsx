import { cn } from "@/lib/utils";
import clsx from "clsx";
import { ReactNode } from "react";

export default function StatusText({
  children,
  status,
  className,
}: {
  children?: ReactNode;
  status: "success" | "suspended" | "danger" | "muted";
  className?: string;
}) {
  return (
    <>
      <span
        className={clsx("size-2 rounded-full", {
          "bg-success": status === "success",
          "bg-suspended": status === "suspended",
          "bg-destructive": status === "danger",
          "bg-muted": status === "muted",
        })}
      />
      {children && (
        <p className={cn("mt-0 flex items-center gap-2", className)}>
          <small>{children}</small>
        </p>
      )}
    </>
  );
}
