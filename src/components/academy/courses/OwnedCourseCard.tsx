"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { motion } from "framer-motion";

export interface OwnedCourse {
  id: string;
  title: string;
  description: string;
  lessons: number;
  completed: number;
  category: string;
  nextLesson: string;
}

interface OwnedCourseCardProps {
  course: OwnedCourse;
  index?: number;
  /** "card" = vertical grid card  |  "row" = wide horizontal (single course, desktop) */
  variant?: "card" | "row";
}

const GRADIENT = "bg-gradient-to-tl from-[#e05a5a] via-[#a855f7] to-[#3b82f6]";

function ProgressBar({ pct }: { pct: number }) {
  return (
    <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
      <motion.div
        className="bg-foreground h-full rounded-full"
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.7, ease: "easeOut", delay: 0.2 }}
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
        Lessons:{" "}
        <span className="text-foreground font-semibold">
          {completed}/{lessons}
        </span>
      </span>
    </div>
  );
}

export default function OwnedCourseCard({
  course,
  index = 0,
  variant = "card",
}: OwnedCourseCardProps) {
  const pct = Math.round((course.completed / course.lessons) * 100);

  // ── Wide horizontal row — single course on desktop ────────────────────────
  if (variant === "row") {
    return (
      <Card className="flex w-full flex-row items-center gap-5 p-3">
        <div className={`${GRADIENT} h-[104px] w-48 shrink-0 rounded-xl`} />

        <CardContent className="flex min-w-0 flex-1 flex-col gap-2 p-0">
          <Badge variant="secondary" className="w-fit">
            {course.category}
          </Badge>
          <div>
            <p className="text-lg font-semibold">{course.title}</p>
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

        <div className="pr-2">
          <Link href={`/dashboard/courses/${course.id}`}>
            <Button variant="secondary" className="shrink-0 rounded-full">
              Resume Course
            </Button>
          </Link>
        </div>
      </Card>
    );
  }

  // ── Vertical card — grid / mobile ─────────────────────────────────────────
  return (
    <motion.div
      className="h-full"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: "easeOut" }}
    >
      <Card className="flex h-full flex-col gap-0 overflow-hidden p-0">
        {/* Thumbnail — fixed height */}
        <div
          className={`${GRADIENT} relative h-36 w-full shrink-0 rounded-t-2xl p-3`}
        >
          <Badge
            variant="secondary"
            className="bg-background/80 text-foreground backdrop-blur-sm"
          >
            {course.category}
          </Badge>
        </div>

        <CardContent className="flex flex-1 flex-col p-4">
          {/* Top zone — absorbs all spare height, pushes footer down */}
          <div className="flex flex-1 flex-col gap-1">
            <p className="text-lg leading-tight font-semibold">
              {course.title}
            </p>
            <p className="text-muted-foreground mt-1 line-clamp-2 text-sm leading-5">
              {course.description}
            </p>
          </div>

          {/* Bottom zone — always pinned to the bottom */}
          <div className="mt-2 flex flex-col gap-4">
            <p className="text-muted-foreground text-xs">
              Next:{" "}
              <span className="text-foreground font-medium">
                {course.nextLesson}
              </span>
            </p>
            <ProgressBar pct={pct} />
            <div className="flex items-center justify-between gap-3">
              <ProgressStats
                pct={pct}
                completed={course.completed}
                lessons={course.lessons}
              />
              <Link href={`/dashboard/courses/${course.id}`}>
                <Button
                  variant="secondary"
                  className="shrink-0 rounded-full text-xs"
                >
                  Continue
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
