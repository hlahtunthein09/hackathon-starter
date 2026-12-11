export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  campusfix: {
    Tables: {
      categories: {
        Row: {
          group_name: string
          id: string
          label: string
          location_required: boolean
          service: string
        }
        ComputedFields: never
        Insert: {
          group_name: string
          id: string
          label: string
          location_required: boolean
          service: string
        }
        Update: {
          group_name?: string
          id?: string
          label?: string
          location_required?: boolean
          service?: string
        }
        Relationships: []
      }
      demo_assets: {
        Row: {
          alt: string
          height: number
          id: string
          path: string
          width: number
        }
        ComputedFields: never
        Insert: {
          alt: string
          height: number
          id: string
          path: string
          width: number
        }
        Update: {
          alt?: string
          height?: number
          id?: string
          path?: string
          width?: number
        }
        Relationships: []
      }
      flags: {
        Row: {
          created_at: string
          dismissed: boolean
          post_id: string
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dismissed?: boolean
          post_id: string
          reason: string
          user_id: string
        }
        Update: {
          created_at?: string
          dismissed?: boolean
          post_id?: string
          reason?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "flags_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flags_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["user_id"]
          },
        ]
      }
      issue_events: {
        Row: {
          action: string
          actor_id: string
          actor_name: string
          actor_role: string
          body: string
          created_at: string
          id: number
          post_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          actor_name: string
          actor_role: string
          body: string
          created_at?: string
          id?: never
          post_id: string
        }
        Update: {
          action?: string
          actor_id?: string
          actor_name?: string
          actor_role?: string
          body?: string
          created_at?: string
          id?: never
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "issue_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "issue_events_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      locations: {
        Row: {
          group_name: string
          id: string
          label: string
        }
        ComputedFields: never
        Insert: {
          group_name: string
          id: string
          label: string
        }
        Update: {
          group_name?: string
          id?: string
          label?: string
        }
        Relationships: []
      }
      members: {
        Row: {
          approved: boolean
          display_name: string
          registration_pending: boolean
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          approved?: boolean
          display_name: string
          registration_pending?: boolean
          role?: string
          user_id: string
        }
        Update: {
          approved?: boolean
          display_name?: string
          registration_pending?: boolean
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      moderation_events: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          id: number
          post_id: string
          reason: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          id?: never
          post_id: string
          reason: string
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          id?: never
          post_id?: string
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "moderation_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "moderation_events_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_edits: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          id: number
          post_id: string
          prior_body: string
          prior_moderation: string
          prior_priority: string | null
          prior_title: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          id?: never
          post_id: string
          prior_body: string
          prior_moderation: string
          prior_priority?: string | null
          prior_title: string
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          id?: never
          post_id?: string
          prior_body?: string
          prior_moderation?: string
          prior_priority?: string | null
          prior_title?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_edits_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "post_edits_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_images: {
        Row: {
          byte_size: number
          created_at: string
          height: number | null
          nonce: string
          object_path: string
          owner_id: string
          post_id: string
          sha256: string
          state: string
          width: number | null
        }
        ComputedFields: never
        Insert: {
          byte_size: number
          created_at?: string
          height?: number | null
          nonce: string
          object_path: string
          owner_id: string
          post_id: string
          sha256: string
          state?: string
          width?: number | null
        }
        Update: {
          byte_size?: number
          created_at?: string
          height?: number | null
          nonce?: string
          object_path?: string
          owner_id?: string
          post_id?: string
          sha256?: string
          state?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "post_images_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "post_images_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          announcement_category: string | null
          anonymous: boolean
          audience: string | null
          author_name: string
          author_role: string
          body: string
          category_id: string | null
          created_at: string
          demo_image_id: string | null
          edited_at: string | null
          id: string
          location_id: string | null
          moderation: string
          owner_id: string
          priority: string | null
          reviewed_at: string | null
          status: string | null
          title: string
          type: string
          version: number
          visibility: string
          withdrawn_at: string | null
          can_respond: boolean | null
          can_review: boolean | null
        }
        ComputedFields: "can_respond" | "can_review"
        Insert: {
          announcement_category?: string | null
          anonymous?: boolean
          audience?: string | null
          author_name: string
          author_role: string
          body: string
          category_id?: string | null
          created_at?: string
          demo_image_id?: string | null
          edited_at?: string | null
          id?: string
          location_id?: string | null
          moderation: string
          owner_id: string
          priority?: string | null
          reviewed_at?: string | null
          status?: string | null
          title: string
          type: string
          version?: number
          visibility: string
          withdrawn_at?: string | null
        }
        Update: {
          announcement_category?: string | null
          anonymous?: boolean
          audience?: string | null
          author_name?: string
          author_role?: string
          body?: string
          category_id?: string | null
          created_at?: string
          demo_image_id?: string | null
          edited_at?: string | null
          id?: string
          location_id?: string | null
          moderation?: string
          owner_id?: string
          priority?: string | null
          reviewed_at?: string | null
          status?: string | null
          title?: string
          type?: string
          version?: number
          visibility?: string
          withdrawn_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "posts_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_demo_image_id_fkey"
            columns: ["demo_image_id"]
            isOneToOne: false
            referencedRelation: "demo_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["user_id"]
          },
        ]
      }
      registration_ids: {
        Row: {
          created_at: string
          registration_id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          registration_id: string
          role: string
          user_id: string
        }
        Update: {
          created_at?: string
          registration_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "registration_ids_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "members"
            referencedColumns: ["user_id"]
          },
        ]
      }
      review_assignments: {
        Row: {
          service: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          service: string
          user_id: string
        }
        Update: {
          service?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_assignments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["user_id"]
          },
        ]
      }
      service_assignments: {
        Row: {
          id: number
          location_id: string | null
          service: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: never
          location_id?: string | null
          service: string
          user_id: string
        }
        Update: {
          id?: never
          location_id?: string | null
          service?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_assignments_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_assignments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["user_id"]
          },
        ]
      }
      supports: {
        Row: {
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          post_id: string
          user_id: string
        }
        Update: {
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "supports_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supports_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["user_id"]
          },
        ]
      }
      upload_secrets: {
        Row: {
          id: boolean
          secret: string
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          secret?: string
        }
        Update: {
          id?: boolean
          secret?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_respond: {
        Args: {
          p: Omit<
            Database["campusfix"]["Tables"]["posts"]["Row"],
            Database["campusfix"]["Tables"]["posts"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      can_review: {
        Args: {
          p: Omit<
            Database["campusfix"]["Tables"]["posts"]["Row"],
            Database["campusfix"]["Tables"]["posts"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      is_member: { Args: Record<PropertyKey, never>; Returns: boolean }
      valid_registration_responsibility: {
        Args: { p_location: string; p_role: string; p_service: string }
        Returns: boolean
      }
      visible: {
        Args: {
          mode: string
          p: Omit<
            Database["campusfix"]["Tables"]["posts"]["Row"],
            Database["campusfix"]["Tables"]["posts"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      campusfix_complete_registration: {
        Args: {
          p_location: string
          p_registration_id: string
          p_role: string
          p_service: string
        }
        Returns: boolean
      }
      campusfix_create: { Args: { p_input: Json }; Returns: string }
      campusfix_create_with_image: {
        Args: {
          p_hash: string
          p_input: Json
          p_nonce: string
          p_signature: string
          p_size: number
        }
        Returns: Json
      }
      campusfix_discover: {
        Args: { p_filters?: Json; p_id?: string; p_mode?: string }
        Returns: Json
      }
      campusfix_discover_base: {
        Args: { p_filters?: Json; p_id?: string; p_mode?: string }
        Returns: Json
      }
      campusfix_edit:
        | {
            Args: {
              p_body: string
              p_id: string
              p_title: string
              p_version: number
            }
            Returns: undefined
          }
        | {
            Args: {
              p_body: string
              p_id: string
              p_priority: string
              p_title: string
              p_version: number
            }
            Returns: undefined
          }
      campusfix_feed: {
        Args: { p_id?: string; p_mode?: string; p_offset?: number }
        Returns: Json
      }
      campusfix_feed_legacy: {
        Args: { p_id?: string; p_mode?: string; p_offset?: number }
        Returns: Json
      }
      campusfix_finish_image: {
        Args: {
          p_height: number
          p_id: string
          p_signature: string
          p_width: number
        }
        Returns: undefined
      }
      campusfix_flag: {
        Args: { p_id: string; p_reason: string }
        Returns: undefined
      }
      campusfix_image_path: { Args: { p_id: string }; Returns: string }
      campusfix_moderate: {
        Args: {
          p_action: string
          p_id: string
          p_reason: string
          p_version: number
        }
        Returns: undefined
      }
      campusfix_moderate_legacy: {
        Args: { p_action: string; p_id: string; p_reason: string }
        Returns: undefined
      }
      campusfix_private_notes: { Args: { p_id: string }; Returns: Json }
      campusfix_registration_ready: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      campusfix_responsibilities_ready: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      campusfix_storage_permission: {
        Args: { p_operation: string; p_path: string }
        Returns: boolean
      }
      campusfix_support: {
        Args: { p_id: string; p_supported: boolean }
        Returns: undefined
      }
      campusfix_transition: {
        Args: {
          p_expected: string
          p_id: string
          p_next: string
          p_response?: string
        }
        Returns: undefined
      }
      campusfix_viewer: { Args: Record<PropertyKey, never>; Returns: Json }
      campusfix_withdraw: {
        Args: { p_id: string; p_version: number }
        Returns: undefined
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

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  campusfix: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const
