"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils";

/**
 * Header slot — lets any page put actions into the studio header without the
 * header knowing about that page.
 *
 *   // in StudioShell
 *   <StudioHeaderSlotProvider> … <StudioHeader /> … {children} … </StudioHeaderSlotProvider>
 *
 *   // in StudioHeader (or any custom header)
 *   <StudioHeaderSlot />
 *
 *   // in a page, e.g. the lesson editor
 *   <StudioHeaderActions>
 *     <Button onClick={save}>Save changes</Button>
 *   </StudioHeaderActions>
 *
 * The actions mount while the page is mounted and disappear on navigation.
 */

type SlotContextValue = {
  node: HTMLElement | null;
  setNode: (node: HTMLElement | null) => void;
};

const SlotContext = createContext<SlotContextValue | null>(null);

export function StudioHeaderSlotProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [node, setNode] = useState<HTMLElement | null>(null);
  const value = useMemo(() => ({ node, setNode }), [node]);
  return <SlotContext.Provider value={value}>{children}</SlotContext.Provider>;
}

function useSlot() {
  const ctx = useContext(SlotContext);
  if (!ctx) {
    throw new Error(
      "StudioHeaderSlot/StudioHeaderActions must be used inside <StudioHeaderSlotProvider>."
    );
  }
  return ctx;
}

/** Where the actions render. Hidden automatically while empty. */
export function StudioHeaderSlot({ className }: { className?: string }) {
  const { setNode } = useSlot();
  return (
    <div
      ref={setNode}
      className={cn("flex items-center gap-2 empty:hidden", className)}
    />
  );
}

/** Render this from any page to add actions to the header. */
export function StudioHeaderActions({ children }: { children: ReactNode }) {
  const { node } = useSlot();
  if (!node) return null;
  return createPortal(children, node);
}
