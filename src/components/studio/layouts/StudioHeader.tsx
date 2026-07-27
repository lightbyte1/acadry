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
import { useDashboard } from "@/contexts/dashboard/DashboardContext";
import { useUserOrganizations } from "@/hooks/queries/studio/orgs";
import { useOrgTenantBySlug } from "@/hooks/queries/studio/tenants";
import { Link } from "@/i18n/navigation";
import { useParams } from "next/navigation";

export default function StudioHeader() {
  const { user, profile } = useDashboard();
  const params = useParams<{ orgSlug?: string; tenantSlug?: string }>();

  const { data: orgs = [], isLoading: isLoadingOrgs } = useUserOrganizations(
    user?.id
  );
  const { data: tenant, isLoading: isLoadingTenant } = useOrgTenantBySlug(
    params.tenantSlug
  );

  const currentOrg = orgs.find((o) => o.slug === params.orgSlug);

  return (
    <div className="flex max-h-12 min-h-12 w-full items-center justify-between gap-4 px-4 py-8">
      <div className="flex h-5 items-center gap-4">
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
                        {currentOrg?.name ?? "Organization"}
                      </Link>
                    </BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage>
                      {currentOrg?.name ?? "Organization"}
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
                    <BreadcrumbPage className="font-medium">
                      {tenant?.name}
                    </BreadcrumbPage>
                  )}
                </BreadcrumbItem>
              </>
            )}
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
