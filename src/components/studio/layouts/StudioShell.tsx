import StudioHeader from "@/components/studio/layouts/StudioHeader";
import { StudioHeaderSlotProvider } from "@/components/studio/layouts/StudioHeaderSlot";
import type { ReactNode } from "react";

/**
 * The frame around every studio page: header on top, scrollable content below.
 *
 * - `header` swaps the whole header per zone (tenant, org, course editor…).
 *   Defaults to <StudioHeader />.
 * - Pages can add actions to whatever header is rendered with
 *   <StudioHeaderActions> as long as that header renders <StudioHeaderSlot />.
 */
export default function StudioShell({
  children,
  header,
}: {
  children: ReactNode;
  header?: ReactNode;
}) {
  return (
    <StudioHeaderSlotProvider>
      <main className="bg-background flex h-svh min-w-0 flex-1 overflow-hidden">
        <div className="flex h-full w-full min-w-0 flex-1 flex-col overflow-hidden">
          {header ?? <StudioHeader />}

          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain">
            <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-10 lg:pt-8 lg:pb-16">
              {children}
            </div>
          </div>
        </div>
      </main>
    </StudioHeaderSlotProvider>
  );
}
