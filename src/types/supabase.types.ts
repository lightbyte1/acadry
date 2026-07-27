export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5";
  };
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: {
          extensions?: Json;
          operationName?: string;
          query?: string;
          variables?: Json;
        };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      courses: {
        Row: {
          category: string;
          created_at: string | null;
          description: string;
          duration: string | null;
          id: string;
          lessons_count: number | null;
          level: string;
          price: number;
          price_currency: string;
          rate: number | null;
          slug: string | null;
          status: string | null;
          tenant_id: string;
          thumbnail_url: string | null;
          title: string;
        };
        Insert: {
          category: string;
          created_at?: string | null;
          description: string;
          duration?: string | null;
          id?: string;
          lessons_count?: number | null;
          level: string;
          price: number;
          price_currency: string;
          rate?: number | null;
          slug?: string | null;
          status?: string | null;
          tenant_id: string;
          thumbnail_url?: string | null;
          title: string;
        };
        Update: {
          category?: string;
          created_at?: string | null;
          description?: string;
          duration?: string | null;
          id?: string;
          lessons_count?: number | null;
          level?: string;
          price?: number;
          price_currency?: string;
          rate?: number | null;
          slug?: string | null;
          status?: string | null;
          tenant_id?: string;
          thumbnail_url?: string | null;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "courses_tenant_id_fkey";
            columns: ["tenant_id"];
            isOneToOne: false;
            referencedRelation: "tenants";
            referencedColumns: ["id"];
          },
        ];
      };
      course_instructors: {
        Row: {
          id: string;
          course_id: string;
          tenant_membership_id: string;
          role: string;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          course_id: string;
          tenant_membership_id: string;
          role: string;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          course_id?: string;
          tenant_membership_id?: string;
          role?: string;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "fk_course_instructors_course";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fk_course_instructors_tenant_membership";
            columns: ["tenant_membership_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      course_files: {
        Row: {
          course_id: string;
          created_at: string | null;
          id: string;
          lesson_id: string | null;
          name: string;
          size: string | null;
          type: string;
          url: string | null;
        };
        Insert: {
          course_id: string;
          created_at?: string | null;
          id?: string;
          lesson_id?: string | null;
          name: string;
          size?: string | null;
          type: string;
          url?: string | null;
        };
        Update: {
          course_id?: string;
          created_at?: string | null;
          id?: string;
          lesson_id?: string | null;
          name?: string;
          size?: string | null;
          type?: string;
          url?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "course_files_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "course_files_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
        ];
      };
      course_modules: {
        Row: {
          course_id: string;
          created_at: string | null;
          id: string;
          sort_order: number;
          title: string;
        };
        Insert: {
          course_id: string;
          created_at?: string | null;
          id?: string;
          sort_order?: number;
          title: string;
        };
        Update: {
          course_id?: string;
          created_at?: string | null;
          id?: string;
          sort_order?: number;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "course_modules_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
        ];
      };
      course_faqs: {
        Row: {
          answer: string;
          course_id: string;
          created_at: string | null;
          id: string;
          question: string;
          sort_order: number;
        };
        Insert: {
          answer: string;
          course_id: string;
          created_at?: string | null;
          id?: string;
          question: string;
          sort_order?: number;
        };
        Update: {
          answer?: string;
          course_id?: string;
          created_at?: string | null;
          id?: string;
          question?: string;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: "course_faqs_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
        ];
      };
      course_reviews: {
        Row: {
          body: string | null;
          course_id: string;
          created_at: string | null;
          id: string;
          rating: number;
          user_id: string;
        };
        Insert: {
          body?: string | null;
          course_id: string;
          created_at?: string | null;
          id?: string;
          rating: number;
          user_id: string;
        };
        Update: {
          body?: string | null;
          course_id?: string;
          created_at?: string | null;
          id?: string;
          rating?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "course_reviews_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
        ];
      };
      enrollments: {
        Row: {
          course_id: string;
          created_at: string | null;
          id: string;
          status: string | null;
          tenant_id: string;
          user_id: string;
        };
        Insert: {
          course_id: string;
          created_at?: string | null;
          id?: string;
          status?: string | null;
          tenant_id: string;
          user_id: string;
        };
        Update: {
          course_id?: string;
          created_at?: string | null;
          id?: string;
          status?: string | null;
          tenant_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "enrollments_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "enrollments_tenant_id_fkey";
            columns: ["tenant_id"];
            isOneToOne: false;
            referencedRelation: "tenants";
            referencedColumns: ["id"];
          },
        ];
      };
      instructors: {
        Row: {
          avatar_url: string | null;
          bio: string | null;
          courses_count: number | null;
          created_at: string | null;
          id: string;
          name: string;
          rating: number | null;
          students_count: number | null;
          tenant_id: string;
          title: string | null;
          updated_at: string | null;
        };
        Insert: {
          avatar_url?: string | null;
          bio?: string | null;
          courses_count?: number | null;
          created_at?: string | null;
          id?: string;
          name: string;
          rating?: number | null;
          students_count?: number | null;
          tenant_id: string;
          title?: string | null;
          updated_at?: string | null;
        };
        Update: {
          avatar_url?: string | null;
          bio?: string | null;
          courses_count?: number | null;
          created_at?: string | null;
          id?: string;
          name?: string;
          rating?: number | null;
          students_count?: number | null;
          tenant_id?: string;
          title?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "instructors_tenant_id_fkey";
            columns: ["tenant_id"];
            isOneToOne: false;
            referencedRelation: "tenants";
            referencedColumns: ["id"];
          },
        ];
      };
      lessons: {
        Row: {
          bunny_video_id: string;
          course_id: string;
          description: string | null;
          duration_seconds: number | null;
          id: string;
          is_preview: boolean | null;
          is_published: boolean | null;
          module_id: string | null;
          sort_order: number | null;
          title: string;
        };
        Insert: {
          bunny_video_id: string;
          course_id: string;
          description?: string | null;
          duration_seconds?: number | null;
          id?: string;
          is_preview?: boolean | null;
          is_published?: boolean | null;
          module_id?: string | null;
          sort_order?: number | null;
          title: string;
        };
        Update: {
          bunny_video_id?: string;
          course_id?: string;
          description?: string | null;
          duration_seconds?: number | null;
          id?: string;
          is_preview?: boolean | null;
          is_published?: boolean | null;
          module_id?: string | null;
          sort_order?: number | null;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lessons_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lessons_module_id_fkey";
            columns: ["module_id"];
            isOneToOne: false;
            referencedRelation: "course_modules";
            referencedColumns: ["id"];
          },
        ];
      };
      lesson_progress: {
        Row: {
          completed: boolean | null;
          completed_at: string | null;
          created_at: string | null;
          enrollment_id: string;
          id: string;
          lesson_id: string;
          progress_seconds: number | null;
          updated_at: string | null;
          user_id: string;
        };
        Insert: {
          completed?: boolean | null;
          completed_at?: string | null;
          created_at?: string | null;
          enrollment_id: string;
          id?: string;
          lesson_id: string;
          progress_seconds?: number | null;
          updated_at?: string | null;
          user_id: string;
        };
        Update: {
          completed?: boolean | null;
          completed_at?: string | null;
          created_at?: string | null;
          enrollment_id?: string;
          id?: string;
          lesson_id?: string;
          progress_seconds?: number | null;
          updated_at?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lesson_progress_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lesson_progress_enrollment_id_fkey";
            columns: ["enrollment_id"];
            isOneToOne: false;
            referencedRelation: "enrollments";
            referencedColumns: ["id"];
          },
        ];
      };
      organization_memberships: {
        Row: {
          created_at: string | null;
          id: string;
          organization_id: string;
          role: string;
          user_id: string;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          organization_id: string;
          role: string;
          user_id: string;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          organization_id?: string;
          role?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "organization_memberships_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      organizations: {
        Row: {
          created_at: string | null;
          id: string;
          members_count: number;
          name: string;
          owner_id: string;
          slug: string;
          tenants_count: number;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          members_count?: number;
          name: string;
          owner_id: string;
          slug?: string;
          tenants_count?: number;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          members_count?: number;
          name?: string;
          owner_id?: string;
          slug?: string;
          tenants_count?: number;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      saas_profiles: {
        Row: {
          avatar_url: string | null;
          bio: string | null;
          created_at: string | null;
          email: string | null;
          full_name: string | null;
          id: string;
          oauth_avatar_url: string | null;
          updated_at: string | null;
          username: string | null;
        };
        Insert: {
          avatar_url?: string | null;
          bio?: string | null;
          created_at?: string | null;
          email?: string | null;
          full_name?: string | null;
          id: string;
          oauth_avatar_url?: string | null;
          updated_at?: string | null;
          username?: string | null;
        };
        Update: {
          avatar_url?: string | null;
          bio?: string | null;
          created_at?: string | null;
          email?: string | null;
          full_name?: string | null;
          id?: string;
          oauth_avatar_url?: string | null;
          updated_at?: string | null;
          username?: string | null;
        };
        Relationships: [];
      };
      tenant_profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string | null;
          full_name: string | null;
          role: string | null;
          status: string;
          tenant_id: string;
          updated_at: string | null;
          user_id: string;
        };
        Insert: {
          avatar_url?: string | null;
          created_at?: string | null;
          full_name?: string | null;
          role?: string | null;
          status?: string;
          tenant_id: string;
          updated_at?: string | null;
          user_id: string;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string | null;
          full_name?: string | null;
          role?: string | null;
          status?: string;
          tenant_id?: string;
          updated_at?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tenant_memberships_tenant_id_fkey";
            columns: ["tenant_id"];
            isOneToOne: false;
            referencedRelation: "tenants";
            referencedColumns: ["id"];
          },
        ];
      };
      tenants: {
        Row: {
          billing_id: string | null;
          created_at: string | null;
          custom_domain: string | null;
          id: string;
          members_count: number;
          name: string;
          organization_id: string;
          owner_id: string;
          plan: string | null;
          slug: string;
          status: string | null;
          subdomain: string;
        };
        Insert: {
          billing_id?: string | null;
          created_at?: string | null;
          custom_domain?: string | null;
          id?: string;
          members_count?: number;
          name: string;
          organization_id: string;
          owner_id: string;
          plan?: string | null;
          slug?: string;
          status?: string | null;
          subdomain: string;
        };
        Update: {
          billing_id?: string | null;
          created_at?: string | null;
          custom_domain?: string | null;
          id?: string;
          members_count?: number;
          name?: string;
          organization_id?: string;
          owner_id?: string;
          plan?: string | null;
          slug?: string;
          status?: string | null;
          subdomain?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tenants_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      video_access_logs: {
        Row: {
          created_at: string | null;
          id: string;
          ip_address: string | null;
          lesson_id: string;
          user_agent: string | null;
          user_id: string;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          ip_address?: string | null;
          lesson_id: string;
          user_agent?: string | null;
          user_id: string;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          ip_address?: string | null;
          lesson_id?: string;
          user_agent?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "video_access_logs_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
        ];
      };
      video_tamper_events: {
        Row: {
          created_at: string | null;
          id: string;
          lesson_id: string;
          user_id: string;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          lesson_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          lesson_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "video_tamper_events_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      create_organization_with_owner: {
        Args: { org_name: string };
        Returns: string;
      };
      generate_short_id: {
        Args: { length?: number };
        Returns: string;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const;
