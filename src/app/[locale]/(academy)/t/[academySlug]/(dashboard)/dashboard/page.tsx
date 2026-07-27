import AcademyResumeCoursesShow from "@/components/academy/courses/AcademyResumeCoursesShow";

export default async function AcademyDashboardPage({
  params,
}: {
  params: Promise<{ academySlug: string; orgSlug: string }>;
}) {
  const { academySlug } = await params;

  return (
    <div className="grid auto-rows-auto">
      <AcademyResumeCoursesShow academySlug={academySlug} />
    </div>
  );
}
