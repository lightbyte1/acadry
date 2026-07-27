import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Link } from "@/i18n/navigation";
import type { Tenant } from "@/types/index.t";
import { EllipsisVertical } from "lucide-react";

export default function TenantCard({
  name,
  members_count,
  slug,
}: Tenant & { orgSlug?: string }) {
  return (
    <Item variant="muted" className="relative min-w-full overflow-hidden">
      <Link
        href={`/dashboard/platforms/${slug}`}
        className="absolute inset-0"
      />
      <ItemMedia variant="icon" className="rounded-full">
        <Avatar>
          <AvatarFallback className="bg-gradient-to-tl from-[--color-1] via-[--color-2] to-[--color-3]" />
        </Avatar>
      </ItemMedia>
      <ItemContent className="gap-0!">
        <ItemTitle className="text-base">{name}</ItemTitle>
        <ItemDescription>{members_count} Member · 3 Courses</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button variant="ghost" className="relative" size="icon-lg">
          <EllipsisVertical className="size-4" />
        </Button>
      </ItemActions>
    </Item>
  );
}
