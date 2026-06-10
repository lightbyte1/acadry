"use client";

import {
  BookOpen,
  ChevronsUpDown,
  ClipboardList,
  HelpCircle,
  Home,
  LogOut,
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
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { useAcademy } from "@/contexts/academy/AcademyContext";
import { signOut } from "@/lib/server/auth/signOut";
import { useLocale } from "next-intl";
import Link from "next/link";
import { useParams } from "next/navigation";

import { AvatarImageCircle } from "@/components/shared/Profile";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

function SidebarUserNav() {
  const params = useParams();
  const locale = typeof params.locale === "string" ? params.locale : undefined;
  const { user, profile } = useAcademy();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!profile || !user) return null;

  if (!mounted) {
    return (
      <SidebarMenuButton size="lg" disabled>
        <AvatarImageCircle profile={profile} />
        <div className="grid flex-1 text-left text-sm leading-tight">
          <span className="truncate font-semibold">
            {profile.full_name || "User"}
          </span>
        </div>
      </SidebarMenuButton>
    );
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <SidebarMenuButton size="lg">
          <AvatarImageCircle profile={profile} />
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium">
              {profile.full_name || "User"}
            </span>
          </div>
          <ChevronsUpDown />
        </SidebarMenuButton>
      </PopoverTrigger>
      <PopoverContent side="top" align="start" className="w-64">
        <div className="flex flex-col gap-2">
          <div className="flex items-start gap-3">
            <AvatarImageCircle profile={profile} size="md" />
            <div className="flex flex-col gap-1">
              <span className="pt-0! text-sm font-medium">
                {profile.full_name || "User"}
              </span>
              <small className="text-muted-foreground pt-0! text-xs">
                {user.email}
              </small>
            </div>
          </div>
          <SidebarSeparator />
          <Link
            href="/dashboard/settings"
            className="hover:bg-accent flex items-center gap-2 rounded-md px-2 py-1.5 text-sm"
          >
            <Settings className="size-4" />
            Settings
          </Link>
          <Link
            href="/dashboard/help"
            className="hover:bg-accent flex items-center gap-2 rounded-md px-2 py-1.5 text-sm"
          >
            <HelpCircle className="size-4" />
            Help
          </Link>
          <SidebarSeparator />
          <Button
            className="w-full border border-red-800 bg-red-900 text-red-400 hover:border-red-700 hover:bg-red-900 hover:text-red-600"
            onClick={() => signOut(locale)}
            size="sm"
          >
            <LogOut />
            Sign out
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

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
