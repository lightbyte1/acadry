"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { formatDate } from "@/lib/date";

interface Course {
  id: string;
  title: string;
  lessons: number;
  completed: number;
  category: string;
  nextLesson: string;
  createdAt: string;
  lastUpdatedAt: string;
}

interface ResumeCourseCardProps {
  course: Course;
  /** "single" = vertical card (grid / mobile)  |  "full" = wide horizontal row (desktop, one course) */
  variant: "single" | "full";
}

const THUMBNAIL_GRADIENT =
  "bg-gradient-to-tl from-[var(--color-1)] via-[var(--color-2)] to-[var(--color-3)] text-xs text-white";

function ProgressBar({ pct }: { pct: number }) {
  return (
    <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
      <div
        className="bg-foreground h-full rounded-full transition-all"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function ProgressStats({
  pct,
  completed,
  lessons,
}: {
  pct: number;
  completed: number;
  lessons: number;
}) {
  return (
    <div className="text-muted-foreground flex items-center gap-4 text-xs">
      <span>
        Completed: <span className="text-foreground font-semibold">{pct}%</span>
      </span>
      <span>
        Days:{" "}
        <span className="text-foreground font-semibold">
          {completed}/{lessons}
        </span>
      </span>
    </div>
  );
}

export default function ResumeCourseCard({
  course,
  variant,
}: ResumeCourseCardProps) {
  const pct = Math.round((course.completed / course.lessons) * 100);

  const resumeButton = (
    <Link href={`/dashboard/courses/${course.id}`}>
      <Button variant="secondary" className="shrink-0 rounded-full">
        Resume Course
      </Button>
    </Link>
  );

  // ── Wide horizontal row — single course on desktop ─────────────────────────
  if (variant === "full") {
    return (
      <Card
        className="col-span-3 min-w-full flex-row items-center gap-5 p-4"
        href={`/dashboard/courses/${course.id}`}
        hoverable
      >
        <div
          className={`${THUMBNAIL_GRADIENT} relative flex h-[104px] w-48 shrink-0 items-start justify-between rounded-xl p-2`}
        >
          <Badge variant="secondary" className="bg-background/80 text-foreground text-xs backdrop-blur-sm">
            {course.category}
          </Badge>
        </div>

        <CardContent className="ml-2 flex min-w-0 flex-1 flex-col gap-2 p-0">
          <p className="text-muted-foreground text-xs">
            Updated {formatDate(course.lastUpdatedAt)} · Created {formatDate(course.createdAt)}
          </p>
          <div>
            <p className="text-base font-semibold">{course.title}</p>
            <p className="text-muted-foreground text-sm">
              Next lesson:{" "}
              <span className="text-foreground font-medium">
                {course.nextLesson}
              </span>
            </p>
          </div>
          <ProgressBar pct={pct} />
          <ProgressStats
            pct={pct}
            completed={course.completed}
            lessons={course.lessons}
          />
        </CardContent>

        <div className="pr-2">{resumeButton}</div>
      </Card>
    );
  }

  // ── Vertical card — grid layout or mobile ──────────────────────────────────
  return (
    <Card
      className="min-w-full flex-col gap-0 overflow-hidden p-0"
      href={`/dashboard/courses/${course.id}`}
      hoverable
    >
      <div className={`${THUMBNAIL_GRADIENT} relative flex h-44 w-full items-start justify-between p-3`}>
        <Badge variant="secondary" className="bg-background/80 text-foreground text-xs backdrop-blur-sm">
          {course.category}
        </Badge>
      </div>

      <CardContent className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-muted-foreground text-xs">
          Updated {formatDate(course.lastUpdatedAt)} · Created {formatDate(course.createdAt)}
        </p>
        <div>
          <p className="font-semibold">{course.title}</p>
          <p className="text-muted-foreground mt-0.5 text-sm">
            Next lesson:{" "}
            <span className="text-foreground font-medium">
              {course.nextLesson}
            </span>
          </p>
        </div>

        <ProgressBar pct={pct} />

        <div className="flex items-center justify-between gap-3">
          <ProgressStats
            pct={pct}
            completed={course.completed}
            lessons={course.lessons}
          />
          {resumeButton}
        </div>
      </CardContent>
    </Card>
  );
}
