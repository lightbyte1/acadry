"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { motion } from "framer-motion";
import { formatDate } from "@/lib/date";

interface CourseData {
  id: string;
  title: string;
  description: string;
  lessons: number;
  completed: number;
  category: string;
  nextLesson: string;
  createdAt: string;
  lastUpdatedAt: string;
}

const THUMBNAIL_GRADIENT =
  "bg-gradient-to-tl from-[var(--color-1)] via-[var(--color-2)] to-[var(--color-3)]";

function AnimatedProgress({ pct }: { pct: number }) {
  return (
    <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
      <motion.div
        className="bg-foreground h-full rounded-full"
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.8, ease: "easeOut", delay: 0.3 }}
      />
    </div>
  );
}

export default function CourseCard({
  course,
  index,
}: {
  course: CourseData;
  index: number;
}) {
  const pct = Math.round((course.completed / course.lessons) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: "easeOut" }}
    >
      <Card
        className="flex min-w-full flex-col gap-0 overflow-hidden p-0"
        hoverable
        href={`/dashboard/courses/${course.id}`}
      >
        <div
          className={`${THUMBNAIL_GRADIENT} flex h-32 w-full items-start justify-between p-4`}
        >
          <Badge
            variant="secondary"
            className="bg-background/80 text-foreground text-xs backdrop-blur-sm"
          >
            {course.category}
          </Badge>
        </div>

        <CardContent className="flex flex-1 flex-col gap-3 p-4">
          <p className="text-muted-foreground text-xs">
            Updated {formatDate(course.lastUpdatedAt)} · Created {formatDate(course.createdAt)}
          </p>

          <div>
            <p className="leading-tight font-semibold">{course.title}</p>
            <p className="text-muted-foreground mt-1 line-clamp-2 text-sm leading-5">
              {course.description}
            </p>
          </div>

          <AnimatedProgress pct={pct} />

          <div className="flex items-center justify-between gap-3">
            <div className="text-muted-foreground flex items-center gap-3 text-xs">
              <span>
                <span className="text-foreground font-semibold">
                  {course.completed}/{course.lessons}
                </span>{" "}
                lessons
              </span>
              <span>
                <span className="text-foreground font-semibold">{pct}%</span>{" "}
                complete
              </span>
            </div>
            <Link href={`/dashboard/courses/${course.id}`}>
              <Button
                variant="secondary"
                className="shrink-0 rounded-full text-xs"
              >
                Continue
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
