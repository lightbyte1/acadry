import type { Tables } from "@/types/supabase.types";

export type CourseRow = Tables<"courses">;
export type ModuleRow = Tables<"course_modules">;
export type LessonRow = Tables<"lessons">;
export type CourseFileRow = Tables<"course_files">;
export type ReviewRow = Tables<"course_reviews">;
export type FAQRow = Tables<"course_faqs">;

export interface CourseLesson extends LessonRow {
  duration: string;
  completed: boolean;
}

export interface CourseModule extends ModuleRow {
  lessons: CourseLesson[];
  totalDuration: string;
}

export interface Course {
  id: string;
  title: string;
  category: string;
  description: string;
  lessons: number;
  rate: number;
  price: number;
  thumbnailUrl?: string;
  modules: CourseModule[];
  files: (CourseFileRow & { lesson?: { title: string } | null })[];
  reviews: ReviewRow[];
  faqs: FAQRow[];
}

export interface Instructor {
  id: string;
  name: string;
  title: string;
  avatar?: string;
  rating: number;
  students: number;
  courses: number;
  bio: string;
}
