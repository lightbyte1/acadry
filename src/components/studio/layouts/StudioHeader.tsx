"use client";

import { ExternalLink } from "lucide-react";
import { useParams } from "next/navigation";
import { Fragment } from "react";

import DashboardNotificationsButton from "@/components/shared/DashboardNotificationsButton";
import UserProfile from "@/components/shared/UserProfile";

import { StudioHeaderSlot } from "@/components/studio/layouts/StudioHeaderSlot";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useDashboard } from "@/contexts/dashboard/DashboardContext";
import { useUserOrganizations } from "@/hooks/queries/studio/orgs";
import { useOrgTenantBySlug } from "@/hooks/queries/studio/tenants";
import { Link } from "@/i18n/navigation";
import { getTenantSiteUrl } from "@/lib/studio/tenant-site-url";
import {
  useStudioBreadcrumbsStore,
  type StudioBreadcrumbSegment,
} from "@/store/studio/breadcrumbs";

const CRUMB_MAX_WIDTH = "max-w-[160px]";

function CrumbLabel({ label }: { label: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className={`${CRUMB_MAX_WIDTH}`}>{label}</span>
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

/**
 * Default studio header (used for the tenant/platform zone).
 *
 * Pages can add their own actions (e.g. "Save changes" in the lesson editor)
 * with <StudioHeaderActions>, and other zones can pass a completely different
 * header to <StudioShell header={…} />.
 */
export default function StudioHeader() {
  const { user, profile } = useDashboard();
  const params = useParams<{
    orgSlug?: string;
    tenantSlug?: string;
  }>();
  const extraSegments = useStudioBreadcrumbsStore((s) => s.segments);

  const { data: orgs = [], isLoading: isLoadingOrgs } = useUserOrganizations(
    user?.id
  );
  const { data: tenant, isLoading: isLoadingTenant } = useOrgTenantBySlug(
    params.tenantSlug
  );

  const currentOrg = orgs.find((o) => o.slug === params.orgSlug);
  const siteUrl = getTenantSiteUrl(tenant?.subdomain);

  console.log(siteUrl, tenant?.subdomain);

  return (
    <header className="bg-background flex h-14 w-full shrink-0 items-center justify-between gap-4 border-b px-4 md:px-10">
      <div className="flex h-full min-w-0 items-center gap-3">
        {/* <SidebarTrigger className="text-muted-foreground -ml-1" />
        <Separator
          orientation="vertical"
          className="data-[orientation=vertical]:h-4"
        /> */}

        <Breadcrumb className="min-w-0">
          <BreadcrumbList className="flex-nowrap overflow-hidden text-sm text-nowrap">
            {/* Dashboard — always shown */}
            <BreadcrumbItem>
              {params.orgSlug ? (
                <BreadcrumbLink asChild>
                  <Link href="/dashboard" className="text-muted-foreground">
                    Dashboard
                  </Link>
                </BreadcrumbLink>
              ) : (
                <BreadcrumbPage className="text-muted-foreground">
                  Dashboard
                </BreadcrumbPage>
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
                      <CrumbLabel label={currentOrg?.name ?? "Organization"} />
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

      <div className="flex shrink-0 items-center gap-2">
        {/* Page-owned actions (Save changes, Publish, …) */}
        <StudioHeaderSlot />

        {siteUrl && (
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="text-muted-foreground hidden sm:inline-flex"
          >
            <a href={siteUrl} target="_blank" rel="noreferrer">
              View site
              <ExternalLink />
            </a>
          </Button>
        )}

        <DashboardNotificationsButton />
        <UserProfile profile={profile} context="studio" variant="avatar" />
      </div>
    </header>
  );
}
