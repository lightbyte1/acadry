// components/studio/sidebars/DashboardSidebar.tsx
"use client";

import PlanUpgrade from "@/components/shared/PlanUpgrade";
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
      <SidebarHeader className="px-2 pt-4 pb-2">{config.header}</SidebarHeader>
      <SidebarContent
        className="scroll-container"
        style={{ overscrollBehavior: "contain" }}
      >
        {config.groups.map((group) => (
          <NavMain key={group.title} group={group} pathname={pathname} />
        ))}
      </SidebarContent>
      <SidebarFooter className="overflow-x-hidden">
        <PlanUpgrade />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
