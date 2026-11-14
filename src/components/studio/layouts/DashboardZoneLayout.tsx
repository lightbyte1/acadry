import StudioShell from "@/components/studio/layouts/StudioShell";
import { DashboardSidebar } from "@/components/studio/sidebars/DashboardSidebar";
import type { SidebarConfig } from "@/components/ui/nav-main";
import { SidebarProvider } from "@/components/ui/sidebar";
import type { ReactNode } from "react";

export function DashboardZoneLayout({
  config,
  children,
}: {
  config: SidebarConfig;
  children: ReactNode;
}) {
  return (
    <div className="flex w-full">
      <SidebarProvider style={{ ...config.styles }}>
        <DashboardSidebar config={config} />
        <StudioShell>{children}</StudioShell>
      </SidebarProvider>
    </div>
  );
}
