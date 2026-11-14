import {
  createLesson,
  createModule,
  deleteLesson,
  deleteModule,
  fetchCourseContent,
  fetchLessonDetail,
  renameModule,
  updateLesson,
  type LessonDetail,
  type LessonPatch,
} from "@/lib/client/course/course-content.client";
import type { LessonMoveUpdate } from "@/lib/client/course/course-content.reorder";
import { createClient } from "@/supabase/client";
import type { ContentModule, LessonType } from "@/types/index.t";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const contentTreeKey = (courseId: string) =>
  ["course-content", courseId] as const;

export const lessonKey = (lessonId: string) => ["lesson", lessonId] as const;

export function useCourseContent(courseId: string) {
  return useQuery({
    queryKey: contentTreeKey(courseId),
    queryFn: () => fetchCourseContent(courseId),
  });
}

export function useLessonDetail(lessonId: string | null) {
  return useQuery({
    queryKey: lessonKey(lessonId ?? ""),
    queryFn: () => fetchLessonDetail(lessonId!),
    enabled: !!lessonId,
  });
}

export function useCreateModule(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: { title: string; sortOrder: number }) =>
      createModule(courseId, params.title, params.sortOrder),
    onSuccess: (module) => {
      queryClient.setQueryData(
        contentTreeKey(courseId),
        (modules: ContentModule[] | undefined) => [
          ...(modules ?? []),
          { ...module, lessons: [] },
        ]
      );
    },
  });
}

export function useRenameModule(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: { moduleId: string; title: string }) =>
      renameModule(params.moduleId, params.title),
    onSuccess: (module) => {
      queryClient.setQueryData(
        contentTreeKey(courseId),
        (modules: ContentModule[] | undefined) =>
          (modules ?? []).map((m) =>
            m.id === module.id ? { ...m, title: module.title } : m
          )
      );
    },
  });
}

export function useDeleteModule(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (moduleId: string) => deleteModule(moduleId),
    onSuccess: (_data, moduleId) => {
      queryClient.setQueryData(
        contentTreeKey(courseId),
        (modules: ContentModule[] | undefined) =>
          (modules ?? []).filter((m) => m.id !== moduleId)
      );
    },
  });
}

export function useReorderModules(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (updates: { id: string; sort_order: number }[]) =>
      Promise.all(
        updates.map((u) =>
          createClient()
            .from("course_modules")
            .update({ sort_order: u.sort_order })
            .eq("id", u.id)
        )
      ),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: contentTreeKey(courseId) });
    },
  });
}

export function useCreateLesson(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: {
      moduleId: string;
      title: string;
      sortOrder: number;
      lessonType: LessonType;
    }) => createLesson({ courseId, ...params }),
    onError: (error) => {
      console.log("ERROR:", error);
    },
    onSuccess: (lesson, params) => {
      queryClient.setQueryData(
        contentTreeKey(courseId),
        (modules: ContentModule[] | undefined) =>
          (modules ?? []).map((m) =>
            m.id === params.moduleId
              ? {
                  ...m,
                  lessons: [
                    ...m.lessons,
                    {
                      id: lesson.id,
                      title: params.title,
                      module_id: params.moduleId,
                      sort_order: params.sortOrder,
                      is_published: false,
                      is_preview: false,
                      lesson_type: params.lessonType,
                      duration_seconds: null,
                    },
                  ],
                }
              : m
          )
      );
    },
  });
}

export function useUpdateLesson(courseId: string, lessonId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (patch: LessonPatch) => updateLesson(lessonId, patch),
    onSuccess: (_data, patch) => {
      queryClient.setQueryData(
        contentTreeKey(courseId),
        (modules: ContentModule[] | undefined) =>
          (modules ?? []).map((m) => ({
            ...m,
            lessons: m.lessons.map((l) =>
              l.id === lessonId ? { ...l, ...patch } : l
            ),
          }))
      );
      queryClient.setQueryData(
        lessonKey(lessonId),
        (lesson: LessonDetail | undefined) =>
          lesson ? { ...lesson, ...patch } : lesson
      );
    },
  });
}

export function useMoveLessons(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (updates: LessonMoveUpdate[]) =>
      Promise.all(
        updates.map((u) =>
          createClient()
            .from("lessons")
            .update({ module_id: u.module_id, sort_order: u.sort_order })
            .eq("id", u.id)
        )
      ),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: contentTreeKey(courseId) });
    },
  });
}

export function useDeleteLesson(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (lessonId: string) => deleteLesson(lessonId),
    onSuccess: (_data, lessonId) => {
      queryClient.setQueryData(
        contentTreeKey(courseId),
        (modules: ContentModule[] | undefined) =>
          (modules ?? []).map((m) => ({
            ...m,
            lessons: m.lessons.filter((l) => l.id !== lessonId),
          }))
      );
      queryClient.removeQueries({ queryKey: lessonKey(lessonId) });
    },
  });
}
