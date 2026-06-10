"use client";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Link } from "@/i18n/navigation";
import { ChevronLeft, ChevronRight, PlayCircle } from "lucide-react";

export default function LessonViewPage() {
  return (
    <div className="container-7xl flex flex-col gap-6 p-6">
      <Button variant="ghost" size="sm" className="w-fit" asChild>
        <Link href="/dashboard/courses/introduction-to-algebra">
          <ChevronLeft className="mr-1 size-4" />
          Back to Course
        </Link>
      </Button>

      <div className="bg-muted flex aspect-video items-center justify-center rounded-xl">
        <div className="flex flex-col items-center gap-3">
          <div className="bg-background flex size-16 items-center justify-center rounded-full shadow-sm">
            <PlayCircle className="size-8 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground text-sm font-medium">Lesson Video</p>
          <p className="text-muted-foreground text-xs">12:30</p>
        </div>
      </div>

      <div className="rounded-xl border p-6 shadow-sm">
        <h4 className="text-xl font-normal tracking-tight">Introduction & Overview</h4>
        <p className="text-muted-foreground mt-2 leading-7">
          This is where the lesson content would appear. It could be a written article,
          embedded video, interactive exercise, or any other type of learning material.
        </p>
      </div>

      <Separator />

      <div className="flex items-center justify-between">
        <Button variant="outline" disabled>
          <ChevronLeft className="mr-1 size-4" />
          Previous Lesson
        </Button>
        <Button>
          Next Lesson
          <ChevronRight className="ml-1 size-4" />
        </Button>
      </div>
    </div>
  );
}
