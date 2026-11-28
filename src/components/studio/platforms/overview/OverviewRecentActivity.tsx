import {
  Award,
  CreditCard,
  Film,
  Star,
  UserPlus,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { CardContent, CardHeader } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { ACTIVITY, type ActivityKind } from "./mock-data";
import { Panel, PanelTitle } from "./panel";

const ICONS: Record<ActivityKind, LucideIcon> = {
  enrollment: UserPlus,
  payment: CreditCard,
  review: Star,
  video: Film,
  completion: Award,
};

export function OverviewRecentActivity({ base }: { base: string }) {
  return (
    <Panel>
      <CardHeader className="flex flex-row items-center justify-between">
        <PanelTitle>Recent activity</PanelTitle>
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="text-muted-foreground"
        >
          <Link href={`${base}/team/activity`}>View all</Link>
        </Button>
      </CardHeader>

      <CardContent>
        <ul className="grid gap-4">
          {ACTIVITY.map((item) => {
            const Icon = ICONS[item.kind];
            return (
              <li key={item.id} className="flex items-start gap-3">
                <span className="text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-lg border">
                  <Icon className="size-4" />
                </span>
                <div className="grid min-w-0 gap-0.5">
                  <p className="text-[13px] leading-5">{item.text}</p>
                  <p className="text-muted-foreground text-xs leading-4">
                    {item.time}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Panel>
  );
}
