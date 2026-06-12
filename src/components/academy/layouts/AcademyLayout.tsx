import AcademyHeader from "@/components/academy/layouts/AcademyHeader";
import { AcademySidebar } from "@/components/academy/layouts/AcademySidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ReactNode } from "react";

export default function AcademyLayout({ children }: { children: ReactNode }) {
  return (
    <main className="bg-sidebar flex h-screen flex-col overflow-hidden p-0 md:py-2 md:pr-2 rtl:md:pl-2">
      <SidebarProvider
        className="min-h-0 flex-1"
        mobileWidth="24rem"
        iconWidth="3.5rem"
      >
        <AcademySidebar />
        <div
          className="rounded-0 bg-background z-10 flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto shadow-sm md:rounded-xl"
          style={{ scrollbarGutter: "stable" }}
        >
          <div className="container mx-auto grid auto-rows-auto gap-6 py-4 sm:p-8 sm:px-12">
            <div className="col-span-full py-4">
              <AcademyHeader />
            </div>
            {children}
          </div>
        </div>
      </SidebarProvider>
    </main>
  );
}
