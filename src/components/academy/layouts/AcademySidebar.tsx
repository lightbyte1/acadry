"use client";

import {
  BookOpen,
  ClipboardList,
  Home,
  MessageSquare,
  Settings,
  Video,
} from "lucide-react";
import * as React from "react";

import { NavItem } from "@/components/tenant/nav-main";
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
import { Link } from "@/i18n/navigation";
import { useLocale } from "next-intl";

export function TenantSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const locale = useLocale();
  const base = ``;
  const isActive = false;

  const links = React.useMemo(
    () => [
      {
        title: "Home",
        icon: Home,
        url: base,
      },
      {
        title: "Courses",
        icon: BookOpen,
        url: `${base}/courses`,
      },
      {
        title: "Assignments",
        icon: ClipboardList,
        url: `${base}/assignments`,
      },
      {
        title: "Live Sessions",
        icon: Video,
        url: `${base}/live-sessions`,
      },
      {
        title: "Messages",
        icon: MessageSquare,
        url: `${base}/messages`,
      },
      {
        title: "Settings",
        icon: Settings,
        url: `${base}/settings`,
      },
    ],
    [base]
  );

  return (
    <Sidebar
      dir={locale === "ar" ? "rtl" : "ltr"}
      side={locale === "ar" ? "right" : "left"}
      collapsible="icon"
      className="pl-2` overflow-hidden border-b-0 pt-2"
      {...props}
    >
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild className="px-4 py-5">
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
        className="scroll-container px-2"
        style={{ overscrollBehavior: "contain" }}
      >
        {links.map((link) => (
          <NavItem
            item={link}
            key={link.url}
            className="flex items-center gap-4 px-4 py-5"
          />
        ))}
      </SidebarContent>

      <SidebarFooter className="overflow-x-hidden"></SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
