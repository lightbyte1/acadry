"use client";

import { MOCK_COURSES } from "@/components/academy/courses/AcademyResumeCoursesShow";
import CourseSection from "@/components/academy/courses/CourseSection";
import CoursesFilters, {
  SortKey,
} from "@/components/academy/courses/CoursesFilters";
import CoursesSkeleton from "@/components/academy/courses/CoursesSkeleton";
import OwnedCourseCard from "@/components/academy/courses/OwnedCourseCard";
import PublicCourseCard from "@/components/academy/courses/PublicCourseCard";
import { BookOpen } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const CATEGORIES = Array.from(
  new Set(MOCK_COURSES.map((c) => c.category))
).sort();

const IN_PROGRESS = MOCK_COURSES.filter(
  (c) => c.completed > 0 && c.completed < c.lessons
);
const RECOMMENDED = MOCK_COURSES.filter(
  (c) => c.completed === 0 || c.completed === c.lessons
);

// Enrich recommended with mock price/rating for PublicCourseCard
const RECOMMENDED_PUBLIC = RECOMMENDED.map((c, i) => ({
  ...c,
  price: i % 3 === 0 ? "Free" : `$${(19 + (i % 4) * 10).toString()}`,
  rating: parseFloat((3.8 + (i % 12) * 0.1).toFixed(1)),
  createdAt: c.completed === 0 ? "2025-01-15" : "2025-08-01",
  lastUpdatedAt: "2026-03-10",
}));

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
    switch (sort) {
      case "title-asc":
        return a.title.localeCompare(b.title);
      case "title-desc":
        return b.title.localeCompare(a.title);
      case "progress":
        return b.completed / b.lessons - a.completed / a.lessons;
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
      RECOMMENDED_PUBLIC.filter(
        (c) => matchesSearch(c) && matchesCategory(c)
      ).sort(sorter),
    [searchQuery, category, sort]
  );

  const isEmpty = myCourses.length === 0 && recommended.length === 0;

  return (
    <div className="flex flex-col gap-6 pt-4 sm:gap-8 sm:pt-6">
      {/* Page header */}
      <div>
        <h3 className="text-3xl font-medium tracking-tight">All Courses</h3>
        <p className="text-muted-foreground text-sm">
          {MOCK_COURSES.length} courses available
        </p>
      </div>

      {/* Filters */}
      <CoursesFilters
        categories={CATEGORIES}
        searchQuery={searchQuery}
        category={category}
        sort={sort}
        onSearch={setSearchQuery}
        onCategory={setCategory}
        onSort={setSort}
      />

      {/* Content */}
      {loading ? (
        <CoursesSkeleton count={6} />
      ) : isEmpty ? (
        <div className="flex flex-col items-center gap-4 py-20">
          <div className="bg-muted flex size-12 items-center justify-center rounded-full">
            <BookOpen className="text-muted-foreground size-6" />
          </div>
          <p className="text-muted-foreground font-medium">
            {searchQuery || category !== "all"
              ? "No courses match your filters"
              : "No courses available"}
          </p>
          <p className="text-muted-foreground text-sm">
            {searchQuery || category !== "all"
              ? "Try a different category or search term"
              : "Courses will appear here once you enroll"}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-10">
          {myCourses.length > 0 && (
            <CourseSection title="My Courses" count={myCourses.length}>
              {myCourses.map((course, i) => (
                <OwnedCourseCard key={course.id} course={course} index={i} />
              ))}
            </CourseSection>
          )}

          {recommended.length > 0 && (
            <CourseSection title="Recommended" count={recommended.length}>
              {recommended.map((course, i) => (
                <PublicCourseCard key={course.id} course={course} index={i} />
              ))}
            </CourseSection>
          )}
        </div>
      )}
    </div>
  );
}
