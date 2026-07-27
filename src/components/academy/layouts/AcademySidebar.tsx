"use client";

import { BookOpen, ClipboardList, MessageSquare, Video } from "lucide-react";
import * as React from "react";

import AskAiTutor from "@/components/academy/courses/AskAiTutor";
import { HomeSmileLinearIcon } from "@/components/icons/solar-home-smile-linear";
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
import { useLocale } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import Link from "next/link";

export function AcademySidebar(props: React.ComponentProps<typeof Sidebar>) {
  const locale = useLocale();
  const pathname = usePathname();

  const groups: NavigationGroup[] = React.useMemo(
    () => [
      {
        title: "Main Menu",
        homeUrl: "/dashboard",
        items: [
          {
            title: "Home",
            icon: <HomeSmileLinearIcon />,
            url: "/dashboard",
            exactMatch: true,
          },
          {
            title: "Courses",
            icon: <BookOpen />,
            url: "/dashboard/courses",
          },
          {
            title: "Assignments",
            icon: <ClipboardList />,
            url: "/dashboard/assignments",
          },
          {
            title: "Live Sessions",
            icon: <Video />,
            url: "/dashboard/live-sessions",
          },
          {
            title: "Messages",
            icon: <MessageSquare />,
            url: "/dashboard/messages",
          },
        ],
      },
      {
        title: "Learning Tools",
        homeUrl: "/dashboard/tools",
        items: [
          {
            title: "Flashcards",
            icon: <ClipboardList />,
            url: "/dashboard/flashcards",
          },
          {
            title: "Practice",
            icon: <Video />,
            url: "/dashboard/practice",
          },
          {
            title: "Notes",
            icon: <BookOpen />,
            url: "/dashboard/notes",
          },
        ],
      },
      {
        title: "Settings & More",
        homeUrl: "/dashboard/settings",
        items: [
          {
            title: "Settings",
            icon: <ClipboardList />,
            url: "/dashboard/settings",
          },
          {
            title: "Support",
            icon: <MessageSquare />,
            url: "/dashboard/support",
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
      className="bg-foreground! overflow-hidden border-r-0 pt-0!"
      {...props}
    >
      <div className="flex h-full flex-col justify-between">
        <SidebarHeader className="px-4 pt-8 pb-6">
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
          className="scroll-container flex-1 p-0"
          style={{ overscrollBehavior: "contain" }}
        >
          {groups.map((group) => (
            <NavMain key={group.title} group={group} buttonSize="default" pathname={pathname} />
          ))}
        </SidebarContent>

        <SidebarFooter className="pb-2">
          <AskAiTutor />
        </SidebarFooter>
      </div>

      <SidebarRail />
    </Sidebar>
  );
}
