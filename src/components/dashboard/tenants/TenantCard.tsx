import StatusText from "@/components/shared/StatusText";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tenant } from "@/types/index.t";
import { EllipsisVertical, Link as LinkIcon } from "lucide-react";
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
  const tenantDomain =
    custom_domain || `${slug}.${process.env.NEXT_PUBLIC_ROOT_DOMAIN}`;
  const formatedStatus = status
    ? status.charAt(0).toUpperCase() + status.slice(1)
    : status;

  return (
    <Card
      hoverable
      href={`/dashboard/orgs/${organization_id}/platforms/${id}`}
      className="col-span-1 min-w-full gap-2! px-6 transition-shadow"
    >
      <CardHeader>
        <div className="flex w-full items-center justify-between">
          <div className="flex w-full items-center gap-4">
            {/* <div className="flex w-full items-center justify-between"> */}
            <Avatar className="min-h-8 min-w-8 rounded-full">
              <AvatarFallback className="bg-gradient-to-tl from-[var(--color-1)] via-[var(--color-2)] to-[var(--color-3)]" />
            </Avatar>

            {/* </div> */}
            <div className="flex flex-col gap-1">
              <CardTitle className="text-sm">{name} </CardTitle>
              <CardDescription className="text-xs">
                {members_count} Member · 3 Courses
              </CardDescription>
            </div>
          </div>
          <Button variant="ghost">
            <EllipsisVertical className="size-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="flex w-full items-center justify-between">
        <Link
          href={tenantDomain}
          className="hover:text-primary text-muted-foreground relative z-50 flex items-center gap-1 text-xs transition-colors"
        >
          <LinkIcon className="size-4" /> {tenantDomain}
        </Link>
        {status && (
          <StatusText
            status={
              status === "active"
                ? "success"
                : status === "suspended"
                  ? "suspended"
                  : status === "Inactive"
                    ? "danger"
                    : "muted"
            }
          >
            {formatedStatus}
          </StatusText>
        )}
      </CardContent>
    </Card>
  );
}
