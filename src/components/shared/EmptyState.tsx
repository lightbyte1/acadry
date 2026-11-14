import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import clsx from "clsx";
import type { ReactNode } from "react";

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: {
    label: string;
    href?: string;
    onAction?: () => void;
    icon?: ReactNode;
  };
  centrlized?: boolean;
  className?: string;
}

export default function EmptyState({
  icon,
  title,
  description,
  action,
  centrlized,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={clsx(
        "flex w-full flex-col items-center gap-4 py-24 md:py-32 lg:py-48",
        {
          "flex h-full items-center justify-center self-center py-0!":
            centrlized,
        },
        className
      )}
    >
      <div className="bg-muted flex size-8 items-center justify-center rounded-full">
        <div className="[&>svg]:size-6">{icon}</div>
      </div>
      <div className="flex flex-col items-center gap-1">
        <p className="font-medium">{title}</p>
        <p className="text-muted-foreground text-sm">{description}</p>
      </div>
      {action && (
        <Button size="sm" className="relative" onClick={action.onAction}>
          {action.href && (
            <Link href={action.href} className="absolute inset-0" />
          )}
          {action.icon}
          {action.label}
        </Button>
      )}
    </div>
  );
}
