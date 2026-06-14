import AcademyResumeCoursesShow from "@/components/academy/courses/AcademyResumeCoursesShow";
import AcademyHeader from "@/components/academy/layouts/AcademyHeader";

export default function AcademyDashboard() {
  return (
    <div className="grid auto-rows-auto">
      <AcademyHeader />

      <AcademyResumeCoursesShow />
    </div>
  );
}
