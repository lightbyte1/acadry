import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Organization } from "@/types/index.t";
import { ArrowRight } from "lucide-react";

export const description = "An area chart with a legend"
const chartData = [
  { month: "January", members: 186 },
  { month: "February", members: 305 },
  { month: "March", members: 237 },
  { month: "April", members: 73 },
  { month: "May", members: 209 },
  { month: "June", members: 214 },
]
const chartConfig = {
  members: {
    label: "Members",
    color: "var(--chart-1)",
  },
}

export default function OrganizationCard({
  id,
  name,
  members_count,
  tenants_count,
}: Organization) {
  return (
    <Card
      hoverable
      href={`/dashboard/orgs/${id}`}
      className="col-span-1 transition-shadow min-w-full gap-2!"
    >
      <CardHeader>
        <div className="flex w-full justify-between items-center">
          <div className="flex items-center gap-4">
            <Avatar className="rounded-full min-w-8 min-h-8">
              <AvatarFallback className="bg-gradient-to-tl from-[var(--color-1)] via-[var(--color-2)] to-[var(--color-3)]" />
            </Avatar>
            <div className="flex flex-col gap-1">
              <CardTitle className="text-sm">{name} <Badge variant="outline" className="text-xs!">Owner</Badge></CardTitle>
              <CardDescription className="text-xs">Pro Plan · {tenants_count} Platforms · {members_count} Member</CardDescription>
            </div>
          </div>
          <ArrowRight className="size-5 font-light hidden sm:block" />
        </div>
      </CardHeader>

      {/* <CardContent className="flex justify-between text-sm items-center">
        
      </CardContent> */}

      {/* <CardFooter className="flex justify-between items-center w-full">
        <div className="w-full flex flex-col gap-1 rounded-sm max-w-fit">
          <small className="text-muted-foreground text-xs">Members</small>
          <span className="text-2xl">{members_count}</span>
        </div>
        <div className="w-full flex flex-col gap-1 rounded-sm max-w-fit">
          <small className="text-muted-foreground text-xs">Tenants</small>
          <span className="text-2xl">{tenants_count}</span>
        </div>
        <div className="w-full flex flex-col gap-1 rounded-sm max-w-fit">
          <small className="text-muted-foreground text-xs">Tenants</small>
          <span className="text-2xl">{tenants_count}</span>
        </div>
      </CardFooter> */}
    </Card>
  );
}
