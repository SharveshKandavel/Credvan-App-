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
      account_closures: {
        Row: {
          closed_at: string
          id: string
          profile_id: string
          reason: string
        }
        Insert: {
          closed_at?: string
          id?: string
          profile_id: string
          reason: string
        }
        Update: {
          closed_at?: string
          id?: string
          profile_id?: string
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "account_closures_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      accounts: {
        Row: {
          archived_at: string | null
          created_at: string | null
          description: string | null
          id: string
          name: string
          type: string
        }
        Insert: {
          archived_at?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
          type: string
        }
        Update: {
          archived_at?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
          type?: string
        }
        Relationships: []
      }
      advance_request_transitions: {
        Row: {
          actor_id: string | null
          advance_request_id: string | null
          created_at: string | null
          from_status: string | null
          id: string
          to_status: string
        }
        Insert: {
          actor_id?: string | null
          advance_request_id?: string | null
          created_at?: string | null
          from_status?: string | null
          id?: string
          to_status: string
        }
        Update: {
          actor_id?: string | null
          advance_request_id?: string | null
          created_at?: string | null
          from_status?: string | null
          id?: string
          to_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "advance_request_transitions_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advance_request_transitions_advance_request_id_fkey"
            columns: ["advance_request_id"]
            isOneToOne: false
            referencedRelation: "advance_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      advance_requests: {
        Row: {
          amount_cents: number
          created_at: string | null
          employee_id: string | null
          employer_id: string | null
          id: string
          idempotency_key: string
          payment_method_id: string | null
          shift_id: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          amount_cents: number
          created_at?: string | null
          employee_id?: string | null
          employer_id?: string | null
          id?: string
          idempotency_key: string
          payment_method_id?: string | null
          shift_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          amount_cents?: number
          created_at?: string | null
          employee_id?: string | null
          employer_id?: string | null
          id?: string
          idempotency_key?: string
          payment_method_id?: string | null
          shift_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "advance_requests_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advance_requests_employer_id_fkey"
            columns: ["employer_id"]
            isOneToOne: false
            referencedRelation: "employers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advance_requests_payment_method_id_fkey"
            columns: ["payment_method_id"]
            isOneToOne: false
            referencedRelation: "payment_methods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advance_requests_shift_id_fkey"
            columns: ["shift_id"]
            isOneToOne: false
            referencedRelation: "shifts"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_earnings: {
        Row: {
          created_at: string | null
          drawable_amount_cents: number
          employee_id: string
          gross_earnings_cents: number
          hours_worked: number
          id: string
          net_earnings_cents: number
          payroll_period_id: string
          total_drawn_cents: number
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          drawable_amount_cents?: number
          employee_id: string
          gross_earnings_cents?: number
          hours_worked?: number
          id?: string
          net_earnings_cents?: number
          payroll_period_id: string
          total_drawn_cents?: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          drawable_amount_cents?: number
          employee_id?: string
          gross_earnings_cents?: number
          hours_worked?: number
          id?: string
          net_earnings_cents?: number
          payroll_period_id?: string
          total_drawn_cents?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_earnings_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_earnings_payroll_period_id_fkey"
            columns: ["payroll_period_id"]
            isOneToOne: false
            referencedRelation: "payroll_periods"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_kyc: {
        Row: {
          address_city: string
          address_line1: string
          address_line2: string | null
          address_postal_code: string
          address_state: string
          archived_at: string | null
          created_at: string | null
          date_of_birth: string
          employee_id: string
          id: string
          kyc_status: string | null
          tax_id_token: string
          updated_at: string | null
          verified_at: string | null
        }
        Insert: {
          address_city: string
          address_line1: string
          address_line2?: string | null
          address_postal_code: string
          address_state: string
          archived_at?: string | null
          created_at?: string | null
          date_of_birth: string
          employee_id: string
          id?: string
          kyc_status?: string | null
          tax_id_token: string
          updated_at?: string | null
          verified_at?: string | null
        }
        Update: {
          address_city?: string
          address_line1?: string
          address_line2?: string | null
          address_postal_code?: string
          address_state?: string
          archived_at?: string | null
          created_at?: string | null
          date_of_birth?: string
          employee_id?: string
          id?: string
          kyc_status?: string | null
          tax_id_token?: string
          updated_at?: string | null
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_kyc_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: true
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employees: {
        Row: {
          archived_at: string | null
          created_at: string | null
          employer_id: string | null
          hourly_rate_cents: number
          id: string
          profile_id: string | null
          updated_at: string | null
        }
        Insert: {
          archived_at?: string | null
          created_at?: string | null
          employer_id?: string | null
          hourly_rate_cents: number
          id?: string
          profile_id?: string | null
          updated_at?: string | null
        }
        Update: {
          archived_at?: string | null
          created_at?: string | null
          employer_id?: string | null
          hourly_rate_cents?: number
          id?: string
          profile_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employees_employer_id_fkey"
            columns: ["employer_id"]
            isOneToOne: false
            referencedRelation: "employers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employees_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      employer_kyc: {
        Row: {
          archived_at: string | null
          business_address_city: string
          business_address_line1: string
          business_address_postal_code: string
          business_address_state: string
          business_legal_name: string
          created_at: string | null
          ein_token: string
          employer_id: string
          id: string
          kyc_status: string | null
          updated_at: string | null
          verified_at: string | null
        }
        Insert: {
          archived_at?: string | null
          business_address_city: string
          business_address_line1: string
          business_address_postal_code: string
          business_address_state: string
          business_legal_name: string
          created_at?: string | null
          ein_token: string
          employer_id: string
          id?: string
          kyc_status?: string | null
          updated_at?: string | null
          verified_at?: string | null
        }
        Update: {
          archived_at?: string | null
          business_address_city?: string
          business_address_line1?: string
          business_address_postal_code?: string
          business_address_state?: string
          business_legal_name?: string
          created_at?: string | null
          ein_token?: string
          employer_id?: string
          id?: string
          kyc_status?: string | null
          updated_at?: string | null
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employer_kyc_employer_id_fkey"
            columns: ["employer_id"]
            isOneToOne: true
            referencedRelation: "employers"
            referencedColumns: ["id"]
          },
        ]
      }
      employers: {
        Row: {
          archived_at: string | null
          company_name: string
          created_at: string | null
          id: string
          industry: string | null
          profile_id: string | null
          updated_at: string | null
        }
        Insert: {
          archived_at?: string | null
          company_name: string
          created_at?: string | null
          id?: string
          industry?: string | null
          profile_id?: string | null
          updated_at?: string | null
        }
        Update: {
          archived_at?: string | null
          company_name?: string
          created_at?: string | null
          id?: string
          industry?: string | null
          profile_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employers_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_entries: {
        Row: {
          advance_request_id: string | null
          created_at: string | null
          created_by: string | null
          description: string
          id: string
          type: string
        }
        Insert: {
          advance_request_id?: string | null
          created_at?: string | null
          created_by?: string | null
          description: string
          id?: string
          type?: string
        }
        Update: {
          advance_request_id?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string
          id?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "journal_entries_advance_request_id_fkey"
            columns: ["advance_request_id"]
            isOneToOne: false
            referencedRelation: "advance_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entries_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ledger_lines: {
        Row: {
          account_id: string
          amount_cents: number
          created_at: string | null
          description: string | null
          id: string
          journal_entry_id: string
        }
        Insert: {
          account_id: string
          amount_cents: number
          created_at?: string | null
          description?: string | null
          id?: string
          journal_entry_id: string
        }
        Update: {
          account_id?: string
          amount_cents?: number
          created_at?: string | null
          description?: string | null
          id?: string
          journal_entry_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ledger_lines_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ledger_lines_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_methods: {
        Row: {
          archived_at: string | null
          created_at: string | null
          employee_id: string
          id: string
          institution_name: string | null
          is_default: boolean | null
          mask: string | null
          method_type: string
          processor_token: string
          provider: string
          status: string | null
          updated_at: string | null
        }
        Insert: {
          archived_at?: string | null
          created_at?: string | null
          employee_id: string
          id?: string
          institution_name?: string | null
          is_default?: boolean | null
          mask?: string | null
          method_type: string
          processor_token: string
          provider: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          archived_at?: string | null
          created_at?: string | null
          employee_id?: string
          id?: string
          institution_name?: string | null
          is_default?: boolean | null
          mask?: string | null
          method_type?: string
          processor_token?: string
          provider?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_methods_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      payroll_periods: {
        Row: {
          archived_at: string | null
          created_at: string | null
          employer_id: string
          id: string
          payday: string
          period_end: string
          period_start: string
          status: string | null
          updated_at: string | null
        }
        Insert: {
          archived_at?: string | null
          created_at?: string | null
          employer_id: string
          id?: string
          payday: string
          period_end: string
          period_start: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          archived_at?: string | null
          created_at?: string | null
          employer_id?: string
          id?: string
          payday?: string
          period_end?: string
          period_start?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payroll_periods_employer_id_fkey"
            columns: ["employer_id"]
            isOneToOne: false
            referencedRelation: "employers"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          archived_at: string | null
          created_at: string | null
          first_name: string | null
          full_name: string | null
          id: string
          last_name: string | null
          payroll_employee_id: string | null
          phone: string | null
          role: string
          updated_at: string | null
        }
        Insert: {
          archived_at?: string | null
          created_at?: string | null
          first_name?: string | null
          full_name?: string | null
          id: string
          last_name?: string | null
          payroll_employee_id?: string | null
          phone?: string | null
          role: string
          updated_at?: string | null
        }
        Update: {
          archived_at?: string | null
          created_at?: string | null
          first_name?: string | null
          full_name?: string | null
          id?: string
          last_name?: string | null
          payroll_employee_id?: string | null
          phone?: string | null
          role?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      shifts: {
        Row: {
          address: string | null
          archived_at: string | null
          claimed_by: string | null
          clock_in: string
          clock_out: string
          created_at: string | null
          employer_id: string | null
          id: string
          is_premium: boolean | null
          location_name: string | null
          status: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          archived_at?: string | null
          claimed_by?: string | null
          clock_in: string
          clock_out: string
          created_at?: string | null
          employer_id?: string | null
          id?: string
          is_premium?: boolean | null
          location_name?: string | null
          status?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          archived_at?: string | null
          claimed_by?: string | null
          clock_in?: string
          clock_out?: string
          created_at?: string | null
          employer_id?: string | null
          id?: string
          is_premium?: boolean | null
          location_name?: string | null
          status?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shifts_claimed_by_fkey"
            columns: ["claimed_by"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shifts_employer_id_fkey"
            columns: ["employer_id"]
            isOneToOne: false
            referencedRelation: "employers"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      book_shift: { Args: { p_shift_id: string }; Returns: string }
      close_account: { Args: { p_reason?: string }; Returns: Json }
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
  public: {
    Enums: {},
  },
} as const
