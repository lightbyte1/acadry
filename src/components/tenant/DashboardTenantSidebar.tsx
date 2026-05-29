"use client";

import {
  BookOpen,
  CircleQuestionMark,
  CreditCard,
  LayoutDashboard,
  Palette,
  Settings,
  Users,
} from "lucide-react";
import * as React from "react";

import { NavMain, type NavigationGroup } from "@/components/tenant/nav-main";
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
import { useOrgTenantById } from "@/hooks/queries/tenants";
import { useLocale } from "next-intl";
import Link from "next/link";
import { useParams } from "next/navigation";
import PlanUpgrade from "../shared/PlanUpgrade";

export function DashboardTenantSidebar(
  props: React.ComponentProps<typeof Sidebar>
) {
  const { tenantId, orgId } = useParams<{
    tenantId: string;
    orgId: string;
  }>();
  const locale = useLocale();

  const { data: tenant, isLoading } = useOrgTenantById(tenantId);

  const base = `/dashboard/orgs/${orgId}/platforms/${tenantId}`;

  const groups: NavigationGroup[] = React.useMemo(
    () => [
      {
        title: "Platform",
        homeUrl: base,
        items: [
          {
            title: "Overview",
            icon: LayoutDashboard,
            url: base,
          },
          {
            title: "Courses",
            icon: BookOpen,
            url: `${base}/courses`,
            badge: "Soon",
          },
          {
            title: "Students",
            icon: Users,
            url: `${base}/students`,
            badge: "Soon",
          },
          {
            title: "Payments",
            icon: CreditCard,
            url: `${base}/payments`,
            badge: "Soon",
          },
          {
            title: "Appearance",
            icon: Palette,
            url: `${base}/appearance`,
            badge: "Soon",
          },
          {
            title: "Settings",
            icon: Settings,
            url: `${base}/settings`,
            badge: "Soon",
          },
        ],
      },
      {
        title: "Support",
        homeUrl: `${base}/help`,
        items: [
          {
            title: "Help",
            icon: CircleQuestionMark,
            url: `${base}/help`,
            badge: "Soon",
          },
        ],
      },
    ],
    [base]
  );

  return (
    <Sidebar
      dir={locale === "ar" ? "rtl" : "ltr"}
      side={locale === "ar" ? "right" : "left"}
      collapsible="icon"
      className="flex! h-full flex-1! flex-col! justify-between! overflow-hidden border-b-0 pt-2"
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
        className="scroll-container min-h-fit grow-0 p-0"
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
