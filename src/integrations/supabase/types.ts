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
      ai_chat_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          mode: string | null
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          mode?: string | null
          role: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          mode?: string | null
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      app_errors: {
        Row: {
          context: Json | null
          created_at: string
          id: string
          message: string
          resolved: boolean
          severity: Database["public"]["Enums"]["error_severity"]
          source: Database["public"]["Enums"]["error_source"]
          stack: string | null
          url: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          context?: Json | null
          created_at?: string
          id?: string
          message: string
          resolved?: boolean
          severity?: Database["public"]["Enums"]["error_severity"]
          source?: Database["public"]["Enums"]["error_source"]
          stack?: string | null
          url?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          context?: Json | null
          created_at?: string
          id?: string
          message?: string
          resolved?: boolean
          severity?: Database["public"]["Enums"]["error_severity"]
          source?: Database["public"]["Enums"]["error_source"]
          stack?: string | null
          url?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      applied_plans: {
        Row: {
          applied_nutrition: boolean
          applied_targets: boolean
          applied_training: boolean
          created_at: string
          id: string
          plan: NonNullable<Json>
          summary: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          applied_nutrition?: boolean
          applied_targets?: boolean
          applied_training?: boolean
          created_at?: string
          id?: string
          plan: NonNullable<Json>
          summary?: string | null
          user_id: string
        }
        Update: {
          applied_nutrition?: boolean
          applied_targets?: boolean
          applied_training?: boolean
          created_at?: string
          id?: string
          plan?: NonNullable<Json>
          summary?: string | null
          user_id?: string
        }
        Relationships: []
      }
      challenges: {
        Row: {
          challenge_id: string
          created_at: string
          id: string
          progress: number | null
          start_date: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          challenge_id: string
          created_at?: string
          id?: string
          progress?: number | null
          start_date: string
          updated_at?: string
          user_id: string
        }
        Update: {
          challenge_id?: string
          created_at?: string
          id?: string
          progress?: number | null
          start_date?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      comment_reports: {
        Row: {
          comment_id: string
          created_at: string
          details: string | null
          id: string
          reason: string
          reporter_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          comment_id: string
          created_at?: string
          details?: string | null
          id?: string
          reason: string
          reporter_id: string
          status?: string
        }
        Update: {
          comment_id?: string
          created_at?: string
          details?: string | null
          id?: string
          reason?: string
          reporter_id?: string
          status?: string
        }
        Relationships: []
      }
      daily_health_logs: {
        Row: {
          active_calories: number | null
          created_at: string | null
          exercise_minutes: number | null
          id: string
          log_date: string
          screen_time_minutes: number | null
          steps: number | null
          updated_at: string | null
          user_id: string
          water_liters: number | null
        }
        ComputedFields: never
        Insert: {
          active_calories?: number | null
          created_at?: string | null
          exercise_minutes?: number | null
          id?: string
          log_date: string
          screen_time_minutes?: number | null
          steps?: number | null
          updated_at?: string | null
          user_id: string
          water_liters?: number | null
        }
        Update: {
          active_calories?: number | null
          created_at?: string | null
          exercise_minutes?: number | null
          id?: string
          log_date?: string
          screen_time_minutes?: number | null
          steps?: number | null
          updated_at?: string | null
          user_id?: string
          water_liters?: number | null
        }
        Relationships: []
      }
      daily_spins: {
        Row: {
          created_at: string
          id: string
          prize_type: string
          prize_value: number
          spin_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          prize_type: string
          prize_value?: number
          spin_date: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          prize_type?: string
          prize_value?: number
          spin_date?: string
          user_id?: string
        }
        Relationships: []
      }
      duels: {
        Row: {
          challenger_id: string
          challenger_score: number
          created_at: string
          end_date: string
          id: string
          opponent_id: string
          opponent_score: number
          start_date: string
          status: string
          winner_id: string | null
        }
        ComputedFields: never
        Insert: {
          challenger_id: string
          challenger_score?: number
          created_at?: string
          end_date?: string
          id?: string
          opponent_id: string
          opponent_score?: number
          start_date?: string
          status?: string
          winner_id?: string | null
        }
        Update: {
          challenger_id?: string
          challenger_score?: number
          created_at?: string
          end_date?: string
          id?: string
          opponent_id?: string
          opponent_score?: number
          start_date?: string
          status?: string
          winner_id?: string | null
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      eula_acceptances: {
        Row: {
          accepted_at: string
          id: string
          user_id: string
          version: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          id?: string
          user_id: string
          version: string
        }
        Update: {
          accepted_at?: string
          id?: string
          user_id?: string
          version?: string
        }
        Relationships: []
      }
      friendships: {
        Row: {
          created_at: string
          id: string
          receiver_id: string
          sender_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          receiver_id: string
          sender_id: string
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          receiver_id?: string
          sender_id?: string
          status?: string
        }
        Relationships: []
      }
      habits: {
        Row: {
          completed: boolean
          created_at: string
          habit_date: string
          habit_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          created_at?: string
          habit_date: string
          habit_id: string
          id?: string
          user_id: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          habit_date?: string
          habit_id?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      journal_entries: {
        Row: {
          created_at: string
          entry_date: string
          grateful: string | null
          hard: string | null
          id: string
          improve: string | null
          learned: string | null
          score: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entry_date: string
          grateful?: string | null
          hard?: string | null
          id?: string
          improve?: string | null
          learned?: string | null
          score?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          entry_date?: string
          grateful?: string | null
          hard?: string | null
          id?: string
          improve?: string | null
          learned?: string | null
          score?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      nutrition_logs: {
        Row: {
          calories: number
          carbs: number
          created_at: string
          fat: number
          food_name: string
          id: string
          log_date: string
          portion: string | null
          protein: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          calories?: number
          carbs?: number
          created_at?: string
          fat?: number
          food_name: string
          id?: string
          log_date: string
          portion?: string | null
          protein?: number
          user_id: string
        }
        Update: {
          calories?: number
          carbs?: number
          created_at?: string
          fat?: number
          food_name?: string
          id?: string
          log_date?: string
          portion?: string | null
          protein?: number
          user_id?: string
        }
        Relationships: []
      }
      nutrition_profiles: {
        Row: {
          activity_level: string
          age: number
          created_at: string
          daily_calories: number | null
          daily_carbs: number | null
          daily_fat: number | null
          daily_protein: number | null
          gender: string
          goal: string
          height: number
          id: string
          updated_at: string
          user_id: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          activity_level: string
          age: number
          created_at?: string
          daily_calories?: number | null
          daily_carbs?: number | null
          daily_fat?: number | null
          daily_protein?: number | null
          gender: string
          goal: string
          height: number
          id?: string
          updated_at?: string
          user_id: string
          weight: number
        }
        Update: {
          activity_level?: string
          age?: number
          created_at?: string
          daily_calories?: number | null
          daily_carbs?: number | null
          daily_fat?: number | null
          daily_protein?: number | null
          gender?: string
          goal?: string
          height?: number
          id?: string
          updated_at?: string
          user_id?: string
          weight?: number
        }
        Relationships: []
      }
      photo_comments: {
        Row: {
          content: string
          created_at: string
          id: string
          photo_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          photo_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          photo_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "photo_comments_photo_id_fkey"
            columns: ["photo_id"]
            isOneToOne: false
            referencedRelation: "progress_photos"
            referencedColumns: ["id"]
          },
        ]
      }
      photo_likes: {
        Row: {
          created_at: string
          id: string
          photo_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          photo_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          photo_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "photo_likes_photo_id_fkey"
            columns: ["photo_id"]
            isOneToOne: false
            referencedRelation: "progress_photos"
            referencedColumns: ["id"]
          },
        ]
      }
      photo_reports: {
        Row: {
          created_at: string
          details: string | null
          id: string
          photo_id: string
          reason: string
          reporter_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: string | null
          id?: string
          photo_id: string
          reason: string
          reporter_id: string
          status?: string
        }
        Update: {
          created_at?: string
          details?: string | null
          id?: string
          photo_id?: string
          reason?: string
          reporter_id?: string
          status?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      progress_photos: {
        Row: {
          caption: string | null
          created_at: string
          id: string
          image_url: string
          is_public: boolean
          photo_date: string
          photo_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          id?: string
          image_url: string
          is_public?: boolean
          photo_date: string
          photo_type?: string
          user_id: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          id?: string
          image_url?: string
          is_public?: boolean
          photo_date?: string
          photo_type?: string
          user_id?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      task_completions: {
        Row: {
          completed: boolean
          completion_date: string
          created_at: string
          id: string
          task_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          completion_date: string
          created_at?: string
          id?: string
          task_id: string
          user_id: string
        }
        Update: {
          completed?: boolean
          completion_date?: string
          created_at?: string
          id?: string
          task_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_completions_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          category: string
          created_at: string
          days: string[]
          end_date: string
          end_time: string
          id: string
          meaning: string | null
          name: string
          start_date: string
          start_time: string
          updated_at: string
          user_id: string
          workout_details: Json | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          days?: string[]
          end_date: string
          end_time?: string
          id?: string
          meaning?: string | null
          name: string
          start_date: string
          start_time?: string
          updated_at?: string
          user_id: string
          workout_details?: Json | null
        }
        Update: {
          category?: string
          created_at?: string
          days?: string[]
          end_date?: string
          end_time?: string
          id?: string
          meaning?: string | null
          name?: string
          start_date?: string
          start_time?: string
          updated_at?: string
          user_id?: string
          workout_details?: Json | null
        }
        Relationships: []
      }
      user_achievements: {
        Row: {
          achievement_id: string
          id: string
          unlocked_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          achievement_id: string
          id?: string
          unlocked_at?: string
          user_id: string
        }
        Update: {
          achievement_id?: string
          id?: string
          unlocked_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          blocked_id: string
          blocker_id: string
          created_at?: string
          id?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
          id?: string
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
      user_seasons: {
        Row: {
          created_at: string
          id: string
          league: string
          season_end: string
          season_number: number
          season_rank: number | null
          season_start: string
          season_xp: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          league?: string
          season_end?: string
          season_number?: number
          season_rank?: number | null
          season_start?: string
          season_xp?: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          league?: string
          season_end?: string
          season_number?: number
          season_rank?: number | null
          season_start?: string
          season_xp?: number
          user_id?: string
        }
        Relationships: []
      }
      user_stats: {
        Row: {
          created_at: string
          current_streak: number
          id: string
          last_active_date: string | null
          level: number
          longest_streak: number
          total_tasks_completed: number
          updated_at: string
          user_id: string
          xp: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_streak?: number
          id?: string
          last_active_date?: string | null
          level?: number
          longest_streak?: number
          total_tasks_completed?: number
          updated_at?: string
          user_id: string
          xp?: number
        }
        Update: {
          created_at?: string
          current_streak?: number
          id?: string
          last_active_date?: string | null
          level?: number
          longest_streak?: number
          total_tasks_completed?: number
          updated_at?: string
          user_id?: string
          xp?: number
        }
        Relationships: []
      }
      user_subscriptions: {
        Row: {
          created_at: string
          expires_at: string | null
          id: string
          is_premium: boolean
          product_id: string | null
          revenuecat_user_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string | null
          id?: string
          is_premium?: boolean
          product_id?: string | null
          revenuecat_user_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          id?: string
          is_premium?: boolean
          product_id?: string | null
          revenuecat_user_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_targets: {
        Row: {
          created_at: string
          id: string
          sleep_hours: number
          training_days_per_week: number
          updated_at: string
          user_id: string
          water_liters: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          sleep_hours?: number
          training_days_per_week?: number
          updated_at?: string
          user_id: string
          water_liters?: number
        }
        Update: {
          created_at?: string
          id?: string
          sleep_hours?: number
          training_days_per_week?: number
          updated_at?: string
          user_id?: string
          water_liters?: number
        }
        Relationships: []
      }
      workout_sessions: {
        Row: {
          created_at: string
          day_name: string | null
          duration_seconds: number | null
          ended_at: string | null
          focus: string | null
          id: string
          notes: string | null
          session_date: string
          started_at: string
          task_id: string | null
          total_sets: number | null
          total_volume: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day_name?: string | null
          duration_seconds?: number | null
          ended_at?: string | null
          focus?: string | null
          id?: string
          notes?: string | null
          session_date: string
          started_at?: string
          task_id?: string | null
          total_sets?: number | null
          total_volume?: number | null
          user_id: string
        }
        Update: {
          created_at?: string
          day_name?: string | null
          duration_seconds?: number | null
          ended_at?: string | null
          focus?: string | null
          id?: string
          notes?: string | null
          session_date?: string
          started_at?: string
          task_id?: string | null
          total_sets?: number | null
          total_volume?: number | null
          user_id?: string
        }
        Relationships: []
      }
      workout_sets: {
        Row: {
          created_at: string
          exercise_name: string
          exercise_order: number
          id: string
          reps: number | null
          reps_target_max: number | null
          reps_target_min: number | null
          rir: number | null
          session_id: string
          set_number: number
          user_id: string
          weight: number | null
          weighted: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          exercise_name: string
          exercise_order?: number
          id?: string
          reps?: number | null
          reps_target_max?: number | null
          reps_target_min?: number | null
          rir?: number | null
          session_id: string
          set_number: number
          user_id: string
          weight?: number | null
          weighted?: boolean
        }
        Update: {
          created_at?: string
          exercise_name?: string
          exercise_order?: number
          id?: string
          reps?: number | null
          reps_target_max?: number | null
          reps_target_min?: number | null
          rir?: number | null
          session_id?: string
          set_number?: number
          user_id?: string
          weight?: number | null
          weighted?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "workout_sets_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "workout_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_get_activity_daily: {
        Args: Record<PropertyKey, never>
        Returns: {
          active_users: number
          completions: number
          day: string
        }[]
      }
      admin_get_errors_summary: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_get_signups_daily: {
        Args: Record<PropertyKey, never>
        Returns: {
          day: string
          signups: number
        }[]
      }
      admin_get_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_list_errors: {
        Args: {
          _limit?: number
          _only_unresolved?: boolean
          _severity?: string
        }
        Returns: {
          context: Json
          created_at: string
          id: string
          message: string
          resolved: boolean
          severity: string
          source: string
          stack: string
          url: string
          user_agent: string
          user_id: string
        }[]
      }
      claim_achievement: { Args: { _achievement_id: string }; Returns: boolean }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      find_profile_by_name: {
        Args: { _query: string }
        Returns: {
          display_name: string
          user_id: string
        }[]
      }
      get_leaderboard: {
        Args: Record<PropertyKey, never>
        Returns: {
          current_streak: number
          display_name: string
          level: number
          longest_streak: number
          total_tasks_completed: number
          user_id: string
          xp: number
        }[]
      }
      get_season_leaderboard: {
        Args: { _season: number }
        Returns: {
          display_name: string
          league: string
          season_xp: number
          user_id: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_blocked_with: { Args: { _other: string }; Returns: boolean }
      is_friend_of: { Args: { _other: string }; Returns: boolean }
      is_valid_task_completion_date: {
        Args: { _completion_date: string; _task_id: string }
        Returns: boolean
      }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      sync_my_stats: { Args: { _sync_season?: boolean }; Returns: Json }
    }
    Enums: {
      app_role: "admin" | "user"
      error_severity: "debug" | "info" | "warn" | "error" | "critical"
      error_source:
        | "client"
        | "server"
        | "network"
        | "auth"
        | "db"
        | "payment"
        | "ai"
        | "edge_function"
        | "unknown"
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
      app_role: ["admin", "user"],
      error_severity: ["debug", "info", "warn", "error", "critical"],
      error_source: [
        "client",
        "server",
        "network",
        "auth",
        "db",
        "payment",
        "ai",
        "edge_function",
        "unknown",
      ],
    },
  },
} as const
