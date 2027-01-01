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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      admin_audit_log: {
        Row: {
          action: string
          admin_id: string | null
          created_at: string
          details: NonNullable<Json>
          entity_id: string | null
          entity_table: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          entity_id?: string | null
          entity_table?: string | null
          id?: string
        }
        Update: {
          action?: string
          admin_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          entity_id?: string | null
          entity_table?: string | null
          id?: string
        }
        Relationships: []
      }
      admin_invites: {
        Row: {
          claimed_at: string | null
          claimed_by: string | null
          created_at: string
          email: string
          invited_by: string | null
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string | null
          claimed_by?: string | null
          created_at?: string
          email: string
          invited_by?: string | null
        }
        Update: {
          claimed_at?: string | null
          claimed_by?: string | null
          created_at?: string
          email?: string
          invited_by?: string | null
        }
        Relationships: []
      }
      campaign_tasks: {
        Row: {
          campaign_id: string
          created_at: string
          display_order: number
          id: string
          instructions: string
          proof: Database["public"]["Enums"]["task_proof"]
          required: boolean
          task_kind: Database["public"]["Enums"]["task_kind"]
          title: string
          updated_at: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          created_at?: string
          display_order?: number
          id?: string
          instructions?: string
          proof?: Database["public"]["Enums"]["task_proof"]
          required?: boolean
          task_kind: Database["public"]["Enums"]["task_kind"]
          title: string
          updated_at?: string
          url?: string | null
        }
        Update: {
          campaign_id?: string
          created_at?: string
          display_order?: number
          id?: string
          instructions?: string
          proof?: Database["public"]["Enums"]["task_proof"]
          required?: boolean
          task_kind?: Database["public"]["Enums"]["task_kind"]
          title?: string
          updated_at?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "campaign_tasks_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          allow_repeat_winners: boolean
          created_at: string
          draw_at: string | null
          eligible_countries: string[] | null
          entry_closes_at: string | null
          entry_opens_at: string | null
          id: string
          minimum_age: number | null
          name: string
          prize_amount: number | null
          prize_currency: string | null
          prize_description: string | null
          referrals_required: number | null
          rules_version: string | null
          status: Database["public"]["Enums"]["campaign_status"]
          timezone: string | null
          updated_at: string
          winner_count: number | null
        }
        ComputedFields: never
        Insert: {
          allow_repeat_winners?: boolean
          created_at?: string
          draw_at?: string | null
          eligible_countries?: string[] | null
          entry_closes_at?: string | null
          entry_opens_at?: string | null
          id?: string
          minimum_age?: number | null
          name: string
          prize_amount?: number | null
          prize_currency?: string | null
          prize_description?: string | null
          referrals_required?: number | null
          rules_version?: string | null
          status?: Database["public"]["Enums"]["campaign_status"]
          timezone?: string | null
          updated_at?: string
          winner_count?: number | null
        }
        Update: {
          allow_repeat_winners?: boolean
          created_at?: string
          draw_at?: string | null
          eligible_countries?: string[] | null
          entry_closes_at?: string | null
          entry_opens_at?: string | null
          id?: string
          minimum_age?: number | null
          name?: string
          prize_amount?: number | null
          prize_currency?: string | null
          prize_description?: string | null
          referrals_required?: number | null
          rules_version?: string | null
          status?: Database["public"]["Enums"]["campaign_status"]
          timezone?: string | null
          updated_at?: string
          winner_count?: number | null
        }
        Relationships: []
      }
      draws: {
        Row: {
          allow_repeat_winners: boolean
          campaign_id: string
          drawn_at: string
          drawn_by: string
          eligible_count: number
          eligible_entry_ids: string[]
          eligible_hash: string
          id: string
          method: string
          requested_count: number
          seed: string
          selected_count: number
        }
        ComputedFields: never
        Insert: {
          allow_repeat_winners: boolean
          campaign_id: string
          drawn_at?: string
          drawn_by: string
          eligible_count: number
          eligible_entry_ids: string[]
          eligible_hash: string
          id?: string
          method: string
          requested_count: number
          seed: string
          selected_count: number
        }
        Update: {
          allow_repeat_winners?: boolean
          campaign_id?: string
          drawn_at?: string
          drawn_by?: string
          eligible_count?: number
          eligible_entry_ids?: string[]
          eligible_hash?: string
          id?: string
          method?: string
          requested_count?: number
          seed?: string
          selected_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "draws_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      entries: {
        Row: {
          campaign_id: string
          eligibility_checked_at: string | null
          eligibility_reasons: string[]
          eligibility_result: Database["public"]["Enums"]["eligibility_result"]
          entered_at: string
          id: string
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          rules_accepted_at: string
          rules_version_accepted: string
          status: Database["public"]["Enums"]["entry_status"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          eligibility_checked_at?: string | null
          eligibility_reasons?: string[]
          eligibility_result?: Database["public"]["Enums"]["eligibility_result"]
          entered_at?: string
          id?: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          rules_accepted_at?: string
          rules_version_accepted: string
          status?: Database["public"]["Enums"]["entry_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          campaign_id?: string
          eligibility_checked_at?: string | null
          eligibility_reasons?: string[]
          eligibility_result?: Database["public"]["Enums"]["eligibility_result"]
          entered_at?: string
          id?: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          rules_accepted_at?: string
          rules_version_accepted?: string
          status?: Database["public"]["Enums"]["entry_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "entries_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          country_code: string | null
          created_at: string
          date_of_birth: string | null
          display_name: string | null
          eligibility_status: Database["public"]["Enums"]["eligibility_result"]
          email: string | null
          id: string
          marketing_consent: boolean
          referral_code: string
          telegram_username: string | null
          updated_at: string
          winners_board_consent: boolean
        }
        ComputedFields: never
        Insert: {
          country_code?: string | null
          created_at?: string
          date_of_birth?: string | null
          display_name?: string | null
          eligibility_status?: Database["public"]["Enums"]["eligibility_result"]
          email?: string | null
          id: string
          marketing_consent?: boolean
          referral_code?: string
          telegram_username?: string | null
          updated_at?: string
          winners_board_consent?: boolean
        }
        Update: {
          country_code?: string | null
          created_at?: string
          date_of_birth?: string | null
          display_name?: string | null
          eligibility_status?: Database["public"]["Enums"]["eligibility_result"]
          email?: string | null
          id?: string
          marketing_consent?: boolean
          referral_code?: string
          telegram_username?: string | null
          updated_at?: string
          winners_board_consent?: boolean
        }
        Relationships: []
      }
      referrals: {
        Row: {
          campaign_id: string
          created_at: string
          id: string
          note: string | null
          referred_user_id: string
          referrer_id: string
          status: Database["public"]["Enums"]["review_status"]
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          created_at?: string
          id?: string
          note?: string | null
          referred_user_id: string
          referrer_id: string
          status?: Database["public"]["Enums"]["review_status"]
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          campaign_id?: string
          created_at?: string
          id?: string
          note?: string | null
          referred_user_id?: string
          referrer_id?: string
          status?: Database["public"]["Enums"]["review_status"]
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "referrals_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_referred_user_id_fkey"
            columns: ["referred_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_referrer_id_fkey"
            columns: ["referrer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      task_submissions: {
        Row: {
          entry_id: string
          id: string
          proof_text: string | null
          proof_url: string | null
          review_note: string | null
          review_status: Database["public"]["Enums"]["review_status"]
          reviewed_at: string | null
          reviewer_id: string | null
          submitted_at: string
          task_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          entry_id: string
          id?: string
          proof_text?: string | null
          proof_url?: string | null
          review_note?: string | null
          review_status?: Database["public"]["Enums"]["review_status"]
          reviewed_at?: string | null
          reviewer_id?: string | null
          submitted_at?: string
          task_id: string
          user_id: string
        }
        Update: {
          entry_id?: string
          id?: string
          proof_text?: string | null
          proof_url?: string | null
          review_note?: string | null
          review_status?: Database["public"]["Enums"]["review_status"]
          reviewed_at?: string | null
          reviewer_id?: string | null
          submitted_at?: string
          task_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_submissions_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_submissions_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "campaign_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_submissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      winners: {
        Row: {
          campaign_id: string
          consent_decided_at: string | null
          consent_status: Database["public"]["Enums"]["consent_status"]
          consent_token_expires_at: string | null
          consent_token_hash: string | null
          draw_id: string
          draw_position: number
          entry_id: string
          id: string
          prize_description: string | null
          public_display_name: string | null
          user_id: string
          won_at: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          consent_decided_at?: string | null
          consent_status?: Database["public"]["Enums"]["consent_status"]
          consent_token_expires_at?: string | null
          consent_token_hash?: string | null
          draw_id: string
          draw_position: number
          entry_id: string
          id?: string
          prize_description?: string | null
          public_display_name?: string | null
          user_id: string
          won_at?: string
        }
        Update: {
          campaign_id?: string
          consent_decided_at?: string | null
          consent_status?: Database["public"]["Enums"]["consent_status"]
          consent_token_expires_at?: string | null
          consent_token_hash?: string | null
          draw_id?: string
          draw_position?: number
          entry_id?: string
          id?: string
          prize_description?: string | null
          public_display_name?: string | null
          user_id?: string
          won_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "winners_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "winners_draw_id_fkey"
            columns: ["draw_id"]
            isOneToOne: false
            referencedRelation: "draws"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "winners_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "winners_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      apply_winner_consent: {
        Args: {
          _approve: boolean
          _display_name: string
          _source: string
          _winner_id: string
        }
        Returns: undefined
      }
      check_entry_eligibility: {
        Args: { _entry_id: string }
        Returns: Database["public"]["Enums"]["eligibility_result"]
      }
      claim_admin_invite: { Args: Record<PropertyKey, never>; Returns: boolean }
      claim_referral: {
        Args: { _campaign_id: string; _code: string }
        Returns: string
      }
      compute_entry_eligibility: {
        Args: { _entry_id: string }
        Returns: Database["public"]["Enums"]["eligibility_result"]
      }
      create_winner_consent_link: {
        Args: { _winner_id: string }
        Returns: string
      }
      enter_campaign: {
        Args: { _campaign_id: string; _rules_version: string }
        Returns: string
      }
      get_public_winners: {
        Args: { _limit?: number; _offset?: number }
        Returns: {
          campaign: string
          chosen_name: string
          id: string
          prize: string
          win_date: string
        }[]
      }
      get_winner_consent_request: {
        Args: { _token: string }
        Returns: {
          campaign: string
          expires_at: string
          prize: string
          win_date: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      invite_admin: { Args: { _email: string }; Returns: undefined }
      is_email_confirmed: { Args: { _user_id: string }; Returns: boolean }
      log_admin_action: {
        Args: {
          _action: string
          _details: Json
          _entity_id: string
          _entity_table: string
        }
        Returns: undefined
      }
      require_admin: { Args: Record<PropertyKey, never>; Returns: string }
      require_user: { Args: Record<PropertyKey, never>; Returns: string }
      respond_winner_consent: {
        Args: { _approve: boolean; _display_name?: string; _token: string }
        Returns: boolean
      }
      review_entry: {
        Args: { _approve: boolean; _entry_id: string; _note?: string }
        Returns: undefined
      }
      review_task_submission: {
        Args: { _approve: boolean; _note?: string; _submission_id: string }
        Returns: undefined
      }
      revoke_admin: { Args: { _user_id: string }; Returns: undefined }
      run_draw: { Args: { _campaign_id: string }; Returns: string }
      set_my_winner_consent: {
        Args: { _approve: boolean; _display_name?: string; _winner_id: string }
        Returns: undefined
      }
      submit_task_proof: {
        Args: {
          _entry_id: string
          _proof_text: string
          _proof_url: string
          _task_id: string
        }
        Returns: string
      }
      verify_referral: {
        Args: { _approve: boolean; _note?: string; _referral_id: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin"
      campaign_status: "draft" | "open" | "closed" | "drawn" | "archived"
      consent_status: "pending" | "granted" | "declined"
      eligibility_result: "unchecked" | "eligible" | "ineligible"
      entry_status: "pending" | "approved" | "rejected" | "withdrawn"
      review_status: "pending" | "approved" | "rejected"
      task_kind:
        | "follow"
        | "repost"
        | "comment"
        | "referral"
        | "purchase"
        | "other"
      task_proof: "auto" | "review" | "link"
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
  public: {
    Enums: {
      app_role: ["admin"],
      campaign_status: ["draft", "open", "closed", "drawn", "archived"],
      consent_status: ["pending", "granted", "declined"],
      eligibility_result: ["unchecked", "eligible", "ineligible"],
      entry_status: ["pending", "approved", "rejected", "withdrawn"],
      review_status: ["pending", "approved", "rejected"],
      task_kind: [
        "follow",
        "repost",
        "comment",
        "referral",
        "purchase",
        "other",
      ],
      task_proof: ["auto", "review", "link"],
    },
  },
} as const
