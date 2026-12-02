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
  public: {
    Tables: {
      cases: {
        Row: {
          accused: string | null
          case_number: string | null
          case_year: number | null
          complainant: string | null
          court_id: number
          created_at: string
          date_of_notice: string | null
          disposal_date: string | null
          district_id: number
          establishment: string | null
          fine_amount: number | null
          fine_unknown: boolean
          hazard_note: string | null
          id: string
          nature: Database["public"]["Enums"]["nature_kind"]
          outcome_note: string | null
          rehab_note: string | null
          sector_id: number | null
          sl_no: number | null
          stage_raw: string | null
          status: Database["public"]["Enums"]["status_kind"]
          sub_sector_id: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accused?: string | null
          case_number?: string | null
          case_year?: number | null
          complainant?: string | null
          court_id: number
          created_at?: string
          date_of_notice?: string | null
          disposal_date?: string | null
          district_id: number
          establishment?: string | null
          fine_amount?: number | null
          fine_unknown?: boolean
          hazard_note?: string | null
          id?: string
          nature?: Database["public"]["Enums"]["nature_kind"]
          outcome_note?: string | null
          rehab_note?: string | null
          sector_id?: number | null
          sl_no?: number | null
          stage_raw?: string | null
          status?: Database["public"]["Enums"]["status_kind"]
          sub_sector_id?: number | null
          updated_at?: string
        }
        Update: {
          accused?: string | null
          case_number?: string | null
          case_year?: number | null
          complainant?: string | null
          court_id?: number
          created_at?: string
          date_of_notice?: string | null
          disposal_date?: string | null
          district_id?: number
          establishment?: string | null
          fine_amount?: number | null
          fine_unknown?: boolean
          hazard_note?: string | null
          id?: string
          nature?: Database["public"]["Enums"]["nature_kind"]
          outcome_note?: string | null
          rehab_note?: string | null
          sector_id?: number | null
          sl_no?: number | null
          stage_raw?: string | null
          status?: Database["public"]["Enums"]["status_kind"]
          sub_sector_id?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cases_court_id_fkey"
            columns: ["court_id"]
            isOneToOne: false
            referencedRelation: "courts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cases_district_id_fkey"
            columns: ["district_id"]
            isOneToOne: false
            referencedRelation: "districts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cases_district_id_fkey"
            columns: ["district_id"]
            isOneToOne: false
            referencedRelation: "v_cases"
            referencedColumns: ["district_id"]
          },
          {
            foreignKeyName: "cases_sector_id_fkey"
            columns: ["sector_id"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cases_sub_sector_id_fkey"
            columns: ["sub_sector_id"]
            isOneToOne: false
            referencedRelation: "sub_sectors"
            referencedColumns: ["id"]
          },
        ]
      }
      children: {
        Row: {
          address: string | null
          age: number | null
          age_group: string | null
          case_id: string
          created_at: string
          gender: Database["public"]["Enums"]["gender_kind"]
          guardian_name: string | null
          guardian_occupation: string | null
          guardian_phone: string | null
          guardian_relation: string | null
          id: string
          name: string | null
          raw_child: string | null
          raw_family: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          age?: number | null
          age_group?: never
          case_id: string
          created_at?: string
          gender?: Database["public"]["Enums"]["gender_kind"]
          guardian_name?: string | null
          guardian_occupation?: string | null
          guardian_phone?: string | null
          guardian_relation?: string | null
          id?: string
          name?: string | null
          raw_child?: string | null
          raw_family?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          age?: number | null
          age_group?: never
          case_id?: string
          created_at?: string
          gender?: Database["public"]["Enums"]["gender_kind"]
          guardian_name?: string | null
          guardian_occupation?: string | null
          guardian_phone?: string | null
          guardian_relation?: string | null
          id?: string
          name?: string | null
          raw_child?: string | null
          raw_family?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "children_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "children_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "v_cases"
            referencedColumns: ["id"]
          },
        ]
      }
      courts: {
        Row: {
          district_id: number
          id: number
          name: string
        }
        ComputedFields: never
        Insert: {
          district_id: number
          id?: number
          name: string
        }
        Update: {
          district_id?: number
          id?: number
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "courts_district_id_fkey"
            columns: ["district_id"]
            isOneToOne: false
            referencedRelation: "districts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "courts_district_id_fkey"
            columns: ["district_id"]
            isOneToOne: false
            referencedRelation: "v_cases"
            referencedColumns: ["district_id"]
          },
        ]
      }
      districts: {
        Row: {
          division: string
          geo_key: string
          id: number
          name: string
        }
        ComputedFields: never
        Insert: {
          division: string
          geo_key: string
          id: number
          name: string
        }
        Update: {
          division?: string
          geo_key?: string
          id?: number
          name?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string | null
          id: string
          is_admin: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string | null
          id: string
          is_admin?: boolean
        }
        Update: {
          created_at?: string
          full_name?: string | null
          id?: string
          is_admin?: boolean
        }
        Relationships: []
      }
      sectors: {
        Row: {
          id: number
          name: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          name: string
        }
        Update: {
          id?: number
          name?: string
        }
        Relationships: []
      }
      sub_sectors: {
        Row: {
          id: number
          name: string
          sector_id: number | null
        }
        ComputedFields: never
        Insert: {
          id?: number
          name: string
          sector_id?: number | null
        }
        Update: {
          id?: number
          name?: string
          sector_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "sub_sectors_sector_id_fkey"
            columns: ["sector_id"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      v_cases: {
        Row: {
          accused: string | null
          case_number: string | null
          case_year: number | null
          child_count: number | null
          complainant: string | null
          court: string | null
          date_of_notice: string | null
          disposal_date: string | null
          district: string | null
          district_id: number | null
          establishment: string | null
          fine_amount: number | null
          fine_unknown: boolean | null
          geo_key: string | null
          id: string | null
          nature: Database["public"]["Enums"]["nature_kind"] | null
          outcome_note: string | null
          rehab_note: string | null
          sector: string | null
          sector_id: number | null
          sl_no: number | null
          status: Database["public"]["Enums"]["status_kind"] | null
          sub_sector: string | null
          sub_sector_id: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "cases_sector_id_fkey"
            columns: ["sector_id"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cases_sub_sector_id_fkey"
            columns: ["sub_sector_id"]
            isOneToOne: false
            referencedRelation: "sub_sectors"
            referencedColumns: ["id"]
          },
        ]
      }
      v_children: {
        Row: {
          address: string | null
          age: number | null
          age_group: string | null
          case_id: string | null
          case_year: number | null
          district_id: number | null
          gender: Database["public"]["Enums"]["gender_kind"] | null
          guardian_name: string | null
          guardian_occupation: string | null
          guardian_phone: string | null
          guardian_relation: string | null
          id: string | null
          name: string | null
          nature: Database["public"]["Enums"]["nature_kind"] | null
          status: Database["public"]["Enums"]["status_kind"] | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "cases_district_id_fkey"
            columns: ["district_id"]
            isOneToOne: false
            referencedRelation: "districts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cases_district_id_fkey"
            columns: ["district_id"]
            isOneToOne: false
            referencedRelation: "v_cases"
            referencedColumns: ["district_id"]
          },
          {
            foreignKeyName: "children_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "children_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "v_cases"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
    }
    Enums: {
      gender_kind: "male" | "female" | "other" | "unknown"
      nature_kind: "general" | "hazardous" | "unknown"
      status_kind: "ongoing" | "disposed" | "unknown"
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
      gender_kind: ["male", "female", "other", "unknown"],
      nature_kind: ["general", "hazardous", "unknown"],
      status_kind: ["ongoing", "disposed", "unknown"],
    },
  },
} as const
