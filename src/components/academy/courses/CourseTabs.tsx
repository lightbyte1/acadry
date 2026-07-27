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
      <TabsList className="h-auto w-full justify-start">
        {(["overview", "files", "reviews", "faq"] as const).map((tab) => (
          <TabsTrigger
            key={tab}
            value={tab}
            className="data-[state=active]:bg-muted-foreground/20 p-2 text-sm capitalize data-[state=active]:shadow-none"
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

      <TabsContent value="overview">
        <CourseOverview course={course} />
      </TabsContent>

      <TabsContent value="files">
        <CourseFiles files={course.files} enrolled={enrolled} />
      </TabsContent>

      <TabsContent value="reviews">
        <CourseReviews
          reviews={course.reviews}
          rating={course.rate}
          reviewCount={course.reviews.length}
        />
      </TabsContent>

      <TabsContent value="faq">
        <CourseFAQ faqs={course.faqs} />
      </TabsContent>
    </Tabs>
  );
}
