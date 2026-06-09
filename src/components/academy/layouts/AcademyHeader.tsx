import DarkModeToggle from "@/components/shared/DarkModeToggle";
import DashboardNotificationsButton from "@/components/shared/DashboardNotificationsButton";
import { SidebarTrigger } from "@/components/ui/sidebar";

export default function TenantHeader() {
  return (
    <div className="flex max-h-12 min-h-12 items-center justify-between gap-4 border-b p-4">
      <div className="flex h-5 items-center gap-4">
        <SidebarTrigger />
      </div>

      <div className="flex items-center gap-2">
        <DarkModeToggle />
        <DashboardNotificationsButton />
      </div>
    </div>
  );
}
