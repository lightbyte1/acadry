"use client";
import PageHeader from "@/components/shared/PageHeader";
import { useDashboard } from "@/contexts/dashboard/DashboardContext";

export default function DashboardRoot() {
  const { profile } = useDashboard();

  return (
    <div className="container-7xl py-12">
      <PageHeader title={`Welcome ${profile.full_name}! 👋`} />
    </div>
  );
}
