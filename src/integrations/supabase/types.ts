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
      academic_years: {
        Row: {
          created_at: string
          end_date: string | null
          id: string
          is_current: boolean
          name: string
          start_date: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_date?: string | null
          id?: string
          is_current?: boolean
          name: string
          start_date?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          end_date?: string | null
          id?: string
          is_current?: boolean
          name?: string
          start_date?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      activity_logs: {
        Row: {
          action: string
          created_at: string
          description: string | null
          entity: string | null
          entity_id: string | null
          id: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          description?: string | null
          entity?: string | null
          entity_id?: string | null
          id?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          description?: string | null
          entity?: string | null
          entity_id?: string | null
          id?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      admission_applications: {
        Row: {
          address: string | null
          admin_notes: string | null
          class_applied: string | null
          created_at: string
          date_of_birth: string | null
          document_url: string | null
          gender: string | null
          guardian_name: string | null
          id: string
          mobile: string
          photo_url: string | null
          previous_institution: string | null
          status: string
          student_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          admin_notes?: string | null
          class_applied?: string | null
          created_at?: string
          date_of_birth?: string | null
          document_url?: string | null
          gender?: string | null
          guardian_name?: string | null
          id?: string
          mobile: string
          photo_url?: string | null
          previous_institution?: string | null
          status?: string
          student_name: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          admin_notes?: string | null
          class_applied?: string | null
          created_at?: string
          date_of_birth?: string | null
          document_url?: string | null
          gender?: string | null
          guardian_name?: string | null
          id?: string
          mobile?: string
          photo_url?: string | null
          previous_institution?: string | null
          status?: string
          student_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      attendance: {
        Row: {
          class_id: string | null
          created_at: string
          date: string
          id: string
          recorded_by: string | null
          remark: string | null
          section_id: string | null
          status: string
          student_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          class_id?: string | null
          created_at?: string
          date?: string
          id?: string
          recorded_by?: string | null
          remark?: string | null
          section_id?: string | null
          status?: string
          student_id: string
          updated_at?: string
        }
        Update: {
          class_id?: string | null
          created_at?: string
          date?: string
          id?: string
          recorded_by?: string | null
          remark?: string | null
          section_id?: string | null
          status?: string
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "sections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      classes: {
        Row: {
          created_at: string
          id: string
          level: number | null
          name: string
          name_bn: string | null
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          level?: number | null
          name: string
          name_bn?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          level?: number | null
          name?: string
          name_bn?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      complaints: {
        Row: {
          admin_reply: string | null
          category: string
          created_at: string
          created_by: string | null
          id: string
          message: string
          replied_at: string | null
          replied_by: string | null
          status: string
          student_id: string | null
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_reply?: string | null
          category?: string
          created_at?: string
          created_by?: string | null
          id?: string
          message: string
          replied_at?: string | null
          replied_by?: string | null
          status?: string
          student_id?: string | null
          subject: string
          updated_at?: string
        }
        Update: {
          admin_reply?: string | null
          category?: string
          created_at?: string
          created_by?: string | null
          id?: string
          message?: string
          replied_at?: string | null
          replied_by?: string | null
          status?: string
          student_id?: string | null
          subject?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "complaints_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      departments: {
        Row: {
          created_at: string
          head_teacher_id: string | null
          id: string
          name: string
          name_bn: string | null
          note: string | null
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          head_teacher_id?: string | null
          id?: string
          name: string
          name_bn?: string | null
          note?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          head_teacher_id?: string | null
          id?: string
          name?: string
          name_bn?: string | null
          note?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "departments_head_teacher_id_fkey"
            columns: ["head_teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_attendance: {
        Row: {
          created_at: string
          date: string
          employee_id: string
          employee_type: string
          id: string
          recorded_by: string | null
          remark: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date: string
          employee_id: string
          employee_type: string
          id?: string
          recorded_by?: string | null
          remark?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          date?: string
          employee_id?: string
          employee_type?: string
          id?: string
          recorded_by?: string | null
          remark?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      employee_attendance_audit: {
        Row: {
          action: string
          attendance_id: string | null
          changed_at: string
          changed_by: string | null
          date: string
          employee_id: string
          employee_type: string
          id: string
          new_status: string | null
          old_status: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          attendance_id?: string | null
          changed_at?: string
          changed_by?: string | null
          date: string
          employee_id: string
          employee_type: string
          id?: string
          new_status?: string | null
          old_status?: string | null
        }
        Update: {
          action?: string
          attendance_id?: string | null
          changed_at?: string
          changed_by?: string | null
          date?: string
          employee_id?: string
          employee_type?: string
          id?: string
          new_status?: string | null
          old_status?: string | null
        }
        Relationships: []
      }
      exam_results: {
        Row: {
          created_at: string
          exam_id: string
          full_marks: number
          id: string
          is_absent: boolean
          marks_obtained: number
          recorded_by: string | null
          remarks: string | null
          student_id: string
          subject_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          exam_id: string
          full_marks?: number
          id?: string
          is_absent?: boolean
          marks_obtained?: number
          recorded_by?: string | null
          remarks?: string | null
          student_id: string
          subject_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          exam_id?: string
          full_marks?: number
          id?: string
          is_absent?: boolean
          marks_obtained?: number
          recorded_by?: string | null
          remarks?: string | null
          student_id?: string
          subject_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exam_results_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exam_results_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exam_results_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      exams: {
        Row: {
          academic_year: string | null
          class_id: string | null
          created_at: string
          created_by: string | null
          end_date: string | null
          exam_type: string
          id: string
          is_published: boolean
          name: string
          name_bn: string | null
          start_date: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year?: string | null
          class_id?: string | null
          created_at?: string
          created_by?: string | null
          end_date?: string | null
          exam_type?: string
          id?: string
          is_published?: boolean
          name: string
          name_bn?: string | null
          start_date?: string | null
          updated_at?: string
        }
        Update: {
          academic_year?: string | null
          class_id?: string | null
          created_at?: string
          created_by?: string | null
          end_date?: string | null
          exam_type?: string
          id?: string
          is_published?: boolean
          name?: string
          name_bn?: string | null
          start_date?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exams_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      fee_payments: {
        Row: {
          amount: number
          created_at: string
          discount: number
          fee_type_id: string | null
          id: string
          method: string
          month: string | null
          note: string | null
          paid_amount: number
          payment_date: string
          receipt_no: string | null
          received_by: string | null
          status: string
          student_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          discount?: number
          fee_type_id?: string | null
          id?: string
          method?: string
          month?: string | null
          note?: string | null
          paid_amount?: number
          payment_date?: string
          receipt_no?: string | null
          received_by?: string | null
          status?: string
          student_id: string
          title: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          discount?: number
          fee_type_id?: string | null
          id?: string
          method?: string
          month?: string | null
          note?: string | null
          paid_amount?: number
          payment_date?: string
          receipt_no?: string | null
          received_by?: string | null
          status?: string
          student_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fee_payments_fee_type_id_fkey"
            columns: ["fee_type_id"]
            isOneToOne: false
            referencedRelation: "fee_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fee_payments_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      fee_types: {
        Row: {
          amount: number
          class_id: string | null
          created_at: string
          frequency: string
          id: string
          is_active: boolean
          name: string
          name_bn: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          class_id?: string | null
          created_at?: string
          frequency?: string
          id?: string
          is_active?: boolean
          name: string
          name_bn?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          class_id?: string | null
          created_at?: string
          frequency?: string
          id?: string
          is_active?: boolean
          name?: string
          name_bn?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fee_types_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      grade_scale: {
        Row: {
          created_at: string
          grade_point: number
          id: string
          letter: string
          max_percent: number
          min_percent: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          grade_point?: number
          id?: string
          letter: string
          max_percent?: number
          min_percent?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          grade_point?: number
          id?: string
          letter?: string
          max_percent?: number
          min_percent?: number
          updated_at?: string
        }
        Relationships: []
      }
      groups: {
        Row: {
          created_at: string
          id: string
          name: string
          name_bn: string | null
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          name_bn?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          name_bn?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      institution_settings: {
        Row: {
          academic_year: string | null
          address: string | null
          address_bn: string | null
          created_at: string
          default_language: string
          eiin: string | null
          email: string | null
          hotline: string | null
          id: string
          institution_type: string
          landing_content: NonNullable<Json>
          logo_url: string | null
          map_embed_url: string | null
          name: string
          name_bn: string | null
          phone: string | null
          slogan: string | null
          slogan_bn: string | null
          sms_otp_enabled: boolean
          sms_sender_id: string
          updated_at: string
          website: string | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          academic_year?: string | null
          address?: string | null
          address_bn?: string | null
          created_at?: string
          default_language?: string
          eiin?: string | null
          email?: string | null
          hotline?: string | null
          id?: string
          institution_type?: string
          landing_content?: NonNullable<Json>
          logo_url?: string | null
          map_embed_url?: string | null
          name?: string
          name_bn?: string | null
          phone?: string | null
          slogan?: string | null
          slogan_bn?: string | null
          sms_otp_enabled?: boolean
          sms_sender_id?: string
          updated_at?: string
          website?: string | null
          whatsapp?: string | null
        }
        Update: {
          academic_year?: string | null
          address?: string | null
          address_bn?: string | null
          created_at?: string
          default_language?: string
          eiin?: string | null
          email?: string | null
          hotline?: string | null
          id?: string
          institution_type?: string
          landing_content?: NonNullable<Json>
          logo_url?: string | null
          map_embed_url?: string | null
          name?: string
          name_bn?: string | null
          phone?: string | null
          slogan?: string | null
          slogan_bn?: string | null
          sms_otp_enabled?: boolean
          sms_sender_id?: string
          updated_at?: string
          website?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      notices: {
        Row: {
          category: string | null
          content: string | null
          content_bn: string | null
          created_at: string
          created_by: string | null
          id: string
          is_pinned: boolean
          is_published: boolean
          publish_date: string
          title: string
          title_bn: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          content?: string | null
          content_bn?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_pinned?: boolean
          is_published?: boolean
          publish_date?: string
          title: string
          title_bn?: string | null
          updated_at?: string
        }
        Update: {
          category?: string | null
          content?: string | null
          content_bn?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_pinned?: boolean
          is_published?: boolean
          publish_date?: string
          title?: string
          title_bn?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      notification_logs: {
        Row: {
          channel: string
          created_at: string
          created_by: string | null
          id: string
          message: string
          recipient_name: string | null
          recipient_phone: string | null
          status: string
          student_id: string | null
          template_key: string | null
        }
        ComputedFields: never
        Insert: {
          channel?: string
          created_at?: string
          created_by?: string | null
          id?: string
          message: string
          recipient_name?: string | null
          recipient_phone?: string | null
          status?: string
          student_id?: string | null
          template_key?: string | null
        }
        Update: {
          channel?: string
          created_at?: string
          created_by?: string | null
          id?: string
          message?: string
          recipient_name?: string | null
          recipient_phone?: string | null
          status?: string
          student_id?: string | null
          template_key?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notification_logs_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          created_at: string
          id: string
          sms_enabled: boolean
          student_id: string
          trigger_key: string
          updated_at: string
          whatsapp_enabled: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          sms_enabled?: boolean
          student_id: string
          trigger_key: string
          updated_at?: string
          whatsapp_enabled?: boolean
        }
        Update: {
          created_at?: string
          id?: string
          sms_enabled?: boolean
          student_id?: string
          trigger_key?: string
          updated_at?: string
          whatsapp_enabled?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "notification_preferences_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_templates: {
        Row: {
          body_bn: string
          body_en: string
          created_at: string
          enabled: boolean
          id: string
          key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body_bn: string
          body_en: string
          created_at?: string
          enabled?: boolean
          id?: string
          key: string
          updated_at?: string
        }
        Update: {
          body_bn?: string
          body_en?: string
          created_at?: string
          enabled?: boolean
          id?: string
          key?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      routine_slots: {
        Row: {
          class_id: string | null
          created_at: string
          day_of_week: number
          end_time: string | null
          id: string
          period_no: number
          room: string | null
          section_id: string | null
          start_time: string | null
          subject_id: string | null
          teacher_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          class_id?: string | null
          created_at?: string
          day_of_week: number
          end_time?: string | null
          id?: string
          period_no?: number
          room?: string | null
          section_id?: string | null
          start_time?: string | null
          subject_id?: string | null
          teacher_id?: string | null
          updated_at?: string
        }
        Update: {
          class_id?: string | null
          created_at?: string
          day_of_week?: number
          end_time?: string | null
          id?: string
          period_no?: number
          room?: string | null
          section_id?: string | null
          start_time?: string | null
          subject_id?: string | null
          teacher_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "routine_slots_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "routine_slots_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "sections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "routine_slots_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "routine_slots_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
        ]
      }
      salary_payments: {
        Row: {
          amount: number
          created_at: string
          employee_id: string | null
          employee_name: string
          employee_type: string
          id: string
          method: string
          month: string | null
          note: string | null
          paid_by: string | null
          payment_date: string
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          employee_id?: string | null
          employee_name: string
          employee_type?: string
          id?: string
          method?: string
          month?: string | null
          note?: string | null
          paid_by?: string | null
          payment_date?: string
          title?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          employee_id?: string | null
          employee_name?: string
          employee_type?: string
          id?: string
          method?: string
          month?: string | null
          note?: string | null
          paid_by?: string | null
          payment_date?: string
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      sections: {
        Row: {
          capacity: number | null
          class_id: string
          created_at: string
          id: string
          name: string
          room: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          capacity?: number | null
          class_id: string
          created_at?: string
          id?: string
          name: string
          room?: string | null
          updated_at?: string
        }
        Update: {
          capacity?: number | null
          class_id?: string
          created_at?: string
          id?: string
          name?: string
          room?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sections_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      shifts: {
        Row: {
          created_at: string
          end_time: string | null
          id: string
          name: string
          name_bn: string | null
          sort_order: number
          start_time: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_time?: string | null
          id?: string
          name: string
          name_bn?: string | null
          sort_order?: number
          start_time?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          end_time?: string | null
          id?: string
          name?: string
          name_bn?: string | null
          sort_order?: number
          start_time?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      sms_otp_challenges: {
        Row: {
          attempts: number
          code_hash: string
          expires_at: string
          sent_at: string
          session_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code_hash: string
          expires_at: string
          sent_at?: string
          session_id: string
          user_id: string
        }
        Update: {
          attempts?: number
          code_hash?: string
          expires_at?: string
          sent_at?: string
          session_id?: string
          user_id?: string
        }
        Relationships: []
      }
      sms_otp_verified_sessions: {
        Row: {
          expires_at: string
          session_id: string
          user_id: string
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          expires_at: string
          session_id: string
          user_id: string
          verified_at?: string
        }
        Update: {
          expires_at?: string
          session_id?: string
          user_id?: string
          verified_at?: string
        }
        Relationships: []
      }
      staff: {
        Row: {
          address: string | null
          created_at: string
          department: string | null
          designation: string | null
          email: string | null
          employee_code: string | null
          full_name: string
          full_name_bn: string | null
          gender: string | null
          id: string
          join_date: string
          phone: string | null
          photo_url: string | null
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          department?: string | null
          designation?: string | null
          email?: string | null
          employee_code?: string | null
          full_name: string
          full_name_bn?: string | null
          gender?: string | null
          id?: string
          join_date?: string
          phone?: string | null
          photo_url?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          department?: string | null
          designation?: string | null
          email?: string | null
          employee_code?: string | null
          full_name?: string
          full_name_bn?: string | null
          gender?: string | null
          id?: string
          join_date?: string
          phone?: string | null
          photo_url?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      student_documents: {
        Row: {
          created_at: string
          doc_type: string
          file_name: string
          file_path: string
          id: string
          student_id: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          doc_type?: string
          file_name: string
          file_path: string
          id?: string
          student_id: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          doc_type?: string
          file_name?: string
          file_path?: string
          id?: string
          student_id?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_documents_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      students: {
        Row: {
          address: string | null
          admission_date: string
          blood_group: string | null
          class_id: string | null
          created_at: string
          date_of_birth: string | null
          email: string | null
          full_name: string
          full_name_bn: string | null
          gender: string | null
          group_id: string | null
          guardian_name: string | null
          guardian_phone: string | null
          guardian_relation: string | null
          id: string
          phone: string | null
          photo_url: string | null
          religion: string | null
          roll: string | null
          section_id: string | null
          shift_id: string | null
          status: string
          student_code: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          admission_date?: string
          blood_group?: string | null
          class_id?: string | null
          created_at?: string
          date_of_birth?: string | null
          email?: string | null
          full_name: string
          full_name_bn?: string | null
          gender?: string | null
          group_id?: string | null
          guardian_name?: string | null
          guardian_phone?: string | null
          guardian_relation?: string | null
          id?: string
          phone?: string | null
          photo_url?: string | null
          religion?: string | null
          roll?: string | null
          section_id?: string | null
          shift_id?: string | null
          status?: string
          student_code?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          address?: string | null
          admission_date?: string
          blood_group?: string | null
          class_id?: string | null
          created_at?: string
          date_of_birth?: string | null
          email?: string | null
          full_name?: string
          full_name_bn?: string | null
          gender?: string | null
          group_id?: string | null
          guardian_name?: string | null
          guardian_phone?: string | null
          guardian_relation?: string | null
          id?: string
          phone?: string | null
          photo_url?: string | null
          religion?: string | null
          roll?: string | null
          section_id?: string | null
          shift_id?: string | null
          status?: string
          student_code?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "students_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "students_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "students_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "sections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "students_shift_id_fkey"
            columns: ["shift_id"]
            isOneToOne: false
            referencedRelation: "shifts"
            referencedColumns: ["id"]
          },
        ]
      }
      subjects: {
        Row: {
          class_id: string | null
          code: string | null
          created_at: string
          full_marks: number
          id: string
          is_optional: boolean
          name: string
          name_bn: string | null
          pass_marks: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          class_id?: string | null
          code?: string | null
          created_at?: string
          full_marks?: number
          id?: string
          is_optional?: boolean
          name: string
          name_bn?: string | null
          pass_marks?: number
          updated_at?: string
        }
        Update: {
          class_id?: string | null
          code?: string | null
          created_at?: string
          full_marks?: number
          id?: string
          is_optional?: boolean
          name?: string
          name_bn?: string | null
          pass_marks?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subjects_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      syllabus: {
        Row: {
          class_id: string | null
          created_at: string
          description: string | null
          file_url: string | null
          id: string
          subject_id: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          class_id?: string | null
          created_at?: string
          description?: string | null
          file_url?: string | null
          id?: string
          subject_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          class_id?: string | null
          created_at?: string
          description?: string | null
          file_url?: string | null
          id?: string
          subject_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "syllabus_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "syllabus_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      teacher_assignments: {
        Row: {
          class_id: string | null
          created_at: string
          id: string
          section_id: string | null
          subject_id: string | null
          teacher_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          class_id?: string | null
          created_at?: string
          id?: string
          section_id?: string | null
          subject_id?: string | null
          teacher_id: string
          updated_at?: string
        }
        Update: {
          class_id?: string | null
          created_at?: string
          id?: string
          section_id?: string | null
          subject_id?: string | null
          teacher_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "teacher_assignments_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teacher_assignments_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "sections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teacher_assignments_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teacher_assignments_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
        ]
      }
      teachers: {
        Row: {
          address: string | null
          blood_group: string | null
          created_at: string
          department: string | null
          designation: string | null
          email: string | null
          employee_code: string | null
          full_name: string
          full_name_bn: string | null
          gender: string | null
          id: string
          join_date: string
          phone: string | null
          photo_url: string | null
          qualification: string | null
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          blood_group?: string | null
          created_at?: string
          department?: string | null
          designation?: string | null
          email?: string | null
          employee_code?: string | null
          full_name: string
          full_name_bn?: string | null
          gender?: string | null
          id?: string
          join_date?: string
          phone?: string | null
          photo_url?: string | null
          qualification?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          address?: string | null
          blood_group?: string | null
          created_at?: string
          department?: string | null
          designation?: string | null
          email?: string | null
          employee_code?: string | null
          full_name?: string
          full_name_bn?: string | null
          gender?: string | null
          id?: string
          join_date?: string
          phone?: string | null
          photo_url?: string | null
          qualification?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          category: string | null
          created_at: string
          created_by: string | null
          date: string
          id: string
          method: string
          note: string | null
          reference: string | null
          title: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          category?: string | null
          created_at?: string
          created_by?: string | null
          date?: string
          id?: string
          method?: string
          note?: string | null
          reference?: string | null
          title: string
          type?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          category?: string | null
          created_at?: string
          created_by?: string | null
          date?: string
          id?: string
          method?: string
          note?: string | null
          reference?: string | null
          title?: string
          type?: string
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_manage_finance: { Args: { _user_id: string }; Returns: boolean }
      can_manage_people: { Args: { _user_id: string }; Returns: boolean }
      can_record_attendance: { Args: { _user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_my_student: { Args: { _student_id: string }; Returns: boolean }
      is_sms_otp_verified: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      setup_complete: { Args: Record<PropertyKey, never>; Returns: boolean }
    }
    Enums: {
      app_role:
        | "super_admin"
        | "principal"
        | "teacher"
        | "accountant"
        | "office_staff"
        | "student"
        | "guardian"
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
      app_role: [
        "super_admin",
        "principal",
        "teacher",
        "accountant",
        "office_staff",
        "student",
        "guardian",
      ],
    },
  },
} as const
