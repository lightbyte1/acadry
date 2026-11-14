"use client";

import { NavMain, type SidebarConfig } from "@/components/ui/nav-main";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import { usePathname } from "next/navigation";

export function DashboardSidebar({ config }: { config: SidebarConfig }) {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon" dir="ltr" side="left">
      <SidebarHeader className="">{config.header}</SidebarHeader>
      <SidebarContent
        className="scroll-container"
        style={{ overscrollBehavior: "contain" }}
      >
        {config.content
          ? config.content
          : (config.groups ?? []).map((group) => (
              <NavMain key={group.title} group={group} pathname={pathname} />
            ))}
      </SidebarContent>
      {config.footer && <SidebarFooter>{config.footer}</SidebarFooter>}
      <SidebarRail />
    </Sidebar>
  );
}
