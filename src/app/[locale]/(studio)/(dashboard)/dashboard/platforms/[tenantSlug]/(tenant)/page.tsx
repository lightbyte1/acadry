"use client";

import PageHeader from "@/components/shared/PageHeader";
import { StudioPlatformEnrollmentsActivityChart } from "@/components/studio/platforms/charts/StudioPlatformEnrollmentsActivityChart";
import { StudioPlatformQuickCreateDialog } from "@/components/studio/platforms/StudioPlatformQuickCreateDialog";
import { StudioPlatformRecentActivityList } from "@/components/studio/platforms/StudioPlatformRecentActivityList";
import { StudioPlatformStaticsCards } from "@/components/studio/platforms/StudioPlatformStaticsCards";
import { useDashboard } from "@/contexts/dashboard/DashboardContext";

export default function TenantPage() {
  const { profile } = useDashboard();

  return (
    <div className="grid gap-8">
      <PageHeader
        title={`Welcome back ${profile?.full_name?.split(" ")[0]}!`}
        description="Here’s a quick overview of your platform and latest activity."
        action={<StudioPlatformQuickCreateDialog />}
      />
      <StudioPlatformStaticsCards />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <StudioPlatformEnrollmentsActivityChart />
        <StudioPlatformRecentActivityList />
      </div>
    </div>
  );
}
