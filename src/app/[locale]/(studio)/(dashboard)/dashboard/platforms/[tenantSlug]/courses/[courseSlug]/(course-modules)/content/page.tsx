// app/.../content/page.tsx — drastically simplified
"use client";
import EmptyState from "@/components/shared/EmptyState";
import { LessonEditor } from "@/components/studio/courses/content-management/LessonEditor";
import { useStudioCourse } from "@/contexts/studio/StudioCourseContext";
import {
  useCourseContent,
  useCreateModule,
} from "@/hooks/queries/studio/courses/course-content";
import { useCourseContentSelection } from "@/hooks/studio/courses/useCourseContentSelection";
import { BookOpen, FileText, Plus } from "lucide-react";

export default function StudioCourseContentPage() {
  const { course } = useStudioCourse();
  const { selectedLessonId, selectCourse } = useCourseContentSelection();
  const { data: modules } = useCourseContent(course.id);
  const createModule = useCreateModule(course.id);

  if (selectedLessonId) {
    return (
      <LessonEditor
        key={selectedLessonId}
        courseId={course.id}
        lessonId={selectedLessonId}
        onBack={selectCourse}
        onDeleted={selectCourse}
      />
    );
  }

  return (modules ?? []).length === 0 ? (
    <EmptyState
      icon={<BookOpen />}
      title="No content yet"
      description="Create your first module to start building this course."
      action={{
        label: "Add module",
        icon: <Plus />,
        onAction: () =>
          createModule.mutate({ title: "New module", sortOrder: 0 }),
      }}
      centrlized
    />
  ) : (
    <EmptyState
      icon={<FileText />}
      title="Select a lesson"
      description="Choose a lesson from the left to begin editing."
      centrlized
    />
  );
}
