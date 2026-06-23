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

import { NavMain, type NavigationGroup } from "@/components/ui/nav-main";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { useOrgTenantById } from "@/hooks/queries/tenants";
import { Link } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import { useParams } from "next/navigation";
import PlanUpgrade from "../shared/PlanUpgrade";

export function StudioSidebar(props: React.ComponentProps<typeof Sidebar>) {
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
      {...props}
    >
      <SidebarHeader className="px-4 pt-6 pb-2">
        <SidebarMenu>
          <SidebarMenuItem className="flex w-full items-center justify-between">
            <Link href="/dashboard" className="flex items-center gap-3">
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
              <span className="text-base font-semibold transition-opacity duration-200 ease-linear group-data-[collapsible=icon]:opacity-0">
                Acadry
              </span>
            </Link>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent
        className="scroll-container"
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
