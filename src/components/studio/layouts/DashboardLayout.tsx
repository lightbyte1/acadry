"use client";

import { useRouteType } from "@/hooks/shared/useRouteType";
import { usePathname } from "next/navigation";
import { ReactNode, type CSSProperties } from "react";
import { SidebarProvider } from "../../ui/sidebar";
import DashboardHeader from "../DashboardHeader";
import { DashboardOverviewSidebar } from "../DashboardOverviewSidebar";
import { DashboardTenantSidebar } from "../DashboardTenantSidebar";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const routeType = useRouteType();
  const path = usePathname();

  const SidebarComponent =
    routeType === "tenant" ? DashboardTenantSidebar : DashboardOverviewSidebar;

  const isCreationPage = path.endsWith("/new");

  return isCreationPage ? (
    children
  ) : (
    <main className="bg-sidebar flex h-screen flex-col overflow-hidden p-0 md:py-2 md:pr-2 rtl:md:pl-2">
      <SidebarProvider className="min-h-0 flex-1" style={{"--sidebar-width-icon": "3.5rem"} as CSSProperties}>
        <SidebarComponent />
        <div className="rounded-0 bg-background z-10 flex min-h-0 min-w-0 flex-1 flex-col shadow-sm md:rounded-xl">
          <DashboardHeader />
          <div className="min-h-0 flex-1 overflow-y-auto" style={{ scrollbarGutter: "stable" }}>{children}</div>
        </div>
      </SidebarProvider>
    </main>
  );
}
