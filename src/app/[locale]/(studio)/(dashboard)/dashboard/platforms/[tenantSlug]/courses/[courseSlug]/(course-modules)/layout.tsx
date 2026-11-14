import { BrandHeader } from "@/components/shared/BrandHeader";
import { DashboardZoneLayout } from "@/components/studio/layouts/DashboardZoneLayout";
import { CourseHeader } from "@/components/studio/layouts/StudioCourseSidebarHeader";
import { StudioCourseContentSidebarTree } from "@/components/studio/sidebars/StudioCourseContentSidebarTree";
import type { SidebarConfig } from "@/components/ui/nav-main";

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
  const base = `/dashboard/platforms/${tenantSlug}/courses/${courseSlug}`;
  const platformBase = `/dashboard/platforms/${tenantSlug}`;

  const sidebar: SidebarConfig = {
    header: <BrandHeader />,
    content: (
      <>
        <CourseHeader backHref={platformBase} />
        <StudioCourseContentSidebarTree />
      </>
    ),
    styles: {
      "--sidebar-width": "20rem",
    },
  };

  return <DashboardZoneLayout config={sidebar}>{children}</DashboardZoneLayout>;
}
