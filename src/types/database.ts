export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string | null
          full_name: string | null
          avatar_url: string | null
          weight_target_lbs: number | null
          calorie_target: number | null
          protein_target_g: number | null
          water_target_oz: number | null
          weekly_run_target_miles: number | null
          current_salary: number | null
          income_goal: number | null
          emergency_fund_target: number | null
          daily_focus_default: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email?: string | null
          full_name?: string | null
          avatar_url?: string | null
          weight_target_lbs?: number | null
          calorie_target?: number | null
          protein_target_g?: number | null
          water_target_oz?: number | null
          weekly_run_target_miles?: number | null
          current_salary?: number | null
          income_goal?: number | null
          emergency_fund_target?: number | null
          daily_focus_default?: string | null
        }
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>
      }
      daily_entries: {
        Row: {
          id: string
          user_id: string
          entry_date: string
          daily_intention: string | null
          phone_intention_met: boolean | null
          phone_free_family: boolean | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          entry_date: string
          daily_intention?: string | null
          phone_intention_met?: boolean | null
          phone_free_family?: boolean | null
          notes?: string | null
        }
        Update: Partial<Database['public']['Tables']['daily_entries']['Insert']>
      }
      daily_tasks: {
        Row: {
          id: string
          user_id: string
          entry_date: string
          title: string
          is_completed: boolean
          priority: number
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          entry_date?: string
          title: string
          is_completed?: boolean
          priority?: number
          sort_order?: number
        }
        Update: Partial<Database['public']['Tables']['daily_tasks']['Insert']>
      }
      habits: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          is_active: boolean
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          is_active?: boolean
          sort_order?: number
        }
        Update: Partial<Database['public']['Tables']['habits']['Insert']>
      }
      habit_completions: {
        Row: {
          id: string
          user_id: string
          habit_id: string
          completion_date: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          habit_id: string
          completion_date?: string
        }
        Update: Partial<Database['public']['Tables']['habit_completions']['Insert']>
      }
      weight_entries: {
        Row: {
          id: string
          user_id: string
          entry_date: string
          weight_lbs: number
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          entry_date?: string
          weight_lbs: number
          notes?: string | null
        }
        Update: Partial<Database['public']['Tables']['weight_entries']['Insert']>
      }
      nutrition_entries: {
        Row: {
          id: string
          user_id: string
          entry_date: string
          calories: number | null
          protein_g: number | null
          carbs_g: number | null
          fat_g: number | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          entry_date?: string
          calories?: number | null
          protein_g?: number | null
          carbs_g?: number | null
          fat_g?: number | null
          notes?: string | null
        }
        Update: Partial<Database['public']['Tables']['nutrition_entries']['Insert']>
      }
      water_entries: {
        Row: {
          id: string
          user_id: string
          entry_date: string
          amount_oz: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          entry_date?: string
          amount_oz?: number
        }
        Update: Partial<Database['public']['Tables']['water_entries']['Insert']>
      }
      running_entries: {
        Row: {
          id: string
          user_id: string
          entry_date: string
          distance_miles: number
          duration_minutes: number | null
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          entry_date?: string
          distance_miles: number
          duration_minutes?: number | null
          notes?: string | null
        }
        Update: Partial<Database['public']['Tables']['running_entries']['Insert']>
      }
      workout_sessions: {
        Row: {
          id: string
          user_id: string
          entry_date: string
          name: string | null
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          entry_date?: string
          name?: string | null
          notes?: string | null
        }
        Update: Partial<Database['public']['Tables']['workout_sessions']['Insert']>
      }
      workout_exercises: {
        Row: {
          id: string
          user_id: string
          session_id: string
          exercise_name: string
          sets: number | null
          reps: number | null
          weight_lbs: number | null
          notes: string | null
          sort_order: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          session_id: string
          exercise_name: string
          sets?: number | null
          reps?: number | null
          weight_lbs?: number | null
          notes?: string | null
          sort_order?: number
        }
        Update: Partial<Database['public']['Tables']['workout_exercises']['Insert']>
      }
      focus_sessions: {
        Row: {
          id: string
          user_id: string
          started_at: string
          duration_minutes: number
          completed: boolean
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          started_at?: string
          duration_minutes: number
          completed?: boolean
          notes?: string | null
        }
        Update: Partial<Database['public']['Tables']['focus_sessions']['Insert']>
      }
      goals: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string | null
          category: string | null
          target_date: string | null
          status: string
          progress_notes: string | null
          related_project_ids: string[] | null
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description?: string | null
          category?: string | null
          target_date?: string | null
          status?: string
          progress_notes?: string | null
          related_project_ids?: string[] | null
          sort_order?: number
        }
        Update: Partial<Database['public']['Tables']['goals']['Insert']>
      }
      projects: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          status: string
          priority: number
          next_action: string | null
          target_date: string | null
          notes: string | null
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          status?: string
          priority?: number
          next_action?: string | null
          target_date?: string | null
          notes?: string | null
          sort_order?: number
        }
        Update: Partial<Database['public']['Tables']['projects']['Insert']>
      }
      captures: {
        Row: {
          id: string
          user_id: string
          content: string
          capture_type: string
          is_processed: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          content: string
          capture_type?: string
          is_processed?: boolean
        }
        Update: Partial<Database['public']['Tables']['captures']['Insert']>
      }
      financial_entries: {
        Row: {
          id: string
          user_id: string
          entry_month: string
          monthly_income: number | null
          monthly_expenses: number | null
          savings: number | null
          emergency_fund: number | null
          investment_contributions: number | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          entry_month: string
          monthly_income?: number | null
          monthly_expenses?: number | null
          savings?: number | null
          emergency_fund?: number | null
          investment_contributions?: number | null
          notes?: string | null
        }
        Update: Partial<Database['public']['Tables']['financial_entries']['Insert']>
      }
      family_entries: {
        Row: {
          id: string
          user_id: string
          entry_date: string
          intention: string | null
          phone_free: boolean | null
          activity: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          entry_date?: string
          intention?: string | null
          phone_free?: boolean | null
          activity?: string | null
          notes?: string | null
        }
        Update: Partial<Database['public']['Tables']['family_entries']['Insert']>
      }
    }
  }
}

// Convenience type aliases
export type Profile = Database['public']['Tables']['profiles']['Row']
export type DailyTask = Database['public']['Tables']['daily_tasks']['Row']
export type Habit = Database['public']['Tables']['habits']['Row']
export type HabitCompletion = Database['public']['Tables']['habit_completions']['Row']
export type WeightEntry = Database['public']['Tables']['weight_entries']['Row']
export type NutritionEntry = Database['public']['Tables']['nutrition_entries']['Row']
export type WaterEntry = Database['public']['Tables']['water_entries']['Row']
export type RunningEntry = Database['public']['Tables']['running_entries']['Row']
export type WorkoutSession = Database['public']['Tables']['workout_sessions']['Row']
export type WorkoutExercise = Database['public']['Tables']['workout_exercises']['Row']
export type FocusSession = Database['public']['Tables']['focus_sessions']['Row']
export type Goal = Database['public']['Tables']['goals']['Row']
export type Project = Database['public']['Tables']['projects']['Row']
export type Capture = Database['public']['Tables']['captures']['Row']
export type FinancialEntry = Database['public']['Tables']['financial_entries']['Row']
export type FamilyEntry = Database['public']['Tables']['family_entries']['Row']
export type DailyEntry = Database['public']['Tables']['daily_entries']['Row']
