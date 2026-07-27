"use client";

import { usePathname } from "next/navigation";

import { NavSubItemsSkeleton } from "@/components/ui/nav-main";
import {
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { useDashboard } from "@/contexts/dashboard/DashboardContext";
import { useUserOrganizations } from "@/hooks/queries/studio/orgs";
import { useLocale } from "next-intl";
import Link from "next/link";

function isActive(pathname: string, url: string): boolean {
  return pathname === url || pathname.startsWith(`${url}/`);
}

export function OrgsSubItems() {
  const pathname = usePathname();
  const locale = useLocale();
  const { profile } = useDashboard();
  const { data: orgs, isLoading, isError } = useUserOrganizations(profile.id);

  if (isLoading) return <NavSubItemsSkeleton />;

  if (isError) {
    return (
      <SidebarMenuSub>
        <SidebarMenuSubItem>
          <span className="text-muted-foreground px-2 text-xs">
            Couldn't load organizations
          </span>
        </SidebarMenuSubItem>
      </SidebarMenuSub>
    );
  }

  if (!orgs?.length) {
    return (
      <SidebarMenuSub>
        <SidebarMenuSubItem>
          <span className="text-muted-foreground px-2 text-xs">
            No organizations yet
          </span>
        </SidebarMenuSubItem>
      </SidebarMenuSub>
    );
  }

  return (
    <SidebarMenuSub>
      {orgs.map((org) => {
        const href = `/${locale}/dashboard/orgs/${org.slug}`;

        return (
          <SidebarMenuSubItem key={org.id}>
            <SidebarMenuSubButton asChild isActive={isActive(pathname, href)}>
              <Link href={href}>
                <span className="truncate">{org.name}</span>
              </Link>
            </SidebarMenuSubButton>
          </SidebarMenuSubItem>
        );
      })}
    </SidebarMenuSub>
  );
}
