import { StudioCourseEnrollmentsChart } from "@/components/studio/courses/charts/StudioCourseEnrollmentsChart";
import { CoursePublishButton } from "@/components/studio/courses/StudioCoursePublishButton";
import { Button } from "@/components/ui/button";
import { Item, ItemContent, ItemHeader, ItemTitle } from "@/components/ui/item";
import { Link } from "@/i18n/navigation";
import {
    getCourseBySlug,
    getCourseEnrollmentCount,
    getCourseEnrollmentTimeline,
    getCourseLessonCount,
    getCourseModuleCount,
    getCoursePublishedLessonCount,
    getCourseRecentActivity,
} from "@/lib/server/courses/courses.server";
import { BookOpen, FolderOpen, GraduationCap } from "lucide-react";

export default async function CourseOverviewPage({
  params,
}: {
  params: Promise<{ tenantSlug: string; courseSlug: string }>;
}) {
  const { tenantSlug, courseSlug } = await params;
  const base = `/dashboard/platforms/${tenantSlug}/courses/${courseSlug}`;

  const course = await getCourseBySlug(courseSlug);

  if (!course) return <div>No course found.</div>;

  const [
    modulesCount,
    lessonsCount,
    enrollmentsCount,
    publishedLessonCount,
    recentActivity,
    enrollmentTimeline,
  ] = await Promise.all([
    getCourseModuleCount(course.id),
    getCourseLessonCount(course.id),
    getCourseEnrollmentCount(course.id),
    getCoursePublishedLessonCount(course.id),
    getCourseRecentActivity(course.id),
    getCourseEnrollmentTimeline(course.id),
  ]);

  const checklistItems = [
    {
      label: "Has thumbnail",
      passed: !!course.thumbnail_url,
    },
    {
      label: "Has description",
      passed: !!course.description,
    },
    {
      label: "Has at least one published lesson",
      passed: publishedLessonCount > 0,
    },
    {
      label: "Has at least one module",
      passed: modulesCount > 0,
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      {/* Header row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-3xl font-medium">{course.title}</h1>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm">
            <Link href="#">Preview as student</Link>
          </Button>
          <Button variant="ghost" size="sm">
            <Link href={`${base}/content`}>Edit content</Link>
          </Button>
          <CoursePublishButton />
        </div>
      </div>

      {/* Stat row */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Item variant="muted">
          <ItemHeader className="flex items-center justify-start gap-2">
            <GraduationCap className="size-4" />
            <ItemTitle className="text-sm">Enrolled students</ItemTitle>
          </ItemHeader>
          <ItemContent className="flex flex-row! items-center gap-4">
            <span className="text-3xl font-medium">{enrollmentsCount}</span>
          </ItemContent>
        </Item>
        <Item variant="muted">
          <ItemHeader className="flex items-center justify-start gap-2">
            <FolderOpen className="size-4" />
            <ItemTitle className="text-sm">Modules</ItemTitle>
          </ItemHeader>
          <ItemContent className="flex flex-row! items-center gap-4">
            <span className="text-3xl font-medium">{modulesCount}</span>
          </ItemContent>
        </Item>
        <Item variant="muted">
          <ItemHeader className="flex items-center justify-start gap-2">
            <BookOpen className="size-4" />
            <ItemTitle className="text-sm">Lessons</ItemTitle>
          </ItemHeader>
          <ItemContent className="flex flex-row! items-center gap-4">
            <span className="text-3xl font-medium">{lessonsCount}</span>
          </ItemContent>
        </Item>
      </div>
      <StudioCourseEnrollmentsChart
        data={enrollmentTimeline}
        totalEnrollments={enrollmentsCount}
      />
    </div>
  );
}
