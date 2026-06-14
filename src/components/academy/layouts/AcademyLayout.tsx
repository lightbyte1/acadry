import { AcademySidebar } from "@/components/academy/layouts/AcademySidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ReactNode, type CSSProperties } from "react";

export default function AcademyLayout({ children }: { children: ReactNode }) {
  return (
    <main className="bg-sidebar fixed inset-0 flex flex-col">
      <div className="flex min-h-0 flex-1 flex-col md:py-2">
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
          <div className="mr-2 flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
            <div className="bg-background z-10 flex min-h-0 min-w-0 flex-1 flex-col md:rounded-xl md:shadow-sm">
              <div
                className="flex min-w-0 flex-1 flex-col overflow-y-auto"
                style={{ scrollbarGutter: "stable" } as CSSProperties}
              >
                <div className="flex flex-col gap-6 px-4 py-4 sm:px-8 sm:py-6 md:px-12">
                  {children}
                </div>
              </div>
            </div>
          </div>
        </SidebarProvider>
      </div>
    </main>
  );
}
