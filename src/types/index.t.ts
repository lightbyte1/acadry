import { Database } from "./supabase.types";

export type SaaSUserProfile =
  Database["public"]["Tables"]["saas_profiles"]["Row"];
export type Organization = Database["public"]["Tables"]["organizations"]["Row"];
export type Tenant = Database["public"]["Tables"]["tenants"]["Row"];
export type Course = Database["public"]["Tables"]["courses"]["Row"];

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
