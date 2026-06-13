"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { motion } from "framer-motion";
import { BookOpen, Star } from "lucide-react";

export interface PublicCourse {
  id: string;
  title: string;
  description: string;
  lessons: number;
  category: string;
  price: string;
  rating: number;
}

const GRADIENT = "bg-gradient-to-tl from-[#e05a5a] via-[#a855f7] to-[#3b82f6]";

function StarRating({ rating }: { rating: number }) {
  const rounded = Math.round(rating);
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }, (_, i) => (
          <Star
            key={i}
            className={`size-3 ${i < rounded ? "text-amber-400" : "text-muted-foreground/25"}`}
            fill={i < rounded ? "currentColor" : "none"}
          />
        ))}
      </div>
      <span className="text-muted-foreground text-xs font-medium tabular-nums">
        {rating.toFixed(1)}
      </span>
    </div>
  );
}

export default function PublicCourseCard({
  course,
  index = 0,
}: {
  course: PublicCourse;
  index?: number;
}) {
  return (
    <motion.div
      className="h-full"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: "easeOut" }}
    >
      <Card className="flex h-full flex-col gap-0 overflow-hidden p-0">
        {/* Thumbnail — price badge overlaid top-right */}
        <div className={`${GRADIENT} relative h-36 w-full p-3`}>
          <div className="flex w-full items-start justify-between">
            <Badge
              variant="secondary"
              className="bg-background/80 text-foreground backdrop-blur-sm"
            >
              {course.category}
            </Badge>
          </div>

          {/* Lesson count anchored bottom-left */}
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
            <div className="bg-background/80 flex items-center gap-1.5 rounded-full px-2.5 py-1 backdrop-blur-sm">
              <BookOpen className="text-muted-foreground size-3" />
              <span className="text-muted-foreground text-xs font-medium">
                {course.lessons} lesson{course.lessons !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
        </div>

        <CardContent className="flex flex-1 flex-col p-4">
          {/* Top zone — absorbs spare height */}
          <div className="flex flex-1 flex-col gap-1">
            <p className="text-lg leading-tight font-semibold">
              {course.title}
            </p>
            <p className="text-muted-foreground mt-1 line-clamp-2 text-sm leading-5">
              {course.description}
            </p>
          </div>

          {/* Bottom zone — always pinned */}
          <div className="mt-4 flex flex-col gap-3">
            <StarRating rating={course.rating} />
            <div className="flex items-center justify-between gap-3">
              <p className="text-xl font-medium tracking-tight">
                {course.price}
              </p>
              <Link href={`/courses/${course.id}`}>
                <Button className="shrink-0 rounded-full text-xs">
                  Enroll Now
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
