"use client";

import AcademySearchBar from "@/components/academy/layouts/AcademySearchBar";
import ProfileWelcome from "@/components/shared/dashboard/ProfileWelcome";
import DashboardNotificationsButton from "@/components/shared/DashboardNotificationsButton";

export default function AcademyHeader() {
  return (
    <div className="flex w-full justify-between gap-32 py-6">
      <div className="flex items-center gap-4">
        <ProfileWelcome context="academy" />
      </div>
      <AcademySearchBar />
      <div className="flex items-center gap-2">
        <DashboardNotificationsButton />
      </div>
    </div>
  );
}
