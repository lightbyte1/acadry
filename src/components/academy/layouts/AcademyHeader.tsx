"use client";

import AcademySearchBar from "@/components/academy/layouts/AcademySearchBar";
import DarkModeToggle from "@/components/shared/DarkModeToggle";
import ProfileWelcome from "@/components/shared/dashboard/ProfileWelcome";
import DashboardNotificationsButton from "@/components/shared/DashboardNotificationsButton";
import { SidebarTrigger } from "@/components/ui/sidebar";

export default function AcademyHeader() {
  return (
    <div className="flex w-full justify-between gap-32">
      <div className="flex items-center gap-4">
        <SidebarTrigger />
        <ProfileWelcome context="academy" />
      </div>
      <AcademySearchBar />

      <div className="flex items-center gap-2">
        <DarkModeToggle />
        <DashboardNotificationsButton />
      </div>
    </div>
  );
}
