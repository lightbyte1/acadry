"use client";

import { ChevronRight, type LucideIcon } from "lucide-react";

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
  useSidebar,
} from "@/components/ui/sidebar";
import { usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Skeleton } from "../ui/skeleton";

export type NavigationSubItem = {
  title: string;
  url: string;
  items?: NavigationSubItem[];
};

export type NavigationItem = {
  title: string;
  icon: LucideIcon;
  url: string;
  exactMatch?: boolean;
  submenuMode?: "always" | "collapsible";
  items?: NavigationSubItem[];
  isLoading?: boolean;
  badge?: string;
};

export type NavigationGroup = {
  title: string;
  homeUrl: string;
  items: NavigationItem[];
};

function isActive(pathname: string, url: string, exactMatch = false): boolean {
  if (pathname === url) return true;
  if (exactMatch) return false;
  const urlSegments = url.split("/").filter(Boolean);
  const pathSegments = pathname.split("/").filter(Boolean);
  if (pathSegments.length <= urlSegments.length) return false;
  return urlSegments.every((seg, i) => pathSegments[i] === seg);
}

function SubItems({
  items,
  isLoading,
}: {
  items: NavigationSubItem[];
  isLoading?: boolean;
}) {
  const pathname = usePathname();

  if (isLoading) {
    return (
      <SidebarMenuSub className="flex flex-col gap-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <SidebarMenuSubItem key={i}>
            <Skeleton className="h-6 w-full" />
          </SidebarMenuSubItem>
        ))}
      </SidebarMenuSub>
    );
  }

  if (items.length === 0) return null;

  return (
    <SidebarMenuSub>
      {items.map((item) => (
        <SidebarMenuSubItem key={item.url}>
          <SidebarMenuSubButton asChild isActive={isActive(pathname, item.url)}>
            <Link href={item.url}>
              <span>{item.title}</span>
            </Link>
          </SidebarMenuSubButton>
          {item.items && item.items.length > 0 && (
            <SubItems items={item.items} />
          )}
        </SidebarMenuSubItem>
      ))}
    </SidebarMenuSub>
  );
}

export function NavItem({
  item,
  className,
  size = "default",
}: {
  item: NavigationItem;
  className?: string;
  size?: "default" | "sm" | "lg";
}) {
  const pathname = usePathname();
  const active = isActive(pathname, item.url, item.exactMatch);
  const hasSubItems = item.items && item.items.length > 0;
  const Icon = item.icon;

  const content = (
    <>
      <Icon />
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

  if (item.submenuMode === "always") {
    return (
      <SidebarMenuItem>
        <SidebarMenuButton
          asChild
          tooltip={item.title}
          isActive={active}
          size={size}
        >
          <Link href={item.url} className={cn("", className)}>
            {content}
          </Link>
        </SidebarMenuButton>
        <SubItems items={item.items ?? []} isLoading={item.isLoading} />
      </SidebarMenuItem>
    );
  }

  if (hasSubItems) {
    return (
      <Collapsible asChild defaultOpen={active} className="group/collapsible">
        <SidebarMenuItem>
          <CollapsibleTrigger asChild>
            <SidebarMenuButton
              tooltip={item.title}
              isActive={active}
              size={size}
              className={cn(
                "text-sidebar-foreground data-active:bg-sidebar-accent/10",
                className
              )}
            >
              {content}
              <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
            </SidebarMenuButton>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <SubItems items={item.items ?? []} />
          </CollapsibleContent>
        </SidebarMenuItem>
      </Collapsible>
    );
  }

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        tooltip={item.title}
        isActive={active}
        size={size}
      >
        <Link href={item.url} className={cn("", className)}>
          {content}
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export function NavMain({
  group,
  buttonSize = "default",
}: {
  group: NavigationGroup;
  buttonSize?: "default" | "sm" | "lg";
}) {
  const { state, isMobile } = useSidebar();
  const isCollapsed = state === "collapsed" && !isMobile;
  const pathname = usePathname();

  return (
    <SidebarGroup>
      <SidebarGroupLabel className="uppercase">{group.title}</SidebarGroupLabel>
      <SidebarMenu className="flex flex-col space-y-1">
        {group.items.map((item) => (
          <NavItem key={item.url} item={item} size={buttonSize} />
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
