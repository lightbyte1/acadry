import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tenant } from "@/types/index.t";
import { BookOpen, EllipsisVertical, Users } from "lucide-react";
import Link from "next/link";

export default function TenantCard({
  id,
  name,
  status,
  members_count,
  organization_id,
  custom_domain,
  slug,
}: Tenant) {
  const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN;
  const tenantDomain = custom_domain
    ? `https://${custom_domain}`
    : ROOT_DOMAIN && slug
      ? `https://${slug}.${ROOT_DOMAIN}`
      : "#";

  const formattedStatus = status
    ? status.charAt(0).toUpperCase() + status.slice(1)
    : status;

  return (
    <Card
      className="col-span-1 min-w-full gap-4! transition-shadow"
      hoverable
      href={`/dashboard/orgs/${organization_id}/platforms/${id}`}
    >
      <CardHeader>
        <div className="flex w-full items-center justify-between">
          <div className="flex w-full items-center gap-4">
            <Avatar className="min-h-8 min-w-8 rounded-full">
              <AvatarFallback className="bg-gradient-to-tl from-[var(--color-1)] via-[var(--color-2)] to-[var(--color-3)]" />
            </Avatar>
            <div className="flex flex-col gap-1">
              <CardTitle>{name} </CardTitle>
              <CardDescription className="text-xs">
                <Link
                  href={tenantDomain}
                  className="text-muted-foreground relative z-50 flex items-center gap-1 text-xs transition-colors hover:underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {tenantDomain.replace(/^https?:\/\//, "")}
                </Link>
              </CardDescription>
            </div>
          </div>
          <Button variant="ghost" className="z-10" size="icon">
            <EllipsisVertical className="size-4" />
          </Button>
        </div>
      </CardHeader>
      <Separator />
      <CardContent className="flex w-full items-center justify-between">
        <div className="text-muted-foreground flex items-center gap-2 text-sm">
          <span className="flex items-center gap-1">
            <Users className="size-4" />
            {members_count} {members_count === 1 ? "Member" : "Members"}
          </span>
          <span className="flex items-center gap-1">
            <BookOpen className="size-4" />3 Courses
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
