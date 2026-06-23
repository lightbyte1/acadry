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
    <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center">
      <div className="flex w-full flex-1 flex-col gap-2">
        {/* <div className="flex flex-wrap items-center gap-2">
          <Badge>{course.category}</Badge>
        </div> */}

        {/* Meta row */}
        {/* <div className="text-muted-foreground flex flex-wrap items-center gap-4 text-sm">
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
        </div> */}
        <p className="lead text-base">{course.category}</p>
        <h1 className="line-clamp-2 w-full text-base leading-tight font-semibold tracking-tight sm:text-2xl">
          {course.title}
        </h1>
      </div>

      {/* Actions */}
      {/* <div className="flex items-center gap-4">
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
      </div> */}
    </div>
  );
}
