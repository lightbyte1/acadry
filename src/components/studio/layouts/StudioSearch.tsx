"use client";

import { Search } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import type { NavigationGroup } from "@/components/ui/nav-main";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useRouter } from "@/i18n/navigation";

export type StudioSearchAction = {
  id: string;
  label: string;
  icon?: ReactNode;
  keywords?: string[];
  href?: string;
  onSelect?: () => void;
};

type SearchEntry = {
  url: string;
  title: string;
  group: string;
  icon: ReactNode;
  keywords?: string[];
  comingSoon?: boolean;
};

/**
 * Sidebar search field + centered command dialog.
 *
 * - Opens with Ctrl+K / Cmd+K from anywhere in the studio, or by clicking the field.
 * - Searches every page in the sidebar groups (including sub-items), so it never
 *   drifts from the navigation. Pages flagged `comingSoon` show as disabled.
 * - `quickActions` adds an "Actions" group on top (e.g. "Create course").
 *
 * Later you can add async groups (courses, students) next to the page groups:
 * debounce the input value with a controlled <CommandInput value onValueChange>
 * and render the results in another <CommandGroup>.
 */
export function StudioSearch({
  groups,
  quickActions = [],
}: {
  groups: NavigationGroup[];
  quickActions?: StudioSearchAction[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isMac, setIsMac] = useState(false);

  // Detect after mount so server and client markup match
  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/.test(navigator.userAgent));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const entries = useMemo(() => {
    const byGroup = new Map<string, SearchEntry[]>();
    for (const group of groups) {
      const heading = group.title || "Platform";
      const list = byGroup.get(heading) ?? [];
      for (const item of group.items) {
        list.push({
          url: item.url,
          title: item.title,
          group: heading,
          icon: item.icon,
          keywords: item.keywords,
        });
        for (const sub of item.subItems ?? []) {
          list.push({
            url: sub.url,
            title: `${item.title} / ${sub.title}`,
            group: heading,
            icon: item.icon,
            keywords: item.keywords,
          });
        }
      }
      byGroup.set(heading, list);
    }
    return [...byGroup.entries()];
  }, [groups]);

  const run = useCallback((fn: () => void) => {
    setOpen(false);
    fn();
  }, []);

  const shortcut = isMac ? "⌘K" : "Ctrl K";

  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            tooltip="Search"
            onClick={() => setOpen(true)}
            className="border-sidebar-border bg-background text-muted-foreground hover:bg-sidebar-accent h-8 border text-[13px] shadow-none"
          >
            <Search />
            <span>Search</span>
            <kbd className="text-muted-foreground ml-auto font-sans text-xs group-data-[collapsible=icon]:hidden">
              {shortcut}
            </kbd>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Search"
        description="Jump to a page or run an action"
        className="sm:max-w-xl"
      >
        <CommandInput placeholder="Search pages and actions…" />

        <CommandList className="max-h-[360px]">
          <CommandEmpty>No results found.</CommandEmpty>

          {quickActions.length > 0 && (
            <>
              <CommandGroup heading="Actions">
                {quickActions.map((action) => (
                  <CommandItem
                    key={action.id}
                    value={action.label}
                    keywords={action.keywords}
                    onSelect={() =>
                      run(() =>
                        action.href
                          ? router.push(action.href)
                          : action.onSelect?.()
                      )
                    }
                  >
                    {action.icon}
                    <span>{action.label}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
              <CommandSeparator />
            </>
          )}

          {entries.map(([heading, items], i) => (
            <div key={heading}>
              {i > 0 && <CommandSeparator />}
              <CommandGroup heading={heading}>
                {items.map((entry) => (
                  <CommandItem
                    key={entry.url}
                    value={`${entry.title} ${entry.group}`}
                    keywords={entry.keywords}
                    disabled={entry.comingSoon}
                    onSelect={() => run(() => router.push(entry.url))}
                  >
                    {entry.icon}
                    <span>{entry.title}</span>
                    {entry.comingSoon && (
                      <CommandShortcut>Soon</CommandShortcut>
                    )}
                  </CommandItem>
                ))}
              </CommandGroup>
            </div>
          ))}
        </CommandList>

        <div className="text-muted-foreground flex items-center justify-between border-t px-4 py-3 text-xs">
          <span>Search pages and actions</span>
          <span className="flex items-center gap-4">
            <span>↑↓ navigate</span>
            <span>↵ open</span>
            <span>esc close</span>
          </span>
        </div>
      </CommandDialog>
    </>
  );
}
