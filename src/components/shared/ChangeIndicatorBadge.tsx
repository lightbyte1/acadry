import { cn } from "@/lib/utils";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";

interface ChangeIndicatorBadgeProps {
  /** The change value, e.g. 1.6 or -3.2 */
  value: number;
  /** Optional suffix, defaults to "%" */
  suffix?: string;
  /** Optional className passthrough */
  className?: string;
}

export function ChangeIndicatorBadge({
  value,
  suffix = "%",
  className,
}: ChangeIndicatorBadgeProps) {
  const isPositive = value > 0;
  const isNegative = value < 0;
  const isNeutral = value === 0;

  const Icon = isPositive ? TrendingUp : isNegative ? TrendingDown : Minus;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium",
        isPositive && "bg-green-500/10 text-green-600 dark:text-green-500",
        isNegative && "bg-red-500/10 text-red-600 dark:text-red-500",
        isNeutral && "bg-muted text-muted-foreground",
        className
      )}
    >
      <Icon className="size-3" />
      {isPositive && "+"}
      {value} {suffix}
    </span>
  );
}
