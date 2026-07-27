import { DashboardZoneLayout } from "@/components/studio/layouts/DashboardZoneLayout";
import { CourseHeader } from "@/components/studio/layouts/StudioCourseSidebarHeader";
import type { SidebarConfig } from "@/components/ui/nav-main";
import { getCourseBySlug } from "@/lib/server/courses.server";
import {
  BookOpen,
  CircleDollarSign,
  LayoutDashboard,
  Settings,
} from "lucide-react";
import { notFound } from "next/navigation";

export default async function CourseLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{
    tenantSlug: string;
    courseSlug: string;
  }>;
}) {
  const { tenantSlug, courseSlug } = await params;
  const course = await getCourseBySlug(courseSlug);
  const base = `/dashboard/platforms/${tenantSlug}/courses/${courseSlug}`;
  const platformBase = `/dashboard/platforms/${tenantSlug}`;

  if (!course) return notFound();

  console.log(course);

  const sidebar: SidebarConfig = {
    header: <CourseHeader title={course.title} backHref={platformBase} />,
    groups: [
      {
        title: "Course",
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
    ],
  };

  return <DashboardZoneLayout config={sidebar}>{children}</DashboardZoneLayout>;
}
