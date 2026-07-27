"use client";

import OwnedCourseCard from "@/components/academy/courses/OwnedCourseCard";
import { useTenantCourses } from "@/hooks/queries/shared/courses";
import { Link } from "@/i18n/navigation";
import { BookOpen } from "lucide-react";

export const MOCK_COURSES = [
  {
    id: "1",
    title: "Introduction to Algebra",
    description:
      "Master the fundamentals of algebra including equations, inequalities, and functions.",
    lessons: 24,
    completed: 12,
    category: "Mathematics",
    nextLesson: "Linear Equations",
  },
  {
    id: "2",
    title: "World History: Ancient Civilizations",
    description:
      "Explore the rise and fall of ancient empires from Mesopotamia to Rome.",
    lessons: 18,
    completed: 18,
    category: "History",
    nextLesson: "The Roman Republic",
  },
  {
    id: "3",
    title: "Creative Writing Workshop",
    description:
      "Develop your storytelling skills through narrative techniques and creative exercises.",
    lessons: 12,
    completed: 3,
    category: "Writing",
    nextLesson: "Character Development",
  },
  {
    id: "4",
    title: "Physics: Mechanics & Motion",
    description:
      "Understand the laws that govern motion, force, and energy in the physical world.",
    lessons: 30,
    completed: 0,
    category: "Physics",
    nextLesson: "Newton's Laws of Motion",
  },
  {
    id: "5",
    title: "Introduction to Programming",
    description:
      "Learn the basics of coding with Python through hands-on projects.",
    lessons: 20,
    completed: 8,
    category: "Computer Science",
    nextLesson: "Variables & Data Types",
  },
  {
    id: "6",
    title: "Spanish for Beginners",
    description:
      "Build a strong foundation in Spanish with practical vocabulary and grammar.",
    lessons: 15,
    completed: 0,
    category: "Languages",
    nextLesson: "Basic Greetings",
  },
  {
    id: "7",
    title: "Calculus I: Limits & Derivatives",
    description:
      "Dive into differential calculus and the mathematics of change.",
    lessons: 28,
    completed: 7,
    category: "Mathematics",
    nextLesson: "Derivative Rules",
  },
  {
    id: "8",
    title: "English Literature: Shakespeare",
    description:
      "Analyze the plays and sonnets of William Shakespeare in depth.",
    lessons: 14,
    completed: 14,
    category: "Literature",
    nextLesson: "Hamlet: Act I",
  },
  {
    id: "9",
    title: "Digital Art Fundamentals",
    description:
      "Learn composition, color theory, and digital painting techniques.",
    lessons: 22,
    completed: 5,
    category: "Art & Design",
    nextLesson: "Color Theory",
  },
  {
    id: "10",
    title: "Machine Learning 101",
    description:
      "Explore supervised and unsupervised learning with real datasets.",
    lessons: 26,
    completed: 0,
    category: "Computer Science",
    nextLesson: "Supervised Learning",
  },
  {
    id: "11",
    title: "French Conversation",
    description: "Practice everyday French through dialogues and role-play.",
    lessons: 10,
    completed: 10,
    category: "Languages",
    nextLesson: "Ordering at a Restaurant",
  },
  {
    id: "12",
    title: "Statistics & Probability",
    description:
      "Understand data distributions, hypothesis testing, and statistical inference.",
    lessons: 20,
    completed: 2,
    category: "Mathematics",
    nextLesson: "Normal Distribution",
  },
  {
    id: "13",
    title: "Philosophy: Ethics & Morality",
    description:
      "Examine ethical frameworks from Aristotle to modern thinkers.",
    lessons: 16,
    completed: 0,
    category: "Philosophy",
    nextLesson: "Utilitarianism",
  },
  {
    id: "14",
    title: "Web Development with Next.js",
    description:
      "Build full-stack applications with React, Next.js, and Tailwind CSS.",
    lessons: 35,
    completed: 15,
    category: "Computer Science",
    nextLesson: "Server Components",
  },
  {
    id: "15",
    title: "Biology: Cell Structure",
    description:
      "Discover the building blocks of life from organelles to cell division.",
    lessons: 12,
    completed: 6,
    category: "Biology",
    nextLesson: "Mitosis",
  },
  {
    id: "16",
    title: "Music Theory for Beginners",
    description:
      "Learn to read music, understand scales, and compose simple melodies.",
    lessons: 18,
    completed: 1,
    category: "Music",
    nextLesson: "Note Values",
  },
];

const IN_PROGRESS = MOCK_COURSES.filter(
  (c) => c.completed > 0 && c.completed < c.lessons
);

export default function AcademyResumeCoursesShow({
  academySlug,
}: {
  academySlug: string;
}) {
  const { data: tenantCourses } = useTenantCourses(academySlug);
  console.log(tenantCourses);
  const courses = IN_PROGRESS.slice(0, 3);
  const isSingle = courses.length === 1;

  if (courses.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-20">
        <div className="bg-muted flex size-12 items-center justify-center rounded-full">
          <BookOpen className="text-muted-foreground size-6" />
        </div>
        <p className="text-muted-foreground font-medium">
          No courses in progress
        </p>
        <p className="text-muted-foreground text-sm">
          Enroll in a course to get started
        </p>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-4 pt-4 sm:gap-6 sm:pt-6">
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <h3 className="text-2xl font-medium tracking-tight">
            Continue learning
          </h3>
          <p className="text-muted-foreground text-sm">
            Pick up right where you left off
          </p>
        </div>
        <Link className="text-sm hover:underline" href="/dashboard/courses">
          Show all
        </Link>
      </div>

      {isSingle ? (
        <>
          <div className="md:hidden">
            <OwnedCourseCard course={courses[0]} variant="card" />
          </div>
          <div className="hidden md:block">
            <OwnedCourseCard course={courses[0]} variant="row" />
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((course, i) => (
            <OwnedCourseCard
              key={course.id}
              course={course}
              index={i}
              variant="card"
            />
          ))}
        </div>
      )}
    </div>
  );
}
