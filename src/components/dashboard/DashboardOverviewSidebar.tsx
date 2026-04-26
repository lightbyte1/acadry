"use client";

import {
  Building2,
  BuildingIcon,
  Calendar,
  CircleQuestionMark,
  CreditCard,
  Home,
  Settings,
  Users,
} from "lucide-react";
import * as React from "react";

import { NavMain, type NavigationGroup } from "@/components/dashboard/nav-main";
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

export type SidebarGroup = NavigationGroup;

export interface DashboardOverviewSidebarProps extends React.ComponentProps<
  typeof Sidebar
> {
  groups?: SidebarGroup[];
  teams?: {
    name: string;
    logo: React.ElementType;
    plan: string;
    url: string;
  }[];
}

export function DashboardOverviewSidebar({
  groups: customGroups,
  ...props
}: DashboardOverviewSidebarProps) {
  const { user } = useDashboard();
  const { data: orgs = [], isLoading: isLoadingOrgs } = useUserOrganizations(
    user?.id
  );
  const { data: tenants = [], isLoading: isLoadingTenants } = useUserTenants(
    user?.id
  );
  const locale = useLocale();

  console.log(isLoadingOrgs, isLoadingTenants);

  // Build navigation groups dynamically based on fetched data
  const groups: SidebarGroup[] = React.useMemo(() => {
    if (customGroups) {
      return customGroups;
    }

    // Build organizations submenu items
    const organizationItems =
      orgs && orgs.length > 0
        ? orgs.map((org) => ({
            title: org.name,
            url: `/dashboard/orgs/${org.id}`,
          }))
        : [];

    // Build tenants (platforms) submenu items
    const tenantItems =
      tenants && tenants.length > 0
        ? tenants.map((tenant) => ({
            title: tenant.name,
            url: `/dashboard/platforms/${tenant.id}`,
          }))
        : [];

    return [
      {
        title: "Overview",
        homdUrl: "/dashboard",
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
            submenuMode: "always",
            items: organizationItems,
            isLoading: isLoadingOrgs,
          },
          {
            title: "Team",
            icon: Users,
            url: "/team",
          },
          {
            title: "Billing",
            icon: CreditCard,
            url: "/billing",
          },
          {
            title: "Calendar",
            icon: Calendar,
            url: "/calendar",
          },
          {
            title: "Settings",
            icon: Settings,
            url: "/settings",
          },
        ],
      },
      {
        title: "Platforms",
        homeUrl: "/platforms",
        collapsedAggregate: {
          title: "Platforms",
          icon: BuildingIcon,
        },
        items: [
          {
            title: "Platforms",
            icon: BuildingIcon,
            url: "/platforms",
            submenuMode: "always",
            items: tenantItems,
            isLoading: isLoadingTenants,
          },
        ],
      },
      {
        title: "Support",
        homeUrl: "/support",
        items: [
          {
            title: "Help",
            icon: CircleQuestionMark,
            url: "/help",
          },
        ],
      },
    ];
  }, [customGroups, orgs, tenants, isLoadingOrgs, isLoadingTenants]);
  return (
    <Sidebar
      dir={locale === "ar" ? "rtl" : "ltr"}
      side={locale === "ar" ? "right" : "left"}
      collapsible="icon"
      className="overflow-hidden border-b-0 pt-2"
      {...props}
    >
      {/* <SidebarHeader className=" justify-center flex items-center">
        <TeamSwitcher teams={teams} />
      </SidebarHeader> */}

      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <Link href="#">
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
                  className="tabler-icon tabler-icon-inner-shadow-top !size-5"
                >
                  <path d="M5.636 5.636a9 9 0 1 0 12.728 12.728a9 9 0 0 0 -12.728 -12.728z"></path>
                  <path d="M16.243 7.757a6 6 0 0 0 -8.486 0"></path>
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
        {groups.map((group, index) => (
          <NavMain key={index} group={group} />
        ))}
      </SidebarContent>

      <SidebarFooter className="overflow-x-hidden">
        <PlanUpgrade />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
