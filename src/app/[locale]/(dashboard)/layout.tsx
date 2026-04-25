import DashboardLayout from "@/components/layouts/DashboardLayout";
import DashboardProvider from "@/contexts/dashboard/DashboardContext";

import { getInitialAuthState } from "@/lib/server/auth/getInitialAuthState";
import { redirect } from "next/navigation";
import React from "react";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Fetch initial data server-side
  const { user, profile } = await getInitialAuthState();
  if (!user || !profile || !user.id) {
    redirect("/sign-in");
  }

  return (
    <DashboardProvider user={user} profile={profile}>
      <DashboardLayout>{children}</DashboardLayout>
    </DashboardProvider>
  );
}
