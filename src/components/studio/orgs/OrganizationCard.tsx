import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Item,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Organization } from "@/types/index.t";
import Link from "next/link";

export const description = "An area chart with a legend";
const chartData = [
  { month: "January", members: 186 },
  { month: "February", members: 305 },
  { month: "March", members: 237 },
  { month: "April", members: 73 },
  { month: "May", members: 209 },
  { month: "June", members: 214 },
];
const chartConfig = {
  members: {
    label: "Members",
    color: "var(--chart-1)",
  },
};

export default function OrganizationCard({
  id,
  name,
  members_count,
  tenants_count,
  slug,
}: Organization) {
  return (
    <Item
      variant="muted"
      className="relative flex min-w-full items-center overflow-hidden"
    >
      <Link href={`/dashboard/orgs/${slug}`} className="absolute inset-0" />
      <ItemMedia variant="icon" className="rounded-full">
        <Avatar>
          <AvatarFallback className="bg-linear-to-tl from-[--color-1] via-[--color-2] to-[--color-3]" />
        </Avatar>
      </ItemMedia>
      <div className="flex flex-col gap-1">
        <ItemTitle className="text-base">
          {name}{" "}
          <Badge variant="outline" className="text-xs!">
            Owner
          </Badge>
        </ItemTitle>
        <ItemDescription>
          Pro Plan · {tenants_count} Platforms · {members_count} Member
        </ItemDescription>
      </div>
    </Item>
  );
}
