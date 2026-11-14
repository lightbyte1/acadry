import StudioHeader from "@/components/studio/layouts/StudioHeader";
import { ReactNode } from "react";

export default function StudioShell({ children }: { children: ReactNode }) {
  return (
    <main className="bg-sidebar flex h-svh min-w-0 flex-1 overflow-hidden">
      <div className="bg-background flex h-full w-full min-w-0 flex-1 flex-col overflow-hidden border md:rounded-l-[1rem] md:shadow-sm">
        <StudioHeader />
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain">
          <div className="flex min-h-0 w-full flex-1 flex-col px-4 sm:px-6 lg:px-8">
            <div className="flex min-h-0 flex-1 flex-col gap-6 py-4 sm:py-6">
              {children}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
