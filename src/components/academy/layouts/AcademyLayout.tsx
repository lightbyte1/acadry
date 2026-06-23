import AcademyHeader from "@/components/academy/layouts/AcademyHeader";
import { AcademySidebar } from "@/components/academy/layouts/AcademySidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ReactNode, type CSSProperties } from "react";

export default function AcademyLayout({ children }: { children: ReactNode }) {
  return (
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
        <AcademySidebar />
        <div className="flex w-full flex-col">
          <AcademyHeader />
          {/* Outer bg-background — stable, never scrolls */}
          <div className="bg-background flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto border md:mx-6 md:rounded-[2rem] md:shadow-sm">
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
