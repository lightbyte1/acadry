"use client";

import { useParams } from "next/navigation";
import { useState } from "react";

import PageHeader from "@/components/shared/PageHeader";
import { BrandGradientDefs } from "@/components/studio/platforms/overview/brand-gradient";
import type { RangeValue } from "@/components/studio/platforms/overview/mock-data";
import { OverviewDateRange } from "@/components/studio/platforms/overview/OverviewDateRange";
import { OverviewFunnel } from "@/components/studio/platforms/overview/OverviewFunnel";
import { OverviewKpiCards } from "@/components/studio/platforms/overview/OverviewKpiCards";
import { OverviewNextSteps } from "@/components/studio/platforms/overview/OverviewNextSteps";
import { OverviewPaymentMethods } from "@/components/studio/platforms/overview/OverviewPaymentMethods";
import { OverviewPlanUsage } from "@/components/studio/platforms/overview/OverviewPlanUsage";
import { OverviewRecentActivity } from "@/components/studio/platforms/overview/OverviewRecentActivity";
import { OverviewRevenueChart } from "@/components/studio/platforms/overview/OverviewRevenueChart";
import { OverviewTopCourses } from "@/components/studio/platforms/overview/OverviewTopCourses";
import { StudioPlatformQuickCreateDialog } from "@/components/studio/platforms/StudioPlatformQuickCreateDialog";
import { useDashboard } from "@/contexts/dashboard/DashboardContext";

export default function TenantPage() {
  const { profile } = useDashboard();
  const { tenantSlug } = useParams<{ tenantSlug: string }>();
  const [range, setRange] = useState<RangeValue>("30");

  const base = `/dashboard/platforms/${tenantSlug}`;
  const firstName = profile?.full_name?.split(" ")[0];

  return (
    <div className="grid gap-6">
      {/* One shared SVG gradient definition used by every chart line */}
      <BrandGradientDefs />

      <PageHeader
        title="Overview"
        description={
          firstName
            ? `Welcome back, ${firstName}. Here’s how your platform is performing.`
            : "Here’s how your platform is performing."
        }
        action={
          <div className="flex items-center gap-2">
            <OverviewDateRange value={range} onChange={setRange} />
            <StudioPlatformQuickCreateDialog />
          </div>
        }
      />

      <OverviewKpiCards range={range} />

      <div className="grid gap-4 lg:grid-cols-3">
        <OverviewRevenueChart range={range} />
        <OverviewFunnel />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <OverviewTopCourses base={base} />
        <OverviewPaymentMethods />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <OverviewNextSteps base={base} />
        <OverviewPlanUsage base={base} />
        <OverviewRecentActivity base={base} />
      </div>
    </div>
  );
}
