"use client";

import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@/i18n/navigation";

// ── Types ────────────────────────────────────────────────

export type NavigationSubItem = {
  title: string;
  url: string;
};

export type NavigationItem = {
  title: string;
  icon: ReactNode;
  url: string;
  exactMatch?: boolean;
  badge?: string;
  /** Static subitems. Ignored if `subContent` is set. */
  subItems?: NavigationSubItem[];
  /** Custom subitem content — e.g. a client component with its own fetch + loading state. Takes precedence over `subItems`. */
  subContent?: ReactNode;
  /** Hide subContent/subItems behind a chevron toggle. Default: always visible. */
  collapsible?: boolean;
};

export type NavigationGroup = {
  title: string;
  items: NavigationItem[];
};

// components/ui/nav-main.tsx (add this)
export type SidebarConfig = {
  header?: ReactNode;
  groups: NavigationGroup[];
};

// ── Active-state ─────────────────────────────────────────

function isActive(pathname: string, url: string, exactMatch = false): boolean {
  if (pathname === url) return true;
  if (exactMatch) return false;
  return pathname.startsWith(url.endsWith("/") ? url : `${url}/`);
}

// ── Static subitem list (used when subItems is given) ────

function NavSubItems({
  items,
  pathname,
}: {
  items: NavigationSubItem[];
  pathname: string;
}) {
  if (items.length === 0) return null;

  return (
    <SidebarMenuSub>
      {items.map((item) => (
        <SidebarMenuSubItem key={item.url}>
          <SidebarMenuSubButton asChild isActive={isActive(pathname, item.url)}>
            <Link href={item.url}>
              <span className="truncate">{item.title}</span>
            </Link>
          </SidebarMenuSubButton>
        </SidebarMenuSubItem>
      ))}
    </SidebarMenuSub>
  );
}

// Shared skeleton — reuse this in any custom subContent component
// (OrgsSubItems, CoursesSubItems, whatever comes next) instead of
// re-writing skeleton markup per-feature.
export function NavSubItemsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <SidebarMenuSub>
      {Array.from({ length: count }).map((_, i) => (
        <SidebarMenuSubItem key={i}>
          <Skeleton className="h-6 w-full rounded-md" />
        </SidebarMenuSubItem>
      ))}
    </SidebarMenuSub>
  );
}

// ── Single item — one label builder, three exhaustive shapes ──

function NavItem({
  item,
  pathname,
}: {
  item: NavigationItem;
  pathname: string;
}) {
  const active = isActive(pathname, item.url, item.exactMatch);
  const subContent =
    item.subContent ??
    (item.subItems ? (
      <NavSubItems items={item.subItems} pathname={pathname} />
    ) : null);

  const label = (
    <>
      {item.icon}
      <span>{item.title}</span>
      {item.badge && (
        <Badge
          variant="outline"
          className="text-muted-foreground ml-auto h-4 px-1.5 py-0 text-[10px] font-normal"
        >
          {item.badge}
        </Badge>
      )}
    </>
  );

  // 1. Plain link — no subitems at all
  if (!subContent) {
    return (
      <SidebarMenuItem>
        <SidebarMenuButton asChild isActive={active} tooltip={item.title}>
          <Link href={item.url}>{label}</Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  }

  // 2. Always-expanded — link still navigates, subContent sits underneath
  if (!item.collapsible) {
    return (
      <SidebarMenuItem>
        <SidebarMenuButton asChild isActive={active} tooltip={item.title}>
          <Link href={item.url}>{label}</Link>
        </SidebarMenuButton>
        {subContent}
      </SidebarMenuItem>
    );
  }

  // 3. Collapsible — chevron toggle, hidden by default
  return (
    <Collapsible asChild defaultOpen={active} className="group/collapsible">
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton isActive={active} tooltip={item.title}>
            {label}
            <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>{subContent}</CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  );
}

// ── Group ────────────────────────────────────────────────

export function NavMain({
  group,
  pathname,
}: {
  group: NavigationGroup;
  pathname: string;
}) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
      <SidebarMenu className="flex flex-col space-y-0.5">
        {group.items.map((item) => (
          <NavItem key={item.url} item={item} pathname={pathname} />
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
