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
import { fetchUserTenants } from "@/lib/client/tenants.client";

export function PlatformSwitcher({
  currentTenantSlug,
}: {
  currentTenantSlug: string;
}) {
  const { user } = useDashboard();
  const { data: platforms, isLoading } = useQuery({
    queryKey: ["platforms", "nav"],
    queryFn: () => fetchUserTenants(user.id),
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

  if (!platforms?.length) return null;

  const activePlatform = platforms.find(
    (platform) => platform.slug === currentTenantSlug
  );

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton>
              <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-full text-sm font-medium">
                {activePlatform?.name?.charAt(0).toUpperCase()}
              </div>
              <span className="truncate font-medium">
                {activePlatform?.name ?? "Select platform"}
              </span>
              <ChevronsUpDown className="ml-auto opacity-50" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-64">
            {platforms.map((platform) => (
              <DropdownMenuItem key={platform.id} asChild>
                <Link
                  href={`/dashboard/platforms/${platform.slug}`}
                  className="flex items-center gap-2"
                >
                  <div className="bg-sidebar-primary text-sidebar-primary-foreground flex size-7 items-center justify-center rounded-full text-sm font-medium">
                    {platform.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="truncate font-medium">{platform.name}</span>
                </Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
