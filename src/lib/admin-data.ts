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
export type EmployeeAttendanceRow = Tables<"employee_attendance">;
export type EmployeeAttendanceAuditRow = Tables<"employee_attendance_audit">;
export type FeeTypeRow = Tables<"fee_types">;
export type FeePaymentRow = Tables<"fee_payments">;
export type SalaryPaymentRow = Tables<"salary_payments">;
export type TransactionRow = Tables<"transactions">;
export type ExamRow = Tables<"exams">;
export type ExamResultRow = Tables<"exam_results">;
export type GradeScaleRow = Tables<"grade_scale">;
export type NoticeRow = Tables<"notices">;
export type AdmissionRow = Tables<"admission_applications">;
export type GroupRow = Tables<"groups">;
export type AcademicYearRow = Tables<"academic_years">;
export type ShiftRow = Tables<"shifts">;
export type RoutineSlotRow = Tables<"routine_slots">;
export type TeacherAssignmentRow = Tables<"teacher_assignments">;
export type SyllabusRow = Tables<"syllabus">;

export const adminKeys = {
  classes: ["admin", "classes"] as const,
  sections: ["admin", "sections"] as const,
  subjects: ["admin", "subjects"] as const,
  students: ["admin", "students"] as const,
  teachers: ["admin", "teachers"] as const,
  staff: ["admin", "staff"] as const,
  attendance: ["admin", "attendance"] as const,
  employeeAttendance: ["admin", "employee_attendance"] as const,
  feeTypes: ["admin", "fee_types"] as const,
  feePayments: ["admin", "fee_payments"] as const,
  salary: ["admin", "salary_payments"] as const,
  transactions: ["admin", "transactions"] as const,
  exams: ["admin", "exams"] as const,
  examResults: ["admin", "exam_results"] as const,
  gradeScale: ["admin", "grade_scale"] as const,
  notices: ["admin", "notices"] as const,
  admissions: ["admin", "admission_applications"] as const,
  groups: ["admin", "groups"] as const,
  academicYears: ["admin", "academic_years"] as const,
  shifts: ["admin", "shifts"] as const,
  routineSlots: ["admin", "routine_slots"] as const,
  teacherAssignments: ["admin", "teacher_assignments"] as const,
  syllabus: ["admin", "syllabus"] as const,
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

export function useFeeTypes() {
  return useQuery({
    queryKey: adminKeys.feeTypes,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("fee_types")
        .select("*")
        .order("name", { ascending: true });
      if (error) throw error;
      return data as FeeTypeRow[];
    },
  });
}

export function useFeePayments() {
  return useQuery({
    queryKey: adminKeys.feePayments,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("fee_payments")
        .select("*")
        .order("payment_date", { ascending: false });
      if (error) throw error;
      return data as FeePaymentRow[];
    },
  });
}

export function useSalaryPayments() {
  return useQuery({
    queryKey: adminKeys.salary,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("salary_payments")
        .select("*")
        .order("payment_date", { ascending: false });
      if (error) throw error;
      return data as SalaryPaymentRow[];
    },
  });
}

export function useTransactions() {
  return useQuery({
    queryKey: adminKeys.transactions,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .order("date", { ascending: false });
      if (error) throw error;
      return data as TransactionRow[];
    },
  });
}

export function useAttendanceByDate(date: string) {
  return useQuery({
    queryKey: [...adminKeys.attendance, date],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("attendance")
        .select("*")
        .eq("date", date);
      if (error) throw error;
      return data as AttendanceRow[];
    },
    enabled: !!date,
  });
}

export function useEmployeeAttendanceByDate(date: string) {
  return useQuery({
    queryKey: [...adminKeys.employeeAttendance, date],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("employee_attendance")
        .select("*")
        .eq("date", date);
      if (error) throw error;
      return data as EmployeeAttendanceRow[];
    },
    enabled: !!date,
  });
}

export function useEmployeeAttendanceAudit(date: string) {
  return useQuery({
    queryKey: ["admin", "employee_attendance_audit", date],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("employee_attendance_audit")
        .select("*")
        .eq("date", date)
        .order("changed_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return data as EmployeeAttendanceAuditRow[];
    },
    enabled: !!date,
  });
}



export function useExams() {
  return useQuery({
    queryKey: adminKeys.exams,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("exams")
        .select("*")
        .order("start_date", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as ExamRow[];
    },
  });
}

export function useExamResults(examId: string) {
  return useQuery({
    queryKey: [...adminKeys.examResults, examId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("exam_results")
        .select("*")
        .eq("exam_id", examId);
      if (error) throw error;
      return data as ExamResultRow[];
    },
    enabled: !!examId,
  });
}

export function useGradeScale() {
  return useQuery({
    queryKey: adminKeys.gradeScale,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("grade_scale")
        .select("*")
        .order("min_percent", { ascending: false });
      if (error) throw error;
      return data as GradeScaleRow[];
    },
  });
}

export function useNotices() {
  return useQuery({
    queryKey: adminKeys.notices,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("notices")
        .select("*")
        .order("is_pinned", { ascending: false })
        .order("publish_date", { ascending: false });
      if (error) throw error;
      return data as NoticeRow[];
    },
  });
}

export function useAdmissions() {
  return useQuery({
    queryKey: adminKeys.admissions,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("admission_applications")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as AdmissionRow[];
    },
  });
}

export function useGroups() {
  return useQuery({
    queryKey: adminKeys.groups,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("groups")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });
      if (error) throw error;
      return data as GroupRow[];
    },
  });
}

export function useAcademicYears() {
  return useQuery({
    queryKey: adminKeys.academicYears,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("academic_years")
        .select("*")
        .order("is_current", { ascending: false })
        .order("name", { ascending: false });
      if (error) throw error;
      return data as AcademicYearRow[];
    },
  });
}

export function useShifts() {
  return useQuery({
    queryKey: adminKeys.shifts,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("shifts")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });
      if (error) throw error;
      return data as ShiftRow[];
    },
  });
}

export function useRoutineSlots() {
  return useQuery({
    queryKey: adminKeys.routineSlots,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("routine_slots")
        .select("*")
        .order("day_of_week", { ascending: true })
        .order("period_no", { ascending: true });
      if (error) throw error;
      return data as RoutineSlotRow[];
    },
  });
}

export function useTeacherAssignments() {
  return useQuery({
    queryKey: adminKeys.teacherAssignments,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("teacher_assignments")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as TeacherAssignmentRow[];
    },
  });
}

export function useSyllabus() {
  return useQuery({
    queryKey: adminKeys.syllabus,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("syllabus")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as SyllabusRow[];
    },
  });
}



/** Grade + point for a percentage, from a grade scale. */
export function gradeFor(percent: number, scale: GradeScaleRow[]) {
  const band = scale.find((g) => percent >= Number(g.min_percent) && percent <= Number(g.max_percent));
  return band ?? null;
}

/** Invalidate one admin resource after a mutation. */
export function useInvalidateAdmin() {
  const qc = useQueryClient();
  return (key: readonly unknown[]) => qc.invalidateQueries({ queryKey: [...key] });
}


export type DepartmentRow = Tables<"departments">;
export const departmentKeys = ["admin", "departments"] as const;
export function useDepartments() {
  return useQuery({
    queryKey: departmentKeys,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("departments")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });
      if (error) throw error;
      return data as DepartmentRow[];
    },
  });
}
