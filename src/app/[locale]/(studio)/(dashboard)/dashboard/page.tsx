"use client"
import { useDashboard } from "@/contexts/dashboard/DashboardContext";

export default function DashboardRoot() {
  const {profile} = useDashboard()

  return <div className="container-7xl py-12">
    <h3>Welcome {profile.full_name}! 👋</h3>
  </div>;
}
