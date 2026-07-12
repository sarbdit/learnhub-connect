CREATE TABLE public.employee_attendance (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id uuid NOT NULL,
  employee_type text NOT NULL CHECK (employee_type IN ('teacher','staff')),
  date date NOT NULL,
  status text NOT NULL DEFAULT 'present' CHECK (status IN ('present','absent','late','leave')),
  remark text,
  recorded_by uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (employee_id, date)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.employee_attendance TO authenticated;
GRANT ALL ON public.employee_attendance TO service_role;

ALTER TABLE public.employee_attendance ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Employee attendance managers can view"
  ON public.employee_attendance FOR SELECT TO authenticated
  USING (public.can_manage_people(auth.uid()));

CREATE POLICY "Employee attendance managers can insert"
  ON public.employee_attendance FOR INSERT TO authenticated
  WITH CHECK (public.can_manage_people(auth.uid()));

CREATE POLICY "Employee attendance managers can update"
  ON public.employee_attendance FOR UPDATE TO authenticated
  USING (public.can_manage_people(auth.uid()))
  WITH CHECK (public.can_manage_people(auth.uid()));

CREATE POLICY "Employee attendance managers can delete"
  ON public.employee_attendance FOR DELETE TO authenticated
  USING (public.can_manage_people(auth.uid()));

CREATE TRIGGER update_employee_attendance_updated_at
  BEFORE UPDATE ON public.employee_attendance
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_employee_attendance_date ON public.employee_attendance (date);