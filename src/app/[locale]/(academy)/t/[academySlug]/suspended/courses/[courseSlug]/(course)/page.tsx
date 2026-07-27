export default async function CourseOverviewStudioPage({
  params,
}: {
  params: Promise<{
    courseSlug: string;
  }>;
}) {
  const { courseSlug } = await params;

  return <div>CourseOverviewStudioPage {courseSlug}</div>;
}
