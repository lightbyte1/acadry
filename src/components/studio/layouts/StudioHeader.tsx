"use client";

import DashboardNotificationsButton from "@/components/shared/DashboardNotificationsButton";
import UserProfile from "@/components/shared/UserProfile";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useDashboard } from "@/contexts/dashboard/DashboardContext";
import {
  useStudioBreadcrumbsStore,
  type StudioBreadcrumbSegment,
} from "@/store/studio/breadcrumbs";
import { useUserOrganizations } from "@/hooks/queries/studio/orgs";
import { useOrgTenantBySlug } from "@/hooks/queries/studio/tenants";
import { Link } from "@/i18n/navigation";
import { useParams } from "next/navigation";
import { Fragment } from "react";

const CRUMB_MAX_WIDTH = "max-w-[160px]";

function CrumbLabel({ label }: { label: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className={`${CRUMB_MAX_WIDTH} inline-block truncate`}>
          {label}
        </span>
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  );
}

function SegmentCrumb({
  segment,
  isLast,
}: {
  segment: StudioBreadcrumbSegment;
  isLast: boolean;
}) {
  if (isLast || !segment.href) {
    return (
      <BreadcrumbPage className="font-medium">
        <CrumbLabel label={segment.label} />
      </BreadcrumbPage>
    );
  }
  return (
    <BreadcrumbLink asChild>
      <Link href={segment.href}>
        <CrumbLabel label={segment.label} />
      </Link>
    </BreadcrumbLink>
  );
}

export default function StudioHeader() {
  const { user, profile } = useDashboard();
  const params = useParams<{ orgSlug?: string; tenantSlug?: string }>();
  const extraSegments = useStudioBreadcrumbsStore((s) => s.segments);

  const { data: orgs = [], isLoading: isLoadingOrgs } = useUserOrganizations(
    user?.id
  );
  const { data: tenant, isLoading: isLoadingTenant } = useOrgTenantBySlug(
    params.tenantSlug
  );

  const currentOrg = orgs.find((o) => o.slug === params.orgSlug);

  return (
    <div className="flex h-12 w-full shrink-0 items-center justify-between gap-4 px-4">
      <div className="flex h-5 min-w-0 items-center gap-4">
        <SidebarTrigger />

        <Breadcrumb>
          <BreadcrumbList className="overflow-hidden text-nowrap">
            {/* Dashboard — always shown */}
            <BreadcrumbItem>
              {params.orgSlug ? (
                <BreadcrumbLink asChild>
                  <Link href="/dashboard">Dashboard</Link>
                </BreadcrumbLink>
              ) : (
                <BreadcrumbPage>Dashboard</BreadcrumbPage>
              )}
            </BreadcrumbItem>

            {params.orgSlug && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  {isLoadingOrgs ? (
                    <Skeleton className="h-3 w-32" />
                  ) : params.tenantSlug ? (
                    <BreadcrumbLink asChild>
                      <Link href={`/dashboard/orgs/${params.orgSlug}`}>
                        <CrumbLabel
                          label={currentOrg?.name ?? "Organization"}
                        />
                      </Link>
                    </BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage>
                      <CrumbLabel
                        label={currentOrg?.name ?? "Organization"}
                      />
                    </BreadcrumbPage>
                  )}
                </BreadcrumbItem>
              </>
            )}

            {params.tenantSlug && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  {isLoadingTenant ? (
                    <Skeleton className="h-3 w-32" />
                  ) : (
                    <SegmentCrumb
                      segment={{
                        label: tenant?.name ?? "Platform",
                        href: `/dashboard/platforms/${params.tenantSlug}`,
                      }}
                      isLast={extraSegments.length === 0}
                    />
                  )}
                </BreadcrumbItem>
              </>
            )}

            {/* Page-owned segments (e.g. course > lesson) */}
            {extraSegments.map((segment, i) => (
              <Fragment key={`${segment.label}-${i}`}>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <SegmentCrumb
                    segment={segment}
                    isLast={i === extraSegments.length - 1}
                  />
                </BreadcrumbItem>
              </Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex items-center gap-2">
        <DashboardNotificationsButton />
        <UserProfile profile={profile} context="studio" variant="avatar" />
      </div>
    </div>
  );
}
