"use client";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { useDashboard } from "@/contexts/dashboard/DashboardContext";
import { useUserOrganizations } from "@/hooks/queries/orgs";
import { useOrgTenantById } from "@/hooks/queries/tenants";
import { Link } from "@/i18n/navigation";
import { useParams } from "next/navigation";
import DarkModeToggle from "../shared/DarkModeToggle";
import DashboardNotificationsButton from "../shared/DashboardNotificationsButton";
import Profile from "../shared/Profile";
import { Separator } from "../ui/separator";
import { SidebarTrigger } from "../ui/sidebar";
import { Skeleton } from "../ui/skeleton";

export default function DashboardHeader() {
  const { user } = useDashboard();
  const params = useParams<{ orgId?: string; tenantId?: string }>();

  const { data: orgs = [], isLoading: isLoadingOrgs } = useUserOrganizations(
    user?.id
  );
  const { data: tenant, isLoading: isLoadingTenant } = useOrgTenantById(
    params.tenantId
  );

  const currentOrg = orgs.find((o) => o.id === params.orgId);

  return (
    <div className="flex max-h-12 min-h-12 items-center justify-between gap-4 border-b p-4">
      <div className="flex h-5 items-center gap-4">
        <SidebarTrigger />
        <Separator orientation="vertical" />

        <Breadcrumb>
          <BreadcrumbList>
            {/* Dashboard — always shown */}
            <BreadcrumbItem>
              {params.orgId ? (
                <BreadcrumbLink asChild>
                  <Link href="/dashboard">Dashboard</Link>
                </BreadcrumbLink>
              ) : (
                <BreadcrumbPage>Dashboard</BreadcrumbPage>
              )}
            </BreadcrumbItem>

            {params.orgId && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  {isLoadingOrgs ? (
                    <Skeleton className="h-3 w-32" />
                  ) : params.tenantId ? (
                    <BreadcrumbLink asChild>
                      <Link href={`/dashboard/orgs/${params.orgId}`}>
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

            {params.tenantId && (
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
        <DarkModeToggle />
        <DashboardNotificationsButton />
        <Profile />
      </div>
    </div>
  );
}
