"use client";

import type { Database } from "@/types/supabase.types";
import { createContext, ReactNode, useContext } from "react";

type CourseRow = Database["public"]["Tables"]["courses"]["Row"];
type EnrollmentRow = Database["public"]["Tables"]["enrollments"]["Row"];

interface AcademyCourseContextType {
  course: CourseRow;
  enrollment: EnrollmentRow | null;
  tenantId: string;
}

const AcademyCourseContext = createContext<AcademyCourseContextType | null>(
  null
);

interface Props {
  children: ReactNode;
  course: CourseRow;
  enrollment: EnrollmentRow | null;
  tenantId: string;
}

export default function AcademyCourseProvider({
  children,
  course,
  enrollment,
  tenantId,
}: Props) {
  return (
    <AcademyCourseContext.Provider value={{ course, enrollment, tenantId }}>
      {children}
    </AcademyCourseContext.Provider>
  );
}

export function useCourse() {
  const ctx = useContext(AcademyCourseContext);
  if (!ctx) {
    throw new Error("useCourse must be used within CourseProvider");
  }
  return ctx;
}
