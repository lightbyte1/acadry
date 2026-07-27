import { DashboardZoneLayout } from "@/components/studio/layouts/DashboardZoneLayout";
import { LayoutDashboard, BookOpen, CircleDollarSign, Settings } from "lucide-react";
import type { NavigationGroup } from "@/components/ui/nav-main";

export default async function CourseLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ orgSlug: string; tenantSlug: string; courseSlug: string }>;
}) {
  const { orgSlug, tenantSlug, courseSlug } = await params;
  const base = `/dashboard/orgs/${orgSlug}/platforms/${tenantSlug}/courses/${courseSlug}`;

  const groups: NavigationGroup[] = [
    {
      title: "Course",
      homeUrl: base,
      items: [
        {
          title: "Overview",
          icon: <LayoutDashboard />,
          url: base,
          exactMatch: true,
        },
        {
          title: "Content",
          icon: <BookOpen />,
          url: `${base}/content`,
          badge: "Soon",
        },
        {
          title: "Pricing",
          icon: <CircleDollarSign />,
          url: `${base}/pricing`,
          badge: "Soon",
        },
        {
          title: "Settings",
          icon: <Settings />,
          url: `${base}/settings`,
          badge: "Soon",
        },
      ],
    },
  ];

  return <DashboardZoneLayout groups={groups}>{children}</DashboardZoneLayout>;
}
