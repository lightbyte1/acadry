// DashboardOverviewSidebar.tsx
"use client";

import {
  Building2,
  CreditCard,
  HelpCircle,
  Home,
  Settings,
  Users,
} from "lucide-react";
import * as React from "react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { useDashboard } from "@/contexts/dashboard/DashboardContext";
import { useUserOrganizations } from "@/hooks/queries/orgs";
import { useUserTenants } from "@/hooks/queries/tenants";
import { useLocale } from "next-intl";
import Link from "next/link";
import PlanUpgrade from "../shared/PlanUpgrade";
import { NavMain, type NavigationGroup } from "./nav-main";

export function DashboardOverviewSidebar(
  props: React.ComponentProps<typeof Sidebar>
) {
  const { user } = useDashboard();
  const { data: orgs = [], isLoading: isLoadingOrgs } = useUserOrganizations(
    user?.id
  );
  const { data: tenants = [], isLoading: isLoadingTenants } = useUserTenants(
    user?.id
  );
  const locale = useLocale();

  const groups: NavigationGroup[] = React.useMemo(
    () => [
      {
        title: "Overview",
        homeUrl: "/dashboard",
        items: [
          {
            title: "Home",
            icon: Home,
            url: "/dashboard",
          },
          {
            title: "Organizations",
            icon: Building2,
            url: "/dashboard/orgs",
            submenuMode: "always" as const,
            isLoading: isLoadingOrgs,
            items: orgs.map((org) => ({
              title: org.name,
              url: `/${locale}/dashboard/orgs/${org.id}`,
              // Nested tenants under each org
              items: isLoadingTenants
                ? []
                : tenants
                    .filter((t) => t.organization_id === org.id)
                    .map((t) => ({
                      title: t.name,
                      url: `/${locale}/dashboard/orgs/${org.id}/platforms/${t.id}`,
                    })),
            })),
          },
          {
            title: "Team",
            icon: Users,
            url: "/dashboard/team",
          },
          {
            title: "Billing",
            icon: CreditCard,
            url: "/dashboard/billing",
          },
          {
            title: "Settings",
            icon: Settings,
            url: "/dashboard/settings",
          },
        ],
      },
      {
        title: "Support",
        homeUrl: "/dashboard/help",
        items: [
          {
            title: "Help",
            icon: HelpCircle,
            url: "/dashboard/help",
          },
        ],
      },
    ],
    [orgs, tenants, isLoadingOrgs, isLoadingTenants]
  );

  return (
    <Sidebar
      dir={locale === "ar" ? "rtl" : "ltr"}
      side={locale === "ar" ? "right" : "left"}
      collapsible="icon"
      className="overflow-hidden border-b-0 pt-2"
      {...props}
    >
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <Link href="/dashboard">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="!size-5"
                >
                  <path d="M5.636 5.636a9 9 0 1 0 12.728 12.728a9 9 0 0 0 -12.728 -12.728z" />
                  <path d="M16.243 7.757a6 6 0 0 0 -8.486 0" />
                </svg>
                <span className="text-base font-semibold">Acadry</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent
        className="scroll-container p-0"
        style={{ overscrollBehavior: "contain" }}
      >
        {groups.map((group) => (
          <NavMain key={group.title} group={group} />
        ))}
      </SidebarContent>

      <SidebarFooter className="overflow-x-hidden">
        <PlanUpgrade />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
