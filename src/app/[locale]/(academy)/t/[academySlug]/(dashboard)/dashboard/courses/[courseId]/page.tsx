"use client";

import CourseBreadcrumb from "@/components/academy/courses/CourseBreadcrumb";
import CourseHero from "@/components/academy/courses/CourseHero";
import CourseModules from "@/components/academy/courses/CourseModules";
import CourseTabs from "@/components/academy/courses/CourseTabs";
import CourseVideoPlayer from "@/components/academy/courses/CourseVideoPlayer";
import { Course } from "@/components/academy/courses/types";
import { useState } from "react";

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MOCK_COURSE: Course = {
  id: "figma-a-to-z",
  title: "Figma from A to Z",
  category: "UI / UX Design",
  price: "$49",
  previewVideoUrl: "https://www.youtube.com/watch?v=IOuG6WSh_-g", // set to a URL string to show preview trailer
  rating: 4.5,
  reviewCount: 126,
  lessons: 38,
  duration: "4h 30min",
  description:
    "Unlock the power of Figma, the leading collaborative design tool, with our comprehensive online course. Whether you're a novice or looking to enhance your skills, this course will guide you through Figma's robust features and workflows. Perfect for UI/UX designers, product managers, and anyone interested in modern design tools.",
  whatYoullLearn: [
    "Setting up the environment",
    "Advanced component workflows",
    "Auto-layout mastery",
    "Prototyping & transitions",
    "Design systems & tokens",
    "Collaboration & handoff",
    "Responsive design techniques",
    "Exporting for production",
  ],
  instructor: {
    name: "Crystal Lucas",
    title: "UI/UX Specialist",
    rating: 4.8,
    students: 14200,
    courses: 8,
    bio: "Crystal is a seasoned UI/UX designer with over a decade of experience at top-tier product companies. She has shipped design systems used by millions and loves teaching practical, real-world design skills.",
  },
  modules: [
    {
      id: "m1",
      title: "Intro",
      lessons: [
        {
          id: "l1",
          title: "Introduction",
          duration: "2:00",
          isPreview: true,
          completed: true,
        },
        {
          id: "l2",
          title: "What is Figma?",
          duration: "5:00",
          isPreview: true,
          completed: true,
        },
        {
          id: "l3",
          title: "Understanding Figma",
          duration: "12:00",
          isPreview: false,
          completed: false,
        },
        {
          id: "l4",
          title: "UI tour",
          duration: "3:00",
          isPreview: false,
          completed: false,
        },
      ],
    },
    {
      id: "m2",
      title: "Intermediate Level Stuff",
      lessons: [
        {
          id: "l5",
          title: "Frames & Groups",
          duration: "8:00",
          isPreview: false,
          completed: false,
        },
        {
          id: "l6",
          title: "Auto Layout",
          duration: "14:00",
          isPreview: false,
          completed: false,
        },
        {
          id: "l7",
          title: "Components Deep Dive",
          duration: "18:00",
          isPreview: false,
          completed: false,
        },
      ],
    },
    {
      id: "m3",
      title: "Advanced Stuff",
      lessons: [
        {
          id: "l8",
          title: "Variables & Tokens",
          duration: "11:00",
          isPreview: false,
          completed: false,
        },
        {
          id: "l9",
          title: "Advanced Prototyping",
          duration: "9:00",
          isPreview: false,
          completed: false,
        },
      ],
    },
    {
      id: "m4",
      title: "Imports & Graphics",
      lessons: [
        {
          id: "l10",
          title: "Importing Assets",
          duration: "6:00",
          isPreview: false,
          completed: false,
        },
        {
          id: "l11",
          title: "Working with Images",
          duration: "7:00",
          isPreview: false,
          completed: false,
        },
      ],
    },
    {
      id: "m5",
      title: "Summary",
      lessons: [
        {
          id: "l12",
          title: "What we covered",
          duration: "4:00",
          isPreview: true,
          completed: false,
        },
        {
          id: "l13",
          title: "Next steps",
          duration: "4:00",
          isPreview: false,
          completed: false,
        },
      ],
    },
  ],
  files: [
    { id: "f1", name: "Course Starter Kit.zip", type: "zip", size: "8.2 MB" },
    {
      id: "f2",
      name: "Design System Template.fig",
      type: "other",
      size: "3.1 MB",
    },
    {
      id: "f3",
      name: "Lecture Notes — Intro.pdf",
      type: "pdf",
      size: "1.2 MB",
      lessonId: "l1",
      lessonTitle: "Introduction",
    },
    {
      id: "f4",
      name: "Auto Layout Cheatsheet.pdf",
      type: "pdf",
      size: "0.8 MB",
      lessonId: "l6",
      lessonTitle: "Auto Layout",
    },
    {
      id: "f5",
      name: "Component Exercises.zip",
      type: "zip",
      size: "4.5 MB",
      lessonId: "l7",
      lessonTitle: "Components Deep Dive",
    },
  ],
  reviews: [
    {
      id: "r1",
      author: "Amira K.",
      rating: 5,
      date: "March 2026",
      body: "One of the best Figma courses I've taken. Crystal explains concepts clearly and the exercises are very practical. Highly recommend.",
    },
    {
      id: "r2",
      author: "James T.",
      rating: 4,
      date: "February 2026",
      body: "Great content overall. I'd love a bit more depth on variables and tokens, but everything else is excellent.",
    },
    {
      id: "r3",
      author: "Sofia R.",
      rating: 5,
      date: "January 2026",
      body: "Crystal's teaching style is fantastic. I went from beginner to building full design systems in just a few weeks.",
    },
  ],
  faqs: [
    {
      id: "q1",
      question: "Do I need any prior design experience?",
      answer:
        "No prior experience is required. This course starts from the very basics and progressively builds up to advanced topics.",
    },
    {
      id: "q2",
      question: "Which version of Figma is used?",
      answer:
        "We use the latest version of Figma throughout the course. All content is kept up to date with Figma's releases.",
    },
    {
      id: "q3",
      question: "Will I get a certificate on completion?",
      answer:
        "Yes, you'll receive a certificate of completion that you can share on LinkedIn or add to your portfolio.",
    },
    {
      id: "q4",
      question: "How long do I have access to the course?",
      answer:
        "Lifetime access. Once enrolled, you can revisit any lesson at any time, including all future updates.",
    },
  ],
};

// ─── Derived stats ────────────────────────────────────────────────────────────
const totalLessons = MOCK_COURSE.modules.reduce(
  (s, m) => s + m.lessons.length,
  0
);
const completedLessons = MOCK_COURSE.modules.reduce(
  (s, m) => s + m.lessons.filter((l) => l.completed).length,
  0
);

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function CoursePage() {
  const [enrolled, setEnrolled] = useState(true);
  const course = MOCK_COURSE;

  return (
    <div className="container flex flex-col gap-6 px-24">
      <CourseBreadcrumb category={course.category} courseTitle={course.title} />

      <CourseHero
        course={course}
        enrolled={enrolled}
        onEnroll={() => setEnrolled(true)}
      />

      {/* Two-column layout: video+tabs left, modules right */}
      <div className="flex flex-col gap-8 py-4 lg:flex-row lg:items-start">
        {/* Left column */}
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <CourseVideoPlayer
            enrolled={enrolled}
            previewVideoUrl={"https://www.youtube.com/watch?v=IOuG6WSh_-g"}
            price={course.price}
            onEnroll={() => setEnrolled(true)}
          />
          <CourseTabs course={course} enrolled={enrolled} />
        </div>

        {/* Right panel — sticky on desktop, below video on mobile */}
        <div className="w-full lg:sticky lg:top-6 lg:w-108 xl:w-124">
          <CourseModules
            modules={course.modules}
            enrolled={enrolled}
            totalLessons={totalLessons}
            completedLessons={completedLessons}
          />
        </div>
      </div>
    </div>
  );
}
