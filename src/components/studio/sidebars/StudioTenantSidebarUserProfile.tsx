"use client";

import UserProfile from "@/components/shared/UserProfile";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboard } from "@/contexts/dashboard/DashboardContext";
import { useTenantMembership } from "@/hooks/queries/studio/tenants/memberships";
import { useParams } from "next/navigation";

export default function StudioTenantSidebarUserProfile() {
  const { profile } = useDashboard();
  const { tenantSlug } = useParams<{ tenantSlug: string }>();
  const { data: membership, isLoading } = useTenantMembership(
    profile.id,
    tenantSlug!
  );

  return (
    <div className="flex w-full items-center justify-start px-2">
      {profile && membership && !isLoading ? (
        <UserProfile
          variant="sidebar"
          profile={profile}
          description={`${membership.role.charAt(0).toUpperCase()}${membership.role.slice(1)}`}
          className="w-full justify-start!"
        />
      ) : (
        <Skeleton className="w-fulls h-10 rounded-2xl" />
      )}
    </div>
  );
}
