"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { motion } from "framer-motion";
import { BookOpen, Star } from "lucide-react";
import { formatDate } from "@/lib/date";

interface PublicCourseData {
  id: string;
  title: string;
  description: string;
  lessons: number;
  category: string;
  price: string;
  rating: number;
  createdAt: string;
  lastUpdatedAt: string;
}

const THUMBNAIL_GRADIENT =
  "bg-gradient-to-tl from-[var(--color-1)] via-[var(--color-2)] to-[var(--color-3)]";

function Stars({ rating }: { rating: number }) {
  const rounded = Math.round(rating);
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`size-3.5 ${i < rounded ? "text-amber-400" : "text-muted-foreground/30"}`}
          fill={i < rounded ? "currentColor" : "none"}
        />
      ))}
      <span className="text-muted-foreground ml-1 text-xs font-medium">
        {rating.toFixed(1)}
      </span>
    </div>
  );
}

export default function PublicCourseCard({
  course,
  index,
}: {
  course: PublicCourseData;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: "easeOut" }}
    >
      <Card className="flex min-w-full flex-col gap-0 overflow-hidden p-0">
        <div className={`${THUMBNAIL_GRADIENT} relative flex h-32 w-full items-start justify-between p-4`}>
          <Badge variant="secondary" className="bg-background/80 text-foreground text-xs backdrop-blur-sm">
            {course.category}
          </Badge>
          <Badge variant="secondary" className="bg-background/80 text-foreground text-xs backdrop-blur-sm">
            {course.price}
          </Badge>
        </div>

        <CardContent className="flex flex-1 flex-col gap-3 p-4">
          <p className="text-muted-foreground text-xs">
            Updated {formatDate(course.lastUpdatedAt)} · Created {formatDate(course.createdAt)}
          </p>

          <div>
            <p className="font-semibold leading-tight">{course.title}</p>
            <p className="text-muted-foreground mt-1 line-clamp-2 text-sm leading-5">
              {course.description}
            </p>
          </div>

          <Stars rating={course.rating} />

          <div className="text-muted-foreground flex items-center gap-4 text-xs">
            <BookOpen className="size-3.5" />
            <span>
              {course.lessons} lesson{course.lessons !== 1 ? "s" : ""}
            </span>
          </div>

          <div className="mt-auto flex items-center justify-between gap-3 pt-1">
            <span className="text-lg font-semibold">{course.price}</span>
            <Link href={`/dashboard/courses/${course.id}`}>
              <Button variant="secondary" className="shrink-0 rounded-full text-xs">
                Enroll Now
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
