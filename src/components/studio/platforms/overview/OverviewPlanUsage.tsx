import { Button } from "@/components/ui/button";
import { CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Link } from "@/i18n/navigation";
import { BANDWIDTH, PLAN_NAME, PLAN_RENEWS, USAGE } from "./mock-data";
import { Panel, PanelTitle } from "./panel";

export function OverviewPlanUsage({ base }: { base: string }) {
  return (
    <Panel>
      <CardHeader className="flex flex-row items-center justify-between">
        <PanelTitle>Plan usage</PanelTitle>
        <span className="text-muted-foreground text-xs">{PLAN_NAME}</span>
      </CardHeader>

      <CardContent className="grid flex-1 content-start gap-5">
        {USAGE.map((item) => (
          <div key={item.label} className="grid gap-2">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-muted-foreground">{item.label}</span>
              <span className="font-medium tabular-nums">{item.display}</span>
            </div>
            <Progress
              value={(item.used / item.limit) * 100}
              className="progress-brand h-1.5"
            />
          </div>
        ))}

        <div className="flex items-center justify-between text-[13px]">
          <span className="text-muted-foreground">Bandwidth this month</span>
          <span className="font-medium tabular-nums">{BANDWIDTH}</span>
        </div>
      </CardContent>

      <CardFooter className="justify-between border-t pt-5 [.border-t]:pt-5">
        <span className="text-muted-foreground text-xs">{PLAN_RENEWS}</span>
        <Button asChild variant="outline" size="sm" className="shadow-none">
          <Link href={`${base}/billing`}>Manage plan</Link>
        </Button>
      </CardFooter>
    </Panel>
  );
}
