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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      applicantrelation: {
        Row: {
          application_id: string
          contact: string | null
          created_at: string
          email: string | null
          id: number
          income: string | null
          name: string | null
          occupation: string | null
          relation: string
        }
        Insert: {
          application_id: string
          contact?: string | null
          created_at?: string
          email?: string | null
          id?: number
          income?: string | null
          name?: string | null
          occupation?: string | null
          relation: string
        }
        Update: {
          application_id?: string
          contact?: string | null
          created_at?: string
          email?: string | null
          id?: number
          income?: string | null
          name?: string | null
          occupation?: string | null
          relation?: string
        }
        Relationships: [
          {
            foreignKeyName: "applicantrelation_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "application"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applicantrelation_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "vw_application"
            referencedColumns: ["id"]
          },
        ]
      }
      eduhistory: {
        Row: {
          application_id: string | null
          board: string | null
          college: string | null
          course: string | null
          created_at: string
          eligibilitynumber: string | null
          examprn: string | null
          id: number
          jaihind: boolean
          marksheeturl: string | null
          mucc: boolean
          obtainedmarks: string | null
          passingyear: string | null
          percentage: string | null
          result: string | null
          rollnumber: string | null
          seat: string | null
          totalmarks: string | null
          university: string | null
        }
        Insert: {
          application_id?: string | null
          board?: string | null
          college?: string | null
          course?: string | null
          created_at?: string
          eligibilitynumber?: string | null
          examprn?: string | null
          id?: number
          jaihind?: boolean
          marksheeturl?: string | null
          mucc?: boolean
          obtainedmarks?: string | null
          passingyear?: string | null
          percentage?: string | null
          result?: string | null
          rollnumber?: string | null
          seat?: string | null
          totalmarks?: string | null
          university?: string | null
        }
        Update: {
          application_id?: string | null
          board?: string | null
          college?: string | null
          course?: string | null
          created_at?: string
          eligibilitynumber?: string | null
          examprn?: string | null
          id?: number
          jaihind?: boolean
          marksheeturl?: string | null
          mucc?: boolean
          obtainedmarks?: string | null
          passingyear?: string | null
          percentage?: string | null
          result?: string | null
          rollnumber?: string | null
          seat?: string | null
          totalmarks?: string | null
          university?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "eduhistory_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "application"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eduhistory_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "vw_application"
            referencedColumns: ["id"]
          },
        ]
      }
      application: {
        Row: {
          aadhar: string | null
          apar: string | null
          application_number: string | null
          blood: string | null
          caste: string | null
          category: string | null
          casteurl: string | null
          created_at: string
          created_by: string
          decdate: string | null
          declaration: boolean | null
          decplace: string | null
          dectime: string | null
          discerturl: string | null
          diffabled: string | null
          distype: string | null
          dob: string | null
          email: string | null
          full_name: string | null
          gender: string | null
          hobby: string | null
          id: string
          mobile: string | null
          nss: string | null
          paystatus: boolean | null
          paytranid: string | null
          passportphotourl: string | null
          signatureurl: string | null
          permaddress: string | null
          presentaddress: string | null
          registration_id: number
          religion: string | null
          sameaddress: boolean | null
          status_id: number
        }
        Insert: {
          aadhar?: string | null
          apar?: string | null
          application_number?: string | null
          blood?: string | null
          caste?: string | null
          category?: string | null
          casteurl?: string | null
          created_at?: string
          created_by: string
          decdate?: string | null
          declaration?: boolean | null
          decplace?: string | null
          dectime?: string | null
          discerturl?: string | null
          diffabled?: string | null
          distype?: string | null
          dob?: string | null
          email?: string | null
          full_name?: string | null
          gender?: string | null
          hobby?: string | null
          id?: string
          mobile?: string | null
          nss?: string | null
          paystatus?: boolean | null
          paytranid?: string | null
          passportphotourl?: string | null
          signatureurl?: string | null
          permaddress?: string | null
          presentaddress?: string | null
          registration_id: number
          religion?: string | null
          sameaddress?: boolean | null
          status_id: number
        }
        Update: {
          aadhar?: string | null
          apar?: string | null
          application_number?: string | null
          blood?: string | null
          caste?: string | null
          category?: string | null
          casteurl?: string | null
          created_at?: string
          created_by?: string
          decdate?: string | null
          declaration?: boolean | null
          decplace?: string | null
          dectime?: string | null
          discerturl?: string | null
          diffabled?: string | null
          distype?: string | null
          dob?: string | null
          email?: string | null
          full_name?: string | null
          gender?: string | null
          hobby?: string | null
          id?: string
          mobile?: string | null
          nss?: string | null
          paystatus?: boolean | null
          paytranid?: string | null
          passportphotourl?: string | null
          signatureurl?: string | null
          permaddress?: string | null
          presentaddress?: string | null
          registration_id?: number
          religion?: string | null
          sameaddress?: boolean | null
          status_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "application_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "user"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "application_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "registration"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "application_status_id_fkey"
            columns: ["status_id"]
            isOneToOne: false
            referencedRelation: "type_value"
            referencedColumns: ["id"]
          },
        ]
      }
      course: {
        Row: {
          created_at: string
          id: number
          name: string
        }
        Insert: {
          created_at?: string
          id?: number
          name: string
        }
        Update: {
          created_at?: string
          id?: number
          name?: string
        }
        Relationships: []
      }
      master_types: {
        Row: {
          created_at: string
          id: number
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: number
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: number
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      types: {
        Row: {
          created_at: string
          id: number
          master_type_id: number
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: number
          master_type_id: number
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: number
          master_type_id?: number
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "types_master_type_id_fkey"
            columns: ["master_type_id"]
            isOneToOne: false
            referencedRelation: "master_types"
            referencedColumns: ["id"]
          },
        ]
      }
      type_category: {
        Row: {
          category_name: string
          id: number
        }
        Insert: {
          category_name: string
          id?: number
        }
        Update: {
          category_name?: string
          id?: number
        }
        Relationships: []
      }
      type_value: {
        Row: {
          category_id: number | null
          id: number
          name: string
        }
        Insert: {
          category_id?: number | null
          id?: number
          name: string
        }
        Update: {
          category_id?: number | null
          id?: number
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "type_value_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "type_category"
            referencedColumns: ["id"]
          },
        ]
      }
      registration: {
        Row: {
          active: boolean
          course_id: number
          created_at: string
          created_by: string
          end_date: string
          id: number
          start_date: string
          year: number
        }
        Insert: {
          active?: boolean
          course_id: number
          created_at?: string
          created_by: string
          end_date: string
          id?: number
          start_date: string
          year: number
        }
        Update: {
          active?: boolean
          course_id?: number
          created_at?: string
          created_by?: string
          end_date?: string
          id?: number
          start_date?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "registration_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registration_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "user"
            referencedColumns: ["id"]
          },
        ]
      }
      user: {
        Row: {
          created_at: string
          email: string
          id: string
          mobile_number: string
          password_hash: string | null
          role_id: number
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          mobile_number: string
          password_hash?: string | null
          role_id: number
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          mobile_number?: string
          password_hash?: string | null
          role_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "users_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "type_value"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          created_at: string
          id: string
          phoneno: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          phoneno: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          phoneno?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      vw_application: {
        Row: {
          application_id: string | null
          created_at: string | null
          created_by: string | null
          id: string | null
          name: string | null
          registration_id: number | null
          registration_name: string | null
          registration_year: number | null
          status_id: number | null
          status_name: string | null
          year: number | null
        }
        Relationships: [
          {
            foreignKeyName: "application_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "user"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "application_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "registration"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "application_status_id_fkey"
            columns: ["status_id"]
            isOneToOne: false
            referencedRelation: "type_value"
            referencedColumns: ["id"]
          },
        ]
      }
      vw_categoryvalue: {
        Row: {
          category_id: number | null
          category_name: string | null
          value_id: number | null
          value_name: string | null
        }
        Relationships: []
      }
      vw_registration: {
        Row: {
          active: boolean | null
          created_by: string | null
          end_date: string | null
          full_name: string | null
          name: string | null
          registration_id: number | null
          start_date: string | null
          year: number | null
        }
        Relationships: [
          {
            foreignKeyName: "registration_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "user"
            referencedColumns: ["id"]
          },
        ]
      }
      vw_user: {
        Row: {
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string | null
          mobile_number: string | null
          password_hash: string | null
          role_id: number | null
          role_name: string | null
        }
        Relationships: [
          {
            foreignKeyName: "users_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "type_value"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
