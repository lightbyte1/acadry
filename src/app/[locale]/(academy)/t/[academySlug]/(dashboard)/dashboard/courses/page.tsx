"use client";

import { MOCK_COURSES } from "@/components/academy/courses/AcademyResumeCoursesShow";
import CourseCard from "@/components/academy/courses/CourseCard";
import PublicCourseCard from "@/components/academy/courses/PublicCourseCard";
import CoursesSkeleton from "@/components/academy/courses/CoursesSkeleton";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const CATEGORIES = Array.from(
  new Set(MOCK_COURSES.map((c) => c.category))
).sort();

type SortKey = "title-asc" | "title-desc" | "progress" | "lessons";

const IN_PROGRESS = MOCK_COURSES.filter(
  (c) => c.completed > 0 && c.completed < c.lessons
);
const RECOMMENDED = MOCK_COURSES.filter(
  (c) => c.completed === 0 || c.completed === c.lessons
);

export default function CoursesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState<SortKey>("title-asc");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 400);
    return () => clearTimeout(timer);
  }, []);

  const matchesSearch = (c: (typeof MOCK_COURSES)[number]) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.category.toLowerCase().includes(searchQuery.toLowerCase());

  const matchesCategory = (c: (typeof MOCK_COURSES)[number]) =>
    category === "all" || c.category === category;

  const sorter = (
    a: (typeof MOCK_COURSES)[number],
    b: (typeof MOCK_COURSES)[number]
  ) => {
    const pctA = a.completed / a.lessons;
    const pctB = b.completed / b.lessons;
    switch (sort) {
      case "title-asc":
        return a.title.localeCompare(b.title);
      case "title-desc":
        return b.title.localeCompare(a.title);
      case "progress":
        return pctB - pctA;
      case "lessons":
        return b.lessons - a.lessons;
    }
  };

  const myCourses = useMemo(
    () =>
      IN_PROGRESS.filter((c) => matchesSearch(c) && matchesCategory(c)).sort(
        sorter
      ),
    [searchQuery, category, sort]
  );

  const recommended = useMemo(
    () =>
      RECOMMENDED.filter((c) => matchesSearch(c) && matchesCategory(c)).sort(
        sorter
      ),
    [searchQuery, category, sort]
  );

  const hasActiveFilters = searchQuery || category !== "all";

  return (
    <div className="flex flex-col gap-6 pt-4 sm:gap-6 sm:pt-6">
      <div className="flex w-full items-center justify-between">
        <div>
          <h3 className="text-3xl font-medium tracking-tight">All Courses</h3>
          <p className="text-muted-foreground text-sm">
            {MOCK_COURSES.length} courses available
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-0 flex-1 sm:max-w-xs">
            <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              className="rounded-lg pl-9"
              placeholder="Search by title or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
            <SelectTrigger className="w-36 rounded-lg">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="title-asc">Title A-Z</SelectItem>
              <SelectItem value="title-desc">Title Z-A</SelectItem>
              <SelectItem value="progress">Progress</SelectItem>
              <SelectItem value="lessons">Lessons</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Tabs value={category} onValueChange={setCategory}>
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="all">All</TabsTrigger>
          {CATEGORIES.map((cat) => (
            <TabsTrigger key={cat} value={cat}>
              {cat}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {loading ? (
        <CoursesSkeleton count={6} />
      ) : myCourses.length === 0 && recommended.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-20">
          <div className="bg-muted flex size-12 items-center justify-center rounded-full">
            <BookOpen className="text-muted-foreground size-6" />
          </div>
          <p className="text-muted-foreground text-lg font-medium">
            {hasActiveFilters
              ? "No courses match your filters"
              : "No courses available"}
          </p>
          <p className="text-muted-foreground text-sm">
            {hasActiveFilters
              ? "Try a different category or search term"
              : "Courses will appear here once you enroll"}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {myCourses.length > 0 && (
            <section>
              <div className="mb-4 flex items-center gap-2">
                <h4 className="text-xl font-medium">My Courses</h4>
                <span className="text-muted-foreground text-sm">
                  ({myCourses.length})
                </span>
              </div>
              <div className="grid w-full gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {myCourses.map((course, i) => (
                  <CourseCard key={course.id} course={course} index={i} />
                ))}
              </div>
            </section>
          )}

          {recommended.length > 0 && (
            <section>
              <div className="mb-4 flex items-center gap-2">
                <h4 className="text-xl font-medium">Recommended</h4>
                <span className="text-muted-foreground text-sm">
                  ({recommended.length})
                </span>
              </div>
              <div className="grid w-full gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {recommended.map((course, i) => (
                  <PublicCourseCard key={course.id} course={course} index={i} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
