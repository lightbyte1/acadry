"use client";

import type { Database } from "@/types/supabase.types";
import { ReactNode, createContext, useContext } from "react";

type CourseRow = Database["public"]["Tables"]["courses"]["Row"];

interface StudioCourseContextType {
  course: CourseRow;
}

const StudioCourseContext = createContext<StudioCourseContextType | undefined>(
  undefined
);

interface StudioCourseProviderProps {
  children: ReactNode;
  course: CourseRow;
}

export function StudioCourseProvider({
  children,
  course,
}: StudioCourseProviderProps) {
  return (
    <StudioCourseContext.Provider value={{ course }}>
      {children}
    </StudioCourseContext.Provider>
  );
}

export function useStudioCourse(): StudioCourseContextType {
  const context = useContext(StudioCourseContext);

  if (!context) {
    throw new Error("useStudioCourse must be used within a StudioCourseProvider");
  }

  return context;
}
