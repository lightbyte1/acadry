"use client";

import CourseFAQ from "@/components/academy/courses/tabs/CourseFAQ";
import CourseFiles from "@/components/academy/courses/tabs/CourseFiles";
import CourseOverview from "@/components/academy/courses/tabs/CourseOverview";
import CourseReviews from "@/components/academy/courses/tabs/CourseReviews";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Course } from "./types";

interface CourseTabsProps {
  course: Course;
  enrolled: boolean;
}

export default function CourseTabs({ course, enrolled }: CourseTabsProps) {
  return (
    <Tabs defaultValue="overview">
      <TabsList className="h-auto w-full justify-start gap-1 rounded-none bg-transparent p-0">
        {(["overview", "files", "reviews", "faq"] as const).map((tab) => (
          <TabsTrigger
            key={tab}
            value={tab}
            className="data-[state=active]:border-foreground border-transparent p-2 text-sm capitalize data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            {tab === "overview"
              ? "Overview"
              : tab === "files"
                ? "Course Files"
                : tab === "reviews"
                  ? "Reviews"
                  : "FAQ"}
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value="overview" className="mt-6">
        <CourseOverview course={course} />
      </TabsContent>

      <TabsContent value="files" className="mt-6">
        <CourseFiles files={course.files} enrolled={enrolled} />
      </TabsContent>

      <TabsContent value="reviews" className="mt-6">
        <CourseReviews
          reviews={course.reviews}
          rating={course.rating}
          reviewCount={course.reviewCount}
        />
      </TabsContent>

      <TabsContent value="faq" className="mt-6">
        <CourseFAQ faqs={course.faqs} />
      </TabsContent>
    </Tabs>
  );
}
