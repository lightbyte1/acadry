"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronsUpDown } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboard } from "@/contexts/dashboard/DashboardContext";
import { Link } from "@/i18n/navigation";
import { getUserTenants } from "@/lib/server/tenants.server";

export function PlatformSwitcher({
  currentTenantSlug,
}: {
  currentTenantSlug: string;
}) {
  const { user } = useDashboard();
  const { data: platforms, isLoading } = useQuery({
    queryKey: ["platforms", "nav"],
    queryFn: () => getUserTenants(user.id),
  });

  if (isLoading) {
    return (
      <SidebarMenu>
        <SidebarMenuItem>
          <Skeleton className="h-10 w-full rounded-md" />
        </SidebarMenuItem>
      </SidebarMenu>
    );
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size="lg">
              <div className="bg-foreground text-background flex aspect-square size-8 items-center justify-center rounded-md text-sm font-medium">
                {currentTenantSlug?.charAt(0).toUpperCase()}
              </div>
              <span className="truncate font-medium">{currentTenantSlug}</span>
              <ChevronsUpDown className="ml-auto opacity-50" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-64">
            {platforms?.map((platform) => (
              <DropdownMenuItem key={platform.id} asChild>
                <Link href={`/dashboard/platforms/${platform.slug}`}>
                  {platform.name}
                </Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
