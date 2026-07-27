import StudioHeader from "@/components/studio/layouts/StudioHeader";
import { ReactNode } from "react";

export default function StudioShell({ children }: { children: ReactNode }) {
  return (
    <main className="bg-sidebar flex min-h-screen flex-1 flex-col overflow-hidden">
      <div className="flex w-full flex-col">
        <div className="bg-background flex min-h-screen w-full min-w-0 flex-1 flex-col overflow-y-auto border md:rounded-l-[2rem] md:shadow-sm">
          <StudioHeader />
          <div className="container pt-2">
            <div className="flex flex-1 flex-col">
              <div className="flex flex-1 flex-col gap-6 py-4 sm:py-6">
                {children}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
