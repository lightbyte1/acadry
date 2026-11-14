import { StudioCourseProvider } from "@/contexts/studio/StudioCourseContext";
import { getCourseBySlug } from "@/lib/server/courses/courses.server";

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
  const { courseSlug } = await params;
  const course = await getCourseBySlug(courseSlug);

  if (!course) return <div>Course Not Found</div>;

  return (
    <StudioCourseProvider course={course}>{children}</StudioCourseProvider>
  );
}
