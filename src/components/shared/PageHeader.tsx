import Heading from "@/components/shared/Heading";
import { ReactNode } from "react";

export default function PageHeader({
  title,
  description,
  action,
  size = "md",
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      {title && (
        <Heading
          title={title}
          description={description}
          size={size}
          className="shrink-0"
        />
      )}
      {action ? <div className="min-w-0">{action}</div> : null}
    </div>
  );
}
