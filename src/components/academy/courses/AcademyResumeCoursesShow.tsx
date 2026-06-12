"use client";

import ResumeCourseCard from "@/components/academy/courses/ResumeCourseCard";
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
    price: "Free",
    rating: 4.5,
    createdAt: "2025-01-15T10:00:00Z",
    lastUpdatedAt: "2025-10-20T14:30:00Z",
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
    price: "Free",
    rating: 4.7,
    createdAt: "2025-02-03T09:15:00Z",
    lastUpdatedAt: "2025-11-12T11:00:00Z",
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
    price: "$29.99",
    rating: 4.3,
    createdAt: "2025-02-20T14:00:00Z",
    lastUpdatedAt: "2025-12-05T08:45:00Z",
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
    price: "$49.99",
    rating: 4.8,
    createdAt: "2025-03-01T08:30:00Z",
    lastUpdatedAt: "2026-01-18T16:00:00Z",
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
    price: "Free",
    rating: 4.6,
    createdAt: "2025-03-10T11:20:00Z",
    lastUpdatedAt: "2026-02-22T09:10:00Z",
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
    price: "Free",
    rating: 4.2,
    createdAt: "2025-03-22T16:45:00Z",
    lastUpdatedAt: "2026-03-10T14:30:00Z",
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
    price: "$39.99",
    rating: 4.4,
    createdAt: "2025-04-02T07:00:00Z",
    lastUpdatedAt: "2026-03-28T12:15:00Z",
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
    price: "Free",
    rating: 4.1,
    createdAt: "2025-04-10T13:30:00Z",
    lastUpdatedAt: "2025-12-15T10:00:00Z",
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
    price: "$29.99",
    rating: 4.5,
    createdAt: "2025-04-18T09:00:00Z",
    lastUpdatedAt: "2026-04-05T15:45:00Z",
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
    price: "$59.99",
    rating: 4.9,
    createdAt: "2025-05-01T10:15:00Z",
    lastUpdatedAt: "2026-04-20T11:30:00Z",
  },
  {
    id: "11",
    title: "French Conversation",
    description: "Practice everyday French through dialogues and role-play.",
    lessons: 10,
    completed: 10,
    category: "Languages",
    nextLesson: "Ordering at a Restaurant",
    price: "$19.99",
    rating: 4.0,
    createdAt: "2025-05-08T14:30:00Z",
    lastUpdatedAt: "2026-01-30T09:00:00Z",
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
    price: "$39.99",
    rating: 3.8,
    createdAt: "2025-05-15T12:00:00Z",
    lastUpdatedAt: "2026-05-02T16:20:00Z",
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
    price: "Free",
    rating: 4.3,
    createdAt: "2025-05-22T08:45:00Z",
    lastUpdatedAt: "2026-04-15T13:00:00Z",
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
    price: "$49.99",
    rating: 4.7,
    createdAt: "2025-06-01T10:30:00Z",
    lastUpdatedAt: "2026-05-10T14:00:00Z",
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
    price: "Free",
    rating: 3.5,
    createdAt: "2025-06-10T15:00:00Z",
    lastUpdatedAt: "2026-03-15T10:30:00Z",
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
    price: "$29.99",
    rating: 4.6,
    createdAt: "2025-06-20T09:30:00Z",
    lastUpdatedAt: "2026-05-25T11:45:00Z",
  },
];

const IN_PROGRESS = MOCK_COURSES.filter(
  (c) => c.completed > 0 && c.completed < c.lessons
);

export default function AcademyResumeCoursesShow() {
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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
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

      {/* Cards */}
      {isSingle ? (
        <>
          <div className="md:hidden">
            <ResumeCourseCard course={courses[0]} variant="single" />
          </div>
          <div className="hidden md:block">
            <ResumeCourseCard course={courses[0]} variant="full" />
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => (
            <ResumeCourseCard
              key={course.id}
              course={course}
              variant="single"
            />
          ))}
        </div>
      )}
    </div>
  );
}
