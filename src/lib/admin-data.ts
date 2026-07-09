import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type ClassRow = Tables<"classes">;
export type SectionRow = Tables<"sections">;
export type SubjectRow = Tables<"subjects">;
export type StudentRow = Tables<"students">;
export type TeacherRow = Tables<"teachers">;
export type StaffRow = Tables<"staff">;
export type AttendanceRow = Tables<"attendance">;
export type FeeTypeRow = Tables<"fee_types">;
export type FeePaymentRow = Tables<"fee_payments">;
export type SalaryPaymentRow = Tables<"salary_payments">;
export type TransactionRow = Tables<"transactions">;

export const adminKeys = {
  classes: ["admin", "classes"] as const,
  sections: ["admin", "sections"] as const,
  subjects: ["admin", "subjects"] as const,
  students: ["admin", "students"] as const,
  teachers: ["admin", "teachers"] as const,
  staff: ["admin", "staff"] as const,
  attendance: ["admin", "attendance"] as const,
  feeTypes: ["admin", "fee_types"] as const,
  feePayments: ["admin", "fee_payments"] as const,
  salary: ["admin", "salary_payments"] as const,
  transactions: ["admin", "transactions"] as const,
};

export function useClasses() {
  return useQuery({
    queryKey: adminKeys.classes,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("classes")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });
      if (error) throw error;
      return data as ClassRow[];
    },
  });
}

export function useSections() {
  return useQuery({
    queryKey: adminKeys.sections,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("sections")
        .select("*")
        .order("name", { ascending: true });
      if (error) throw error;
      return data as SectionRow[];
    },
  });
}

export function useSubjects() {
  return useQuery({
    queryKey: adminKeys.subjects,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("subjects")
        .select("*")
        .order("name", { ascending: true });
      if (error) throw error;
      return data as SubjectRow[];
    },
  });
}

export function useStudents() {
  return useQuery({
    queryKey: adminKeys.students,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("students")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as StudentRow[];
    },
  });
}

export function useTeachers() {
  return useQuery({
    queryKey: adminKeys.teachers,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("teachers")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as TeacherRow[];
    },
  });
}

export function useStaff() {
  return useQuery({
    queryKey: adminKeys.staff,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("staff")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as StaffRow[];
    },
  });
}

/** Invalidate one admin resource after a mutation. */
export function useInvalidateAdmin() {
  const qc = useQueryClient();
  return (key: readonly unknown[]) => qc.invalidateQueries({ queryKey: [...key] });
}
