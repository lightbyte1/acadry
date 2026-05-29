import DashboardLayout from "@/components/tenant/layouts/DashboardLayout";
import DashboardProvider from "@/contexts/dashboard/DashboardContext";

import { getInitialAuthState } from "@/lib/server/auth/getInitialAuthState";
import { redirect } from "next/navigation";
import React from "react";

export default async function DashboardRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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
