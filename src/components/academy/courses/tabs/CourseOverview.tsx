import { Check } from "lucide-react";
import type { Course } from "../types";

export default function CourseOverview({ course }: { course: Course }) {
  return (
    <div className="bg-card flex flex-col gap-6 rounded-3xl border p-6">
      {/* About */}
      <section className="flex flex-col">
        <h2 className="text-lg font-medium">About this course</h2>
        <p className="text-muted-foreground line-clamp-2 text-sm leading-relaxed">
          {course.description}
        </p>
      </section>

      {/* What you'll learn */}
      <section className="flex flex-col">
        <h2 className="text-lg font-medium">What you'll learn</h2>
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {course.whatYoullLearn.map((item, i) => (
            <li key={i} className="flex items-center gap-2">
              <span className="bg-primary/10 text-primary flex size-5 shrink-0 items-center justify-center rounded-full">
                <Check className="size-3" />
              </span>
              <span className="text-muted-foreground text-sm leading-5">
                {item}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
