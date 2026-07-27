import { DashboardZoneLayout } from "@/components/studio/layouts/DashboardZoneLayout";
import { PlatformSwitcher } from "@/components/studio/platforms/PlatformSwitcher";
import type { SidebarConfig } from "@/components/ui/nav-main";
import { BookOpen, LayoutDashboard, Users } from "lucide-react";

export default async function TenantLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ tenantSlug: string }>;
}) {
  const { tenantSlug } = await params;
  const base = `/dashboard/platforms/${tenantSlug}`;

  const sidebar: SidebarConfig = {
    header: <PlatformSwitcher currentTenantSlug={tenantSlug} />,
    groups: [
      {
        title: "Platform",
        items: [
          {
            title: "Overview",
            icon: <LayoutDashboard />,
            url: base,
            exactMatch: true,
          },
          { title: "Courses", icon: <BookOpen />, url: `${base}/courses` },
          { title: "Enrollments", icon: <Users />, url: `${base}/enrollments` },
        ],
      },
    ],
  };

  return <DashboardZoneLayout config={sidebar}>{children}</DashboardZoneLayout>;
}
