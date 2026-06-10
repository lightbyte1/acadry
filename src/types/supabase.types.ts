export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      coupon_redemptions: {
        Row: {
          coupon_id: string
          course_id: string | null
          id: string
          redeemed_at: string
          tenant_id: string
          user_id: string
        }
        Insert: {
          coupon_id: string
          course_id?: string | null
          id?: string
          redeemed_at?: string
          tenant_id: string
          user_id: string
        }
        Update: {
          coupon_id?: string
          course_id?: string | null
          id?: string
          redeemed_at?: string
          tenant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coupon_redemptions_coupon_id_fkey"
            columns: ["coupon_id"]
            isOneToOne: false
            referencedRelation: "coupons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupon_redemptions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      coupons: {
        Row: {
          code: string
          course_id: string | null
          created_at: string
          discount_type: string
          discount_value: number
          expires_at: string | null
          id: string
          is_active: boolean
          max_redemptions: number | null
          redemptions_count: number
          tenant_id: string
        }
        Insert: {
          code: string
          course_id?: string | null
          created_at?: string
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_redemptions?: number | null
          redemptions_count?: number
          tenant_id: string
        }
        Update: {
          code?: string
          course_id?: string | null
          created_at?: string
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_redemptions?: number | null
          redemptions_count?: number
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coupons_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      course_purchases: {
        Row: {
          amount_paid: number
          course_id: string
          currency: string
          id: string
          purchased_at: string
          status: string
          tenant_id: string
          user_id: string
        }
        Insert: {
          amount_paid?: number
          course_id: string
          currency?: string
          id?: string
          purchased_at?: string
          status?: string
          tenant_id: string
          user_id: string
        }
        Update: {
          amount_paid?: number
          course_id?: string
          currency?: string
          id?: string
          purchased_at?: string
          status?: string
          tenant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_purchases_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_memberships: {
        Row: {
          created_at: string | null
          id: string
          organization_id: string
          role: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          organization_id: string
          role: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          organization_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_memberships_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string | null
          id: string
          members_count: number
          name: string
          owner_id: string
          tenants_count: number
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          members_count?: number
          name: string
          owner_id: string
          tenants_count?: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          members_count?: number
          name?: string
          owner_id?: string
          tenants_count?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      saas_profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          updated_at: string | null
          username: string | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          updated_at?: string | null
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string | null
          username?: string | null
        }
        Relationships: []
      }
      tenant_profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          full_name: string | null
          role: string | null
          status: string
          tenant_id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          full_name?: string | null
          role?: string | null
          status?: string
          tenant_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          full_name?: string | null
          role?: string | null
          status?: string
          tenant_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_memberships_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenants: {
        Row: {
          billing_id: string | null
          created_at: string | null
          custom_domain: string | null
          id: string
          members_count: number
          name: string
          organization_id: string
          owner_id: string
          plan: string | null
          slug: string
          status: string | null
        }
        Insert: {
          billing_id?: string | null
          created_at?: string | null
          custom_domain?: string | null
          id?: string
          members_count?: number
          name: string
          organization_id: string
          owner_id: string
          plan?: string | null
          slug: string
          status?: string | null
        }
        Update: {
          billing_id?: string | null
          created_at?: string | null
          custom_domain?: string | null
          id?: string
          members_count?: number
          name?: string
          organization_id?: string
          owner_id?: string
          plan?: string | null
          slug?: string
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tenants_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_organization_with_owner: {
        Args: { org_name: string }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
