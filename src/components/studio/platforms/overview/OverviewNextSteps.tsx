import { CheckCircle2, Circle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CardContent, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { NEXT_STEPS } from "./mock-data";
import { Panel, PanelTitle } from "./panel";

export function OverviewNextSteps({ base }: { base: string }) {
  const done = NEXT_STEPS.filter((s) => s.done).length;

  return (
    <Panel>
      <CardHeader className="grid gap-3">
        <div className="flex items-center justify-between">
          <PanelTitle>Next steps</PanelTitle>
          <span className="text-muted-foreground text-xs">
            {done} of {NEXT_STEPS.length} complete
          </span>
        </div>
        <Progress
          value={(done / NEXT_STEPS.length) * 100}
          className="progress-brand h-1.5"
        />
      </CardHeader>

      <CardContent>
        <ul className="divide-y">
          {NEXT_STEPS.map((step) => (
            <li
              key={step.id}
              className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
            >
              {step.done ? (
                <CheckCircle2 className="mt-0.5 size-[18px] shrink-0" />
              ) : (
                <Circle className="text-subtle-foreground mt-0.5 size-[18px] shrink-0" />
              )}
              <div className="grid min-w-0 flex-1 gap-0.5">
                <p
                  className={cn(
                    "text-[13px] leading-5",
                    step.done ? "text-muted-foreground" : "font-medium"
                  )}
                >
                  {step.title}
                </p>
                {step.description && (
                  <p className="text-muted-foreground text-xs leading-4">
                    {step.description}
                  </p>
                )}
              </div>
              {!step.done && step.href && (
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="shadow-none"
                >
                  <Link href={`${base}${step.href}`}>{step.cta}</Link>
                </Button>
              )}
            </li>
          ))}
        </ul>
      </CardContent>
    </Panel>
  );
}
