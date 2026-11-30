import { CardContent, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { FUNNEL } from "./mock-data";
import { Panel, PanelDescription, PanelTitle } from "./panel";

const fmt = (n: number) => n.toLocaleString("en-US");
const pct = (ratio: number) =>
  ratio * 100 >= 10
    ? `${Math.round(ratio * 100)}%`
    : `${(ratio * 100).toFixed(1)}%`;

export function OverviewFunnel() {
  const top = FUNNEL[0].value;

  return (
    <Panel>
      <CardHeader className="grid gap-1">
        <PanelTitle>Sales funnel</PanelTitle>
        <PanelDescription>From site visit to paying student</PanelDescription>
      </CardHeader>

      <CardContent className="grid gap-5">
        {FUNNEL.map((step, i) => {
          const ratio = step.value / top;
          return (
            <div key={step.label} className="grid gap-2">
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-muted-foreground">{step.label}</span>
                <span className="flex items-center gap-2">
                  {i > 0 && (
                    <span className="text-muted-foreground text-xs">
                      {pct(ratio)}
                    </span>
                  )}
                  <span className="font-medium tabular-nums">
                    {fmt(step.value)}
                  </span>
                </span>
              </div>
              <Progress
                value={Math.max(ratio * 100, 2)}
                className="progress-brand h-1"
              />
            </div>
          );
        })}
      </CardContent>
    </Panel>
  );
}
