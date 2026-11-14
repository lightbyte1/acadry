import { useEffect, useMemo } from "react";
import { create } from "zustand";

export interface StudioBreadcrumbSegment {
  label: string;
  /** Absolute path; omit for the current (last) segment. */
  href?: string;
}

interface StudioBreadcrumbsState {
  /**
   * Registration key → JSON.stringify(segments). Entries are stored as
   * strings so re-registering identical content is a primitive compare
   * and never triggers a state change (no render loops).
   */
  entries: Record<string, string>;
  /** Derived from entries; stable identity unless content changes. */
  segments: StudioBreadcrumbSegment[];
  register: (key: string, segmentsJson: string) => void;
  unregister: (key: string) => void;
}

function deriveSegments(
  entries: Record<string, string>
): StudioBreadcrumbSegment[] {
  return Object.values(entries).map(
    (json) => JSON.parse(json) as StudioBreadcrumbSegment[]
  ).flat();
}

/**
 * Lets nested pages (e.g. the lesson editor) inject breadcrumb segments
 * into the single breadcrumb rendered by StudioHeader. Layout-owned —
 * no second breadcrumb is ever rendered.
 */
export const useStudioBreadcrumbsStore = create<StudioBreadcrumbsState>()(
  (set) => ({
    entries: {},
    segments: [],

    register: (key, segmentsJson) =>
      set((state) => {
        if (state.entries[key] === segmentsJson) return state;
        const entries = { ...state.entries, [key]: segmentsJson };
        return { entries, segments: deriveSegments(entries) };
      }),

    unregister: (key) =>
      set((state) => {
        if (!(key in state.entries)) return state;
        const { [key]: _removed, ...rest } = state.entries;
        return { entries: rest, segments: deriveSegments(rest) };
      }),
  })
);

/**
 * Register breadcrumb segments for the lifetime of the calling component.
 * `deps` must include everything that should re-register (e.g. titles).
 */
export function useRegisterStudioBreadcrumbs(
  segments: StudioBreadcrumbSegment[],
  // eslint-disable-next-line react-hooks/exhaustive-deps
  deps: React.DependencyList
) {
  const register = useStudioBreadcrumbsStore((s) => s.register);
  const unregister = useStudioBreadcrumbsStore((s) => s.unregister);
  const key = useMemo(() => Math.random().toString(36).slice(2), []);
  const serialized = JSON.stringify(segments);

  useEffect(() => {
    register(key, serialized);
    return () => unregister(key);
  }, [key, serialized, register, unregister]);
}
