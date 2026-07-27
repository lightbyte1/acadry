import type {
  CourseFile,
  FAQ,
  Instructor,
  Module,
  Review,
} from "@/components/academy/courses/types";
import { createClient } from "@/supabase/client";

interface ModuleRow {
  id: string;
  course_id: string;
  title: string;
  sort_order: number;
}

interface LessonRow {
  id: string;
  title: string;
  description: string | null;
  duration_seconds: number | null;
  is_preview: boolean | null;
  is_published: boolean | null;
  module_id: string | null;
  sort_order: number | null;
  bunny_video_id: string;
}

interface LessonProgressRow {
  lesson_id: string;
  completed: boolean | null;
  progress_seconds: number | null;
}

interface InstructorRow {
  id: string;
  name: string;
  title: string | null;
  avatar_url: string | null;
  bio: string | null;
  rating: number | null;
  students_count: number | null;
  courses_count: number | null;
}

interface ReviewRow {
  id: string;
  course_id: string;
  user_id: string;
  rating: number;
  body: string | null;
  created_at: string | null;
}

interface FAQRow {
  id: string;
  course_id: string;
  question: string;
  answer: string;
  sort_order: number;
}

interface CourseFileRow {
  id: string;
  course_id: string;
  lesson_id: string | null;
  name: string;
  type: string;
  size: string | null;
  url: string | null;
}

function formatDuration(seconds: number | null): string {
  if (!seconds) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export async function fetchCoursesByTenantId(tenantId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("courses")
    .select("*")
    .eq("tenant_id", tenantId)
    .order("created_at");

  if (error) return console.error("Unexpected error, detailss:", error);

  return data;
}

export async function fetchCourseModules(
  courseId: string,
  userId?: string
): Promise<{
  modules: Module[];
  totalLessons: number;
  completedLessons: number;
}> {
  const supabase = await createClient();

  const [modulesRes, lessonsRes, progressRes] = await Promise.all([
    supabase
      .from("course_modules")
      .select("*")
      .eq("course_id", courseId)
      .order("sort_order", { ascending: true }),
    supabase
      .from("lessons")
      .select("*")
      .eq("course_id", courseId)
      .order("sort_order", { ascending: true }),
    userId
      ? supabase
          .from("lesson_progress")
          .select("*")
          .eq("user_id", userId)
          .in(
            "lesson_id",
            (
              await supabase
                .from("lessons")
                .select("id")
                .eq("course_id", courseId)
            ).data?.map((l) => l.id) ?? []
          )
      : Promise.resolve({ data: [] as LessonProgressRow[], error: null }),
  ]);

  const moduleRows: ModuleRow[] = modulesRes.data ?? [];
  const lessonRows: LessonRow[] = lessonsRes.data ?? [];
  const progressRows: LessonProgressRow[] = progressRes.data ?? [];

  const progressMap = new Map(progressRows.map((p) => [p.lesson_id, p]));

  const modules: Module[] = moduleRows.map((mod) => {
    const modLessons = lessonRows
      .filter((l) => l.module_id === mod.id)
      .map((l) => ({
        id: l.id,
        title: l.title,
        description: l.description ?? undefined,
        duration: formatDuration(l.duration_seconds),
        durationSeconds: l.duration_seconds ?? undefined,
        isPreview: l.is_preview ?? false,
        completed: progressMap.get(l.id)?.completed ?? false,
        videoId: l.bunny_video_id,
      }));

    const totalSec = modLessons.reduce(
      (s, l) => s + (l.durationSeconds ?? 0),
      0
    );

    return {
      id: mod.id,
      title: mod.title,
      lessons: modLessons,
      totalDuration: formatDuration(totalSec),
      sortOrder: mod.sort_order,
    };
  });

  const totalLessons = lessonRows.length;
  const completedLessons = progressRows.filter((p) => p.completed).length;

  return { modules, totalLessons, completedLessons };
}

export async function fetchCourseInstructor(
  instructorId: string
): Promise<Instructor | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("instructors")
    .select("*")
    .eq("id", instructorId)
    .single();

  if (!data) return null;

  return {
    id: data.id,
    name: data.name,
    title: data.title ?? "",
    avatar: data.avatar_url ?? undefined,
    bio: data.bio ?? "",
    rating: data.rating ?? 0,
    students: data.students_count ?? 0,
    courses: data.courses_count ?? 0,
  };
}

export async function fetchCourseReviews(
  courseId: string
): Promise<{ reviews: Review[]; rating: number; reviewCount: number }> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("course_reviews")
    .select("*")
    .eq("course_id", courseId)
    .order("created_at", { ascending: false });

  const rows: ReviewRow[] = data ?? [];
  const reviews: Review[] = rows.map((r) => ({
    id: r.id,
    author: r.user_id,
    rating: r.rating,
    date: r.created_at ?? "",
    body: r.body ?? "",
  }));

  const rating =
    reviews.length > 0
      ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
      : 0;

  return { reviews, rating, reviewCount: reviews.length };
}

export async function fetchCourseFAQs(courseId: string): Promise<FAQ[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("course_faqs")
    .select("*")
    .eq("course_id", courseId)
    .order("sort_order", { ascending: true });

  const rows: FAQRow[] = data ?? [];
  return rows.map((f) => ({
    id: f.id,
    question: f.question,
    answer: f.answer,
    sortOrder: f.sort_order,
  }));
}

export async function fetchCourseFiles(
  courseId: string
): Promise<CourseFile[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("course_files")
    .select("*, lesson:lesson_id(title)")
    .eq("course_id", courseId);

  const rows: (CourseFileRow & { lesson?: { title: string } | null })[] =
    data ?? [];
  return rows.map((f) => ({
    id: f.id,
    name: f.name,
    type: (["pdf", "zip", "doc", "mp4"].includes(f.type)
      ? f.type
      : "other") as CourseFile["type"],
    size: f.size ?? "",
    url: f.url ?? undefined,
    lessonId: f.lesson_id ?? undefined,
    lessonTitle: f.lesson?.title ?? undefined,
  }));
}
