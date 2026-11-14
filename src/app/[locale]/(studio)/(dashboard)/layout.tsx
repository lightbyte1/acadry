import { SidebarProvider } from "@/components/ui/sidebar";
import DashboardProvider from "@/contexts/dashboard/DashboardContext";
import { CourseLessonUploadToaster } from "@/components/studio/courses/content-management/CourseLessonUploadToaster";

import { getInitialAuthState } from "@/lib/server/auth/getInitialAuthState";
import { redirect } from "next/navigation";
import React, { CSSProperties } from "react";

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
      <SidebarProvider
        className="min-h-0 flex-1"
        style={
          {
            "--sidebar-width": "16rem",
            "--sidebar-width-icon": "4rem",
          } as CSSProperties
        }
      >
        {children}
        <CourseLessonUploadToaster />
      </SidebarProvider>
    </DashboardProvider>
  );
}
