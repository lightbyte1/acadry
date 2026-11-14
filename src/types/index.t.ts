import { Database } from "./supabase.types";

export type SaaSUserProfile =
  Database["public"]["Tables"]["saas_profiles"]["Row"];
export type Organization = Database["public"]["Tables"]["organizations"]["Row"];
export type Tenant = Database["public"]["Tables"]["tenants"]["Row"];
export type Course = Database["public"]["Tables"]["courses"]["Row"];

export type LessonType = "video" | "article" | "quiz" | "assignment";

export interface ContentLesson {
  id: string;
  title: string;
  module_id: string | null;
  sort_order: number | null;
  is_published: boolean | null;
  is_preview: boolean | null;
  lesson_type: LessonType;
  duration_seconds: number | null;
}

export interface ContentModule {
  id: string;
  title: string;
  sort_order: number;
  lessons: ContentLesson[];
}

export type EnrollmentTableItem = {
  id: string;

  user: {
    id: string;
    avatar: string | null;
    name: string;
    email: string;
    phone: string | null;
  };

  role: "owner" | "admin" | "teacher" | "assistant" | "student";

  status: "active" | "invited" | "pending" | "deleted";

  enrolledAt: string;

  invitedBy?: {
    id: string;
    name: string;
  } | null;

  lastSeen: string | null;

  progress?: {
    completed: number;
    total: number;
    percentage: number;
  } | null;
};
