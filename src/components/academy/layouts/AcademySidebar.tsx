"use client";

import {
  BookOpen,
  ClipboardList,
  HelpCircle,
  Home,
  MessageSquare,
  Settings,
  Video,
} from "lucide-react";
import * as React from "react";

import { NavMain, type NavigationGroup } from "@/components/ui/nav-main";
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
import { SidebarUserNav } from "@/components/shared/Profile";
import { useLocale } from "next-intl";
import Link from "next/link";

export function AcademySidebar(props: React.ComponentProps<typeof Sidebar>) {
  const locale = useLocale();

  const groups: NavigationGroup[] = React.useMemo(
    () => [
      {
        title: "Main",
        homeUrl: "/dashboard",
        items: [
          {
            title: "Home",
            icon: Home,
            url: "/dashboard",
          },
          {
            title: "Courses",
            icon: BookOpen,
            url: "/dashboard/courses",
          },
          {
            title: "Assignments",
            icon: ClipboardList,
            url: "/dashboard/assignments",
          },
          {
            title: "Live Sessions",
            icon: Video,
            url: "/dashboard/live-sessions",
          },
          {
            title: "Messages",
            icon: MessageSquare,
            url: "/dashboard/messages",
          },
        ],
      },
      {
        title: "Settings",
        homeUrl: "/dashboard/settings",
        items: [
          {
            title: "Settings",
            icon: Settings,
            url: "/dashboard/settings",
          },
          {
            title: "Help",
            icon: HelpCircle,
            url: "/dashboard/help",
          },
        ],
      },
    ],
    []
  );

  return (
    <Sidebar
      dir={locale === "ar" ? "rtl" : "ltr"}
      side={locale === "ar" ? "right" : "left"}
      collapsible="icon"
      className="overflow-hidden border-b-0 pt-0!"
      {...props}
    >
      <div className="flex h-full flex-col justify-between">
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
          className="scroll-container flex-1 p-0"
          style={{ overscrollBehavior: "contain" }}
        >
          {groups.map((group) => (
            <NavMain key={group.title} group={group} />
          ))}
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarUserNav />
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </div>

      <SidebarRail />
    </Sidebar>
  );
}
