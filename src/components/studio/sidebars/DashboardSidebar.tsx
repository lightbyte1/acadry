"use client";

import { NavMain, type SidebarConfig } from "@/components/ui/nav-main";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarInput,
} from "@/components/ui/sidebar";
import { StudioSearch } from "@/components/studio/layouts/StudioSearch";
import { usePathname } from "next/navigation";

export function DashboardSidebar({ config }: { config: SidebarConfig }) {
  const pathname = usePathname();
  const hasFooter = Boolean(config.footerGroups?.length || config.footer);

  return (
    <Sidebar collapsible="icon" dir="ltr" side="left">
      <SidebarHeader className="min-h-14 px-2 py-3">
        {config.header}
      </SidebarHeader>

      <SidebarContent
        className="gap-1 px-1"
        style={{ overscrollBehavior: "contain" }}
      >
        <div className="p-2">
          <StudioSearch groups={config.groups!} />
        </div>
        {config.content
          ? config.content
          : (config.groups ?? []).map((group, i) => (
              <NavMain
                key={`${group.title}-${i}`}
                group={group}
                pathname={pathname}
              />
            ))}
      </SidebarContent>

      {hasFooter && (
        <SidebarFooter className="border-sidebar-border gap-0 border-t px-1 py-2">
          {(config.footerGroups ?? []).map((group, i) => (
            <NavMain
              key={`${group.title}-${i}`}
              group={group}
              pathname={pathname}
            />
          ))}
          {config.footer}
        </SidebarFooter>
      )}

      <SidebarRail />
    </Sidebar>
  );
}
