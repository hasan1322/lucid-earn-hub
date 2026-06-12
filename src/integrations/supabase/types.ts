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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      ad_blocks: {
        Row: {
          created_at: string
          emoji: string
          enabled: boolean
          id: string
          name: string
          network: string | null
          reward_max: number
          reward_min: number
          script_url: string | null
          slot: number
          updated_at: string
          zone_id: string | null
        }
        Insert: {
          created_at?: string
          emoji?: string
          enabled?: boolean
          id?: string
          name: string
          network?: string | null
          reward_max?: number
          reward_min?: number
          script_url?: string | null
          slot: number
          updated_at?: string
          zone_id?: string | null
        }
        Update: {
          created_at?: string
          emoji?: string
          enabled?: boolean
          id?: string
          name?: string
          network?: string | null
          reward_max?: number
          reward_min?: number
          script_url?: string | null
          slot?: number
          updated_at?: string
          zone_id?: string | null
        }
        Relationships: []
      }
      ads_log: {
        Row: {
          created_at: string
          fingerprint: string | null
          id: string
          ip: string | null
          network: string
          reward: number
          user_id: string
        }
        Insert: {
          created_at?: string
          fingerprint?: string | null
          id?: string
          ip?: string | null
          network: string
          reward: number
          user_id: string
        }
        Update: {
          created_at?: string
          fingerprint?: string | null
          id?: string
          ip?: string | null
          network?: string
          reward?: number
          user_id?: string
        }
        Relationships: []
      }
      points_log: {
        Row: {
          amount: number
          created_at: string
          id: string
          meta: Json
          source: Database["public"]["Enums"]["point_source"]
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          id?: string
          meta?: Json
          source: Database["public"]["Enums"]["point_source"]
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          meta?: Json
          source?: Database["public"]["Enums"]["point_source"]
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          banned: boolean
          created_at: string
          first_name: string | null
          id: string
          is_premium: boolean
          language_code: string | null
          last_name: string | null
          last_seen_at: string
          points: number
          referral_code: string
          referrer_id: string | null
          telegram_id: number
          total_earned: number
          updated_at: string
          username: string | null
        }
        Insert: {
          avatar_url?: string | null
          banned?: boolean
          created_at?: string
          first_name?: string | null
          id: string
          is_premium?: boolean
          language_code?: string | null
          last_name?: string | null
          last_seen_at?: string
          points?: number
          referral_code?: string
          referrer_id?: string | null
          telegram_id: number
          total_earned?: number
          updated_at?: string
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          banned?: boolean
          created_at?: string
          first_name?: string | null
          id?: string
          is_premium?: boolean
          language_code?: string | null
          last_name?: string | null
          last_seen_at?: string
          points?: number
          referral_code?: string
          referrer_id?: string | null
          telegram_id?: number
          total_earned?: number
          updated_at?: string
          username?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_referrer_id_fkey"
            columns: ["referrer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      referrals: {
        Row: {
          bonus_paid: boolean
          commission_earned: number
          created_at: string
          id: string
          referred_id: string
          referrer_id: string
          tasks_completed: boolean
        }
        Insert: {
          bonus_paid?: boolean
          commission_earned?: number
          created_at?: string
          id?: string
          referred_id: string
          referrer_id: string
          tasks_completed?: boolean
        }
        Update: {
          bonus_paid?: boolean
          commission_earned?: number
          created_at?: string
          id?: string
          referred_id?: string
          referrer_id?: string
          tasks_completed?: boolean
        }
        Relationships: []
      }
      tasks: {
        Row: {
          active: boolean
          created_at: string
          description: string | null
          emoji: string | null
          id: string
          is_partner: boolean
          reward: number
          sort_order: number
          target_chat_id: string | null
          target_url: string
          task_type: Database["public"]["Enums"]["task_type"]
          title: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          description?: string | null
          emoji?: string | null
          id?: string
          is_partner?: boolean
          reward: number
          sort_order?: number
          target_chat_id?: string | null
          target_url: string
          task_type: Database["public"]["Enums"]["task_type"]
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          description?: string | null
          emoji?: string | null
          id?: string
          is_partner?: boolean
          reward?: number
          sort_order?: number
          target_chat_id?: string | null
          target_url?: string
          task_type?: Database["public"]["Enums"]["task_type"]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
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
      user_tasks: {
        Row: {
          completed_at: string
          id: string
          task_id: string
          user_id: string
        }
        Insert: {
          completed_at?: string
          id?: string
          task_id: string
          user_id: string
        }
        Update: {
          completed_at?: string
          id?: string
          task_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_tasks_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      withdrawals: {
        Row: {
          address: string
          admin_note: string | null
          amount_points: number
          amount_usd: number
          created_at: string
          fee_usd: number
          id: string
          net_amount_usd: number
          network: Database["public"]["Enums"]["withdraw_network"]
          processed_at: string | null
          status: Database["public"]["Enums"]["withdraw_status"]
          tx_id: string | null
          user_id: string
        }
        Insert: {
          address: string
          admin_note?: string | null
          amount_points: number
          amount_usd: number
          created_at?: string
          fee_usd: number
          id?: string
          net_amount_usd: number
          network: Database["public"]["Enums"]["withdraw_network"]
          processed_at?: string | null
          status?: Database["public"]["Enums"]["withdraw_status"]
          tx_id?: string | null
          user_id: string
        }
        Update: {
          address?: string
          admin_note?: string | null
          amount_points?: number
          amount_usd?: number
          created_at?: string
          fee_usd?: number
          id?: string
          net_amount_usd?: number
          network?: Database["public"]["Enums"]["withdraw_network"]
          processed_at?: string | null
          status?: Database["public"]["Enums"]["withdraw_status"]
          tx_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
      point_source:
        | "ad"
        | "task"
        | "referral"
        | "referral_commission"
        | "game"
        | "withdraw"
        | "admin_adjust"
        | "signup_bonus"
      task_type:
        | "join_channel"
        | "join_group"
        | "view_post"
        | "open_bot"
        | "partner"
      withdraw_network: "USDT_BEP20" | "TON"
      withdraw_status: "pending" | "approved" | "rejected" | "paid"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["admin", "user"],
      point_source: [
        "ad",
        "task",
        "referral",
        "referral_commission",
        "game",
        "withdraw",
        "admin_adjust",
        "signup_bonus",
      ],
      task_type: [
        "join_channel",
        "join_group",
        "view_post",
        "open_bot",
        "partner",
      ],
      withdraw_network: ["USDT_BEP20", "TON"],
      withdraw_status: ["pending", "approved", "rejected", "paid"],
    },
  },
} as const
