import type { Course } from "../types";

export default function CourseOverview({ course }: { course: Course }) {
  return (
    <div className="bg-card flex flex-col gap-6 rounded-3xl border p-6">
      <section className="flex flex-col">
        <h2 className="text-lg font-medium">About this course</h2>
        <p className="text-muted-foreground line-clamp-2 text-sm leading-relaxed">
          {course.description}
        </p>
      </section>
    </div>
  );
}
