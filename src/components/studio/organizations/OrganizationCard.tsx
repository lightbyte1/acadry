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
import Link from "next/link";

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
    <Card className="col-span-1 min-w-full gap-2! transition-shadow">
      <Link href={`/dashboard/orgs/${id}`}>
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
      </Link>
    </Card>
  );
}
