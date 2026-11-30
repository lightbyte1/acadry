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
              <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-md text-sm font-medium">
                {activePlatform?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="flex flex-col">
                <span className="truncate font-medium">
                  {activePlatform?.name ?? "Select platform"}
                </span>
                <span className="truncate text-xs font-normal">
                  {`${activePlatform?.plan?.charAt(0).toUpperCase()}${activePlatform?.plan?.slice(1)} Plan`}
                </span>
              </div>
              <ChevronsUpDown className="ml-auto opacity-50" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="flex w-64 flex-col gap-2"
          >
            <span className="text-muted-foreground px-2 pt-1 text-xs">
              Select a Platform
            </span>
            {platforms.map((platform) => (
              <DropdownMenuItem key={platform.id} asChild>
                <Link
                  href={`/dashboard/platforms/${platform.slug}`}
                  className="flex items-center gap-2"
                >
                  <div className="bg-sidebar-primary text-sidebar-primary-foreground hover:text-primary! flex size-7 items-center justify-center rounded-md text-sm font-medium">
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
