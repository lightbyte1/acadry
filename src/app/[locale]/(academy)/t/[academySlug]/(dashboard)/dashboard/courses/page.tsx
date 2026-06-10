"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BookOpen, Search } from "lucide-react";
import { useMemo, useState } from "react";

const MOCK_COURSES = [
  { id: "1", title: "Introduction to Algebra", description: "Master the fundamentals of algebra including equations, inequalities, and functions.", lessons: 24, completed: 12 },
  { id: "2", title: "World History: Ancient Civilizations", description: "Explore the rise and fall of ancient empires from Mesopotamia to Rome.", lessons: 18, completed: 18 },
  { id: "3", title: "Creative Writing Workshop", description: "Develop your storytelling skills through narrative techniques and creative exercises.", lessons: 12, completed: 3 },
  { id: "4", title: "Physics: Mechanics & Motion", description: "Understand the laws that govern motion, force, and energy in the physical world.", lessons: 30, completed: 0 },
  { id: "5", title: "Introduction to Programming", description: "Learn the basics of coding with Python through hands-on projects.", lessons: 20, completed: 8 },
  { id: "6", title: "Spanish for Beginners", description: "Build a strong foundation in Spanish with practical vocabulary and grammar.", lessons: 15, completed: 0 },
];

function CourseCard({ course }: { course: typeof MOCK_COURSES[number] }) {
  const progress = Math.round((course.completed / course.lessons) * 100);

  return (
    <Card hoverable href={`/dashboard/courses/${course.id}`} className="w-full max-w-sm">
      <CardHeader>
        <div className="flex items-center gap-4">
          <Avatar className="size-10 rounded-full">
            <AvatarFallback className="bg-gradient-to-tl from-[var(--color-1)] via-[var(--color-2)] to-[var(--color-3)] text-xs text-white">
              {course.title.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col gap-1">
            <CardTitle className="text-sm font-medium">{course.title}</CardTitle>
            <CardDescription className="text-xs">
              {course.lessons} lessons · {course.completed} completed
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-3">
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
      </CardContent>
    </Card>
  );
}

export default function CoursesPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCourses = useMemo(
    () =>
      MOCK_COURSES.filter((c) =>
        c.title.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [searchQuery]
  );

  return (
    <div className="container-7xl flex flex-col gap-6 p-6">
      <div className="flex items-center justify-between gap-4 max-sm:flex-col max-sm:items-stretch">
        <div>
          <h3 className="text-2xl font-normal tracking-tight">My Courses</h3>
          <p className="text-muted-foreground text-sm">Continue learning where you left off</p>
        </div>
        <div className="relative">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            className="rounded-lg pl-9"
            placeholder="Search courses..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {filteredCourses.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-20">
          <div className="bg-muted flex size-12 items-center justify-center rounded-full">
            <BookOpen className="text-muted-foreground size-6" />
          </div>
          <p className="text-muted-foreground text-lg font-medium">No courses found</p>
          <p className="text-muted-foreground text-sm">Try adjusting your search terms</p>
        </div>
      ) : (
        <div className="grid w-full gap-4 max-md:grid-cols-2 max-sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
          {filteredCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}
