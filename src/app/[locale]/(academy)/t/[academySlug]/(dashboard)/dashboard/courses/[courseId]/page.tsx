"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ChevronLeft, CheckCircle2, Circle, PlayCircle, FileText, Clock } from "lucide-react";

const MOCK_MODULES = [
  {
    id: "m1",
    title: "Chapter 1: Foundations",
    lessons: [
      { id: "l1", title: "Introduction & Overview", duration: "12:30", type: "video", completed: true },
      { id: "l2", title: "Core Concepts Explained", duration: "18:45", type: "video", completed: true },
      { id: "l3", title: "Practice Exercise 1", duration: "10:00", type: "article", completed: false },
    ],
  },
  {
    id: "m2",
    title: "Chapter 2: Building Blocks",
    lessons: [
      { id: "l4", title: "Advanced Techniques", duration: "22:15", type: "video", completed: false },
      { id: "l5", title: "Real-World Examples", duration: "15:30", type: "video", completed: false },
      { id: "l6", title: "Knowledge Check", duration: "8:00", type: "article", completed: false },
    ],
  },
  {
    id: "m3",
    title: "Chapter 3: Putting It Together",
    lessons: [
      { id: "l7", title: "Final Project Overview", duration: "5:00", type: "video", completed: false },
      { id: "l8", title: "Project Submission", duration: "0:00", type: "article", completed: false },
    ],
  },
];

const COURSE = {
  title: "Introduction to Algebra",
  description: "Master the fundamentals of algebra including equations, inequalities, and functions.",
  totalLessons: 24,
  completedLessons: 12,
};

export default function CourseDetailPage() {
  const progress = Math.round((COURSE.completedLessons / COURSE.totalLessons) * 100);

  return (
    <div className="container-7xl flex flex-col gap-6 p-6">
      <Button variant="ghost" size="sm" className="w-fit" asChild>
        <Link href="/dashboard/courses">
          <ChevronLeft className="mr-1 size-4" />
          Back to Courses
        </Link>
      </Button>

      <div className="rounded-xl border p-6 shadow-sm">
        <div className="flex items-start gap-4 max-sm:flex-col">
          <Avatar className="size-16 rounded-xl max-sm:size-12">
            <AvatarFallback className="bg-gradient-to-tl from-[var(--color-1)] via-[var(--color-2)] to-[var(--color-3)] text-lg text-white">
              IA
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-1 flex-col gap-2">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Badge variant="secondary" className="mb-2">In Progress</Badge>
                <h3 className="text-xl font-medium tracking-tight">{COURSE.title}</h3>
                <p className="text-muted-foreground mt-1 text-sm">{COURSE.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <FileText className="size-4" />
                {COURSE.totalLessons} lessons
              </span>
              <span className="text-muted-foreground flex items-center gap-1.5">
                <PlayCircle className="size-4" />
                {COURSE.completedLessons} completed
              </span>
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Clock className="size-4" />
                ~12h left
              </span>
            </div>
            <div className="mt-2 flex items-center gap-3">
              <div className="bg-muted relative h-2 flex-1 overflow-hidden rounded-full">
                <div
                  className="bg-primary h-full rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="text-muted-foreground min-w-8 text-right text-xs font-medium">
                {progress}%
              </span>
            </div>
          </div>
        </div>
      </div>

      <Accordion type="multiple" defaultValue={["m1"]} className="flex flex-col gap-2">
        {MOCK_MODULES.map((mod) => {
          const modCompleted = mod.lessons.every((l) => l.completed);
          return (
            <AccordionItem key={mod.id} value={mod.id} className="rounded-xl border px-6 shadow-sm">
              <AccordionTrigger className="py-4 hover:no-underline">
                <div className="flex items-center gap-3 text-left">
                  {modCompleted ? (
                    <CheckCircle2 className="size-5 shrink-0 text-emerald-500" />
                  ) : (
                    <Circle className="text-muted-foreground size-5 shrink-0" />
                  )}
                  <div>
                    <span className="text-sm font-medium">{mod.title}</span>
                    <p className="text-muted-foreground text-xs">
                      {mod.lessons.filter((l) => l.completed).length}/{mod.lessons.length} lessons
                    </p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <div className="ml-8 flex flex-col gap-1">
                  {mod.lessons.map((lesson) => (
                    <Link
                      key={lesson.id}
                      href={`/dashboard/courses/introduction-to-algebra/lessons/${lesson.id}`}
                      className={cn(
                        "hover:bg-muted flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors",
                        lesson.completed && "opacity-60"
                      )}
                    >
                      {lesson.type === "video" ? (
                        lesson.completed ? (
                          <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
                        ) : (
                          <PlayCircle className="text-muted-foreground size-4 shrink-0" />
                        )
                      ) : lesson.completed ? (
                        <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
                      ) : (
                        <FileText className="text-muted-foreground size-4 shrink-0" />
                      )}
                      <span className="flex-1 text-sm">{lesson.title}</span>
                      <span className="text-muted-foreground text-xs">{lesson.duration}</span>
                    </Link>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
    </div>
  );
}
