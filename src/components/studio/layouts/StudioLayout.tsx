"use client";

import { useRouteType } from "@/hooks/shared/useRouteType";
import { usePathname } from "next/navigation";
import { ReactNode, type CSSProperties } from "react";
import { SidebarProvider } from "../../ui/sidebar";
import { DashboardOverviewSidebar } from "../DashboardOverviewSidebar";
import StudioHeader from "../StudioHeader";
import { StudioSidebar } from "../StudioSidebar";

export default function StudioLayout({ children }: { children: ReactNode }) {
  const routeType = useRouteType();
  const path = usePathname();

  const Sidebar =
    routeType === "tenant" ? StudioSidebar : DashboardOverviewSidebar;
  console.log(routeType);

  const isCreationPage = path.endsWith("/new");

  return isCreationPage ? (
    children
  ) : (
    <main className="bg-sidebar fixed inset-0 flex flex-col overflow-hidden md:pb-4">
      <SidebarProvider
        className="min-h-0 flex-1"
        style={
          {
            "--sidebar-width": "16rem",
            "--sidebar-width-icon": "4rem",
          } as CSSProperties
        }
      >
        <Sidebar />
        <div className="flex w-full flex-col">
          <StudioHeader />
          {/* Outer bg-background — stable, never scrolls */}
          <div className="bg-background mr-4 flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto border md:rounded-[2rem] md:shadow-sm">
            <div className="container pt-2">
              {/* Inner content — sole scroll container, scrollbar inside bg-background */}
              <div className="flex flex-1 flex-col">
                <div className="flex flex-1 flex-col gap-6 px-4 py-4 sm:py-6">
                  {children}
                </div>
              </div>
            </div>
          </div>
        </div>
      </SidebarProvider>
    </main>
  );
}
