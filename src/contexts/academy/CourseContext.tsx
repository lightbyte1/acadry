"use client";

import { createContext, ReactNode, useContext } from "react";
import type { Database } from "@/types/supabase.types";

type CourseRow = Database["public"]["Tables"]["courses"]["Row"];
type EnrollmentRow = Database["public"]["Tables"]["enrollments"]["Row"];

interface CourseContextType {
  course: CourseRow;
  enrollment: EnrollmentRow | null;
  tenantId: string;
}

const CourseContext = createContext<CourseContextType | null>(null);

interface Props {
  children: ReactNode;
  course: CourseRow;
  enrollment: EnrollmentRow | null;
  tenantId: string;
}

export default function CourseProvider({
  children,
  course,
  enrollment,
  tenantId,
}: Props) {
  return (
    <CourseContext.Provider value={{ course, enrollment, tenantId }}>
      {children}
    </CourseContext.Provider>
  );
}

export function useCourse() {
  const ctx = useContext(CourseContext);
  if (!ctx) {
    throw new Error("useCourse must be used within CourseProvider");
  }
  return ctx;
}
