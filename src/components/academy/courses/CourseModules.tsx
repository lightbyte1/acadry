"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn, formatDuration } from "@/lib/utils";
import { Check, ChevronRight, Pause, Play } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { CourseLesson, CourseModule } from "./types";

interface CourseModulesProps {
  courseTitle: string;
  modules: CourseModule[];
  enrolled: boolean;
  totalLessons: number;
  completedLessons: number;
  activeLessonId?: string;
}

export default function CourseModules({
  courseTitle,
  modules,
  enrolled,
  totalLessons,
  completedLessons,
  activeLessonId,
}: CourseModulesProps) {
  const courseTotalDuration = formatDuration(
    modules.reduce(
      (total, module) =>
        total +
        (module.lessons
          ? module.lessons.reduce(
              (sum, lesson) => sum + (lesson.duration_seconds || 0),
              0
            )
          : 0),
      0
    )
  );

  return (
    <div className="bg-card flex flex-col overflow-hidden rounded-4xl border">
      <div className="flex flex-col gap-2 border-b p-4 px-6">
        <div className="flex items-center justify-between">
          <p className="line-clamp-2 text-lg font-semibold">{courseTitle}</p>
        </div>

        {enrolled && (
          <p className="text-muted-foreground text-xs leading-relaxed font-medium">
            <span>{modules.length} Modules</span> ·{" "}
            <span>{totalLessons} Lessons</span> ·{" "}
            <span>{courseTotalDuration} Total Duration</span>
          </p>
        )}
      </div>

      <div className="flex flex-col space-y-1 overflow-y-auto p-1">
        {modules.map((module, i) => (
          <ModuleAccordion
            key={module.id}
            module={module}
            index={i}
            enrolled={enrolled}
            defaultOpen={i === 0}
            activeLessonId={activeLessonId}
          />
        ))}
      </div>
    </div>
  );
}

function ModuleAccordion({
  module,
  index,
  enrolled,
  defaultOpen,
  activeLessonId,
}: {
  module: CourseModule;
  index: number;
  enrolled: boolean;
  defaultOpen: boolean;
  activeLessonId?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const totalDuration = formatDuration(
    module.lessons.reduce(
      (sum, lesson) => sum + (lesson.duration_seconds || 0),
      0
    )
  );
  const completed = module.lessons.filter((l) => l.completed).length;

  return (
    <div className="flex flex-col gap-2">
      <Button
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "group flex h-11 w-full cursor-pointer items-center justify-between gap-4 rounded-md px-4! py-4! text-left transition-colors",
          index === 0 && "bg-muted-foreground/20"
        )}
        variant="ghost"
        size="lg"
      >
        <div
          className={cn(
            "text-muted-foreground group-hover:text-foreground flex items-center gap-4 text-base font-normal",
            index === 0 && "text-foreground font-semibold"
          )}
        >
          <span
            className={cn(
              "text-muted-foreground text-sm uppercase",
              index === 0 && "text-foreground"
            )}
          >
            {index < 9 && "0"}
            {index + 1}.
          </span>
          {module.title}
        </div>

        <div className="flex items-center gap-4">
          <span className="text-muted-foreground text-sm">{totalDuration}</span>
          <ChevronRight
            className={`text-muted-foreground size-4 shrink-0 transition-transform duration-200 ${
              open ? "rotate-90" : ""
            }`}
          />
        </div>
      </Button>

      {open && (
        <div className="flex flex-col gap-2 last:mb-2">
          {module.lessons.map((lesson, i) => (
            <LessonRow
              key={lesson.id}
              lesson={lesson}
              index={i}
              enrolled={enrolled}
              isActive={lesson.id === activeLessonId}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function LessonRow({
  lesson,
  index,
  enrolled,
  isActive,
}: {
  lesson: CourseLesson;
  index: number;
  enrolled: boolean;
  isActive: boolean;
}) {
  const accessible = enrolled || lesson.is_preview;
  const [progress, setProgress] = useState(0);
  const params = useParams();
  const academySlug = params.academySlug as string;
  const courseSlug = params.courseSlug as string;

  useEffect(() => {
    setProgress(Math.random() * 100);
  }, []);

  const content = (
    <div
      className={`group flex items-center justify-between gap-4 rounded-full px-2 py-1 text-sm transition-colors ${
        accessible
          ? "hover:bg-muted/60 cursor-pointer"
          : "cursor-default opacity-50"
      } ${isActive && "bg-muted/60"}`}
    >
      <div className="flex items-center gap-4">
        <Button
          size="icon-lg"
          className={cn("", {
            "text-muted-foreground": !isActive,
          })}
          variant="ghost"
        >
          {isActive ? (
            <Pause className="size-3" fill="currentColor" />
          ) : (
            <Play className="size-3" fill="currentColor" />
          )}
        </Button>

        <span className="flex flex-col gap-1">
          <span
            className={cn(
              "text-foreground group-hover:text-foreground leading-snug",
              isActive && "text-foreground! font-medium"
            )}
          >
            {lesson.title}
          </span>
          <span
            className={cn(
              "text-muted-foreground text-xs",
              isActive && "font-medium"
            )}
          >
            {formatDuration(lesson.duration_seconds)}
          </span>
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {lesson.is_preview && !enrolled && (
          <Badge variant="secondary" className="px-2 py-0 text-xs">
            Preview
          </Badge>
        )}
        {lesson.completed && (
          <span className="mx-1 rounded-full bg-green-500 p-0.5">
            <Check className="size-3 text-white" />
          </span>
        )}
      </div>
    </div>
  );

  if (accessible) {
    return (
      <Link href={`/dashboard/courses/${courseSlug}/lessons/${lesson.id}`}>
        {content}
      </Link>
    );
  }

  return content;
}
