import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Clock, PlayCircle, Share2, Star } from "lucide-react";
import type { Course } from "./types";

interface CourseHeroProps {
  course: Course;
  enrolled: boolean;
  onEnroll: () => void;
}

export default function CourseHero({
  course,
  enrolled,
  onEnroll,
}: CourseHeroProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{course.category}</Badge>
        </div>

        <h1 className="text-2xl leading-tight font-semibold tracking-tight sm:text-3xl">
          {course.title}
        </h1>

        {/* Meta row */}
        <div className="text-muted-foreground flex flex-wrap items-center gap-4 text-sm">
          <span className="flex items-center gap-1.5">
            <PlayCircle className="size-4" />
            <span className="text-foreground font-medium">
              {course.lessons}
            </span>
            lessons
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="size-4" />
            <span className="text-foreground font-medium">
              {course.duration}
            </span>
          </span>
          <span className="flex items-center gap-1.5">
            <Star className="size-4" />
            <span className="text-foreground font-medium">
              {course.rating.toFixed(1)}
            </span>
            <span>({course.reviewCount.toLocaleString()} reviews)</span>
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-4">
        {enrolled ? (
          <p className="text-muted-foreground flex items-center gap-2 text-sm">
            <CheckCircle2 className="size-4" />
            You've enrolled to this course
          </p>
        ) : (
          <Button onClick={onEnroll} className="rounded-full px-6">
            Enroll — {course.price}
          </Button>
        )}
        <Button variant="ghost" size="icon" className="rounded-full">
          <Share2 className="size-4" />
        </Button>
      </div>
    </div>
  );
}
