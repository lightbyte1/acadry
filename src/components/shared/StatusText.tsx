import clsx from "clsx";
import { ReactNode } from "react";

export default function StatusText({
  children,
  status,
}: {
  children: ReactNode;
  status: "success" | "suspended" | "danger" | "muted";
}) {
  return (
    <p className="mt-0 flex items-center gap-2">
      <span
        className={clsx("size-2 rounded-full", {
          "bg-success": status === "success",
          "bg-suspended": status === "suspended",
          "bg-destructive": status === "danger",
          "bg-muted": status === "muted",
        })}
      />
      <small>{children}</small>
    </p>
  );
}
