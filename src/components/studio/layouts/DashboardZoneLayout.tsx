// components/studio/layouts/DashboardZoneLayout.tsx
import StudioShell from "@/components/studio/layouts/StudioShell";
import { DashboardSidebar } from "@/components/studio/sidebars/DashboardSidebar";
import type { SidebarConfig } from "@/components/ui/nav-main";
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
      <DashboardSidebar config={config} />
      <StudioShell>{children}</StudioShell>
    </div>
  );
}
