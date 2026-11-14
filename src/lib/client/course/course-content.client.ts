import { createClient } from "@/supabase/client";
import type { ContentLesson, ContentModule, LessonType } from "@/types/index.t";

export type { ContentLesson, ContentModule };

export interface LessonDetail extends ContentLesson {
  course_id: string;
  description: string | null;
  duration_seconds: number | null;
}

export interface LessonPatch {
  title?: string;
  description?: string | null;
  module_id?: string | null;
  sort_order?: number | null;
  is_published?: boolean;
  is_preview?: boolean;
  lesson_type?: LessonType;
}

export async function fetchCourseContent(
  courseId: string
): Promise<ContentModule[]> {
  const supabase = createClient();

  const [modulesRes, lessonsRes] = await Promise.all([
    supabase
      .from("course_modules")
      .select("id, title, sort_order")
      .eq("course_id", courseId)
      .order("sort_order", { ascending: true }),
    supabase
      .from("lessons")
      .select(
        "id, title, module_id, sort_order, is_published, is_preview, lesson_type, duration_seconds"
      )
      .eq("course_id", courseId)
      .order("sort_order", { ascending: true }),
  ]);

  if (modulesRes.error) throw new Error(modulesRes.error.message);
  if (lessonsRes.error) throw new Error(lessonsRes.error.message);

  return (modulesRes.data ?? []).map((m) => ({
    ...m,
    lessons: (lessonsRes.data ?? [])
      .filter((l) => l.module_id === m.id)
      .map((l) => ({
        id: l.id,
        title: l.title,
        module_id: l.module_id,
        sort_order: l.sort_order,
        is_published: l.is_published,
        is_preview: l.is_preview,
        lesson_type: l.lesson_type as LessonType,
        duration_seconds: l.duration_seconds,
      })),
  }));
}

export async function fetchLessonDetail(
  lessonId: string
): Promise<LessonDetail> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("lessons")
    .select(
      "id, title, course_id, description, duration_seconds, module_id, sort_order, is_published, is_preview, lesson_type"
    )
    .eq("id", lessonId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) throw new Error("Lesson not found");

  return {
    ...data,
    lesson_type: data.lesson_type as LessonType,
  };
}

export async function createModule(
  courseId: string,
  title: string,
  sortOrder: number
): Promise<{ id: string; title: string; sort_order: number }> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("course_modules")
    .insert({ course_id: courseId, title, sort_order: sortOrder })
    .select("id, title, sort_order")
    .single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Failed to create module");
  return data;
}

export async function renameModule(
  moduleId: string,
  title: string
): Promise<{ id: string; title: string; sort_order: number }> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("course_modules")
    .update({ title })
    .eq("id", moduleId)
    .select("id, title, sort_order")
    .single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Failed to rename module");
  return data;
}

export async function deleteModule(moduleId: string) {
  const supabase = createClient();
  const { error } = await supabase
    .from("course_modules")
    .delete()
    .eq("id", moduleId);
  if (error) throw new Error(error.message);
}

export async function createLesson(params: {
  courseId: string;
  moduleId: string;
  title: string;
  sortOrder: number;
  lessonType: LessonType;
}): Promise<{ id: string }> {
  const supabase = createClient();

  console.log("CREATE LESSON VALUES", {
    courseId: params.courseId,
    moduleId: params.moduleId,
  });

  const {
    data: { session },
  } = await supabase.auth.getSession();
  console.log("SESSION AT INSERT TIME", session?.user?.id ?? "NO SESSION");

  const { data: staffData, error: staffError } = await supabase.rpc(
    "is_course_staff",
    {
      p_course_id: params.courseId,
    }
  );

  const { data: matchData, error: matchError } = await supabase.rpc(
    "lesson_matches_course",
    {
      p_course_id: params.courseId,
      p_module_id: params.moduleId,
    }
  );

  console.log({
    courseId: params.courseId,
    moduleId: params.moduleId,
    isCourseStaff: staffData,
    lessonMatchesCourse: matchData,
    matchError,
  });

  console.log("RLS DEBUG", {
    staffData,
    staffError,
    matchData,
    matchError,
  });

  const { data, error } = await supabase
    .from("lessons")
    .insert({
      course_id: params.courseId,
      module_id: params.moduleId,
      title: params.title,
      sort_order: params.sortOrder,
      lesson_type: params.lessonType,
      is_published: true,
      is_preview: true,
    })
    .select("id")
    .single();

  console.log("INSERT RESULT", { data, error });
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Failed to create lesson");
  return data;
}

export async function updateLesson(lessonId: string, patch: LessonPatch) {
  const supabase = createClient();
  const { error } = await supabase
    .from("lessons")
    .update(patch)
    .eq("id", lessonId);
  if (error) throw new Error(error.message);
}

export async function deleteLesson(lessonId: string) {
  const supabase = createClient();
  const { error } = await supabase.from("lessons").delete().eq("id", lessonId);
  if (error) throw new Error(error.message);
}
