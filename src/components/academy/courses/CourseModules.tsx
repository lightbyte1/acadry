"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { CheckCircle2, ChevronDown, Lock, Play } from "lucide-react";
import { useState } from "react";
import type { Module } from "./types";

function LessonRow({
  lesson,
  index,
  enrolled,
}: {
  lesson: Module["lessons"][number];
  index: number;
  enrolled: boolean;
}) {
  const accessible = enrolled || lesson.isPreview;

  return (
    <div
      className={`flex items-center gap-3 rounded-3xl px-4 py-2 text-sm transition-colors ${
        accessible
          ? "hover:bg-muted/60 cursor-pointer"
          : "cursor-default opacity-50"
      }`}
    >
      {/* Status icon */}
      <div className="shrink-0">
        {lesson.completed ? (
          <CheckCircle2 className="size-4 text-emerald-500" />
        ) : accessible ? (
          <Play className="text-muted-foreground size-4" />
        ) : (
          <Lock className="text-muted-foreground size-4" />
        )}
      </div>

      {/* Title */}
      <span
        className={`flex-1 leading-snug ${lesson.completed ? "text-muted-foreground line-through" : ""}`}
      >
        {lesson.title}
      </span>

      {/* Right side */}
      <div className="flex shrink-0 items-center gap-2">
        {lesson.isPreview && !enrolled && (
          <Badge variant="secondary" className="px-2 py-0 text-xs">
            Preview
          </Badge>
        )}
        <span className="text-muted-foreground text-xs tabular-nums">
          {lesson.duration}
        </span>
      </div>
    </div>
  );
}

function ModuleAccordion({
  module,
  index,
  enrolled,
  defaultOpen,
}: {
  module: Module;
  index: number;
  enrolled: boolean;
  defaultOpen: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const totalDuration = module.lessons.length;
  const completed = module.lessons.filter((l) => l.completed).length;

  return (
    <div className="flex flex-col gap-2">
      {/* Module header */}
      <button
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "hover:bg-muted/40 flex w-full cursor-pointer items-center justify-between gap-4 rounded-3xl px-4 py-2 text-left transition-colors",
          index === 0 && "bg-accent"
        )}
      >
        <p className="text-sm font-medium">
          {String(index + 1).padStart(2, "0")}. {module.title}
        </p>
        <ChevronDown
          className={`text-muted-foreground size-4 shrink-0 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Lessons */}
      {open && (
        <div className="mx-2 flex flex-col gap-1 pb-2">
          {module.lessons.map((lesson, i) => (
            <LessonRow
              key={lesson.id}
              lesson={lesson}
              index={i}
              enrolled={enrolled}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface CourseModulesProps {
  modules: Module[];
  enrolled: boolean;
  totalLessons: number;
  completedLessons: number;
}

export default function CourseModules({
  modules,
  enrolled,
  totalLessons,
  completedLessons,
}: CourseModulesProps) {
  const progressPct = enrolled
    ? Math.round((completedLessons / totalLessons) * 100)
    : 0;

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border">
      {/* Panel header */}
      <div className="flex flex-col gap-4 border-b p-4 px-6">
        <div className="flex items-center justify-between">
          <p className="font-semibold">Course Content</p>
          <span className="text-muted-foreground text-xs">
            {totalLessons} lessons
          </span>
        </div>

        {/* Progress bar — only visible when enrolled */}
        {enrolled && (
          <div className="flex flex-col gap-2">
            <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
              <div
                className="bg-foreground h-full rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-muted-foreground text-xs leading-relaxed">
              <span className="text-foreground font-medium">
                {completedLessons}/{totalLessons}
              </span>{" "}
              completed ·{" "}
              <span className="text-foreground font-medium">
                {progressPct}%
              </span>
            </p>
          </div>
        )}
      </div>

      {/* Module list */}
      <div className="flex flex-col gap-1 overflow-y-auto p-4">
        {modules.map((module, i) => (
          <ModuleAccordion
            key={module.id}
            module={module}
            index={i}
            enrolled={enrolled}
            defaultOpen={i === 0}
          />
        ))}
      </div>
    </div>
  );
}
