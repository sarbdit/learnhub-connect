
-- Helper: is this student row owned by the current user?
CREATE OR REPLACE FUNCTION public.is_my_student(_student_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.students
    WHERE id = _student_id AND user_id = auth.uid()
  )
$$;

-- ============ exams ============
CREATE TABLE public.exams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  name_bn text,
  exam_type text NOT NULL DEFAULT 'term',
  academic_year text,
  class_id uuid REFERENCES public.classes(id) ON DELETE CASCADE,
  start_date date,
  end_date date,
  is_published boolean NOT NULL DEFAULT false,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.exams TO authenticated;
GRANT ALL ON public.exams TO service_role;
ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "View published or staff exams" ON public.exams
  FOR SELECT TO authenticated
  USING (is_published = true OR public.can_record_attendance(auth.uid()));
CREATE POLICY "Managers insert exams" ON public.exams
  FOR INSERT TO authenticated
  WITH CHECK (public.can_manage_people(auth.uid()));
CREATE POLICY "Managers update exams" ON public.exams
  FOR UPDATE TO authenticated
  USING (public.can_manage_people(auth.uid()));
CREATE POLICY "Managers delete exams" ON public.exams
  FOR DELETE TO authenticated
  USING (public.can_manage_people(auth.uid()));

CREATE TRIGGER update_exams_updated_at BEFORE UPDATE ON public.exams
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ grade_scale ============
CREATE TABLE public.grade_scale (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  letter text NOT NULL,
  min_percent numeric NOT NULL DEFAULT 0,
  max_percent numeric NOT NULL DEFAULT 100,
  grade_point numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.grade_scale TO authenticated;
GRANT ALL ON public.grade_scale TO service_role;
ALTER TABLE public.grade_scale ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone signed in views grade scale" ON public.grade_scale
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers manage grade scale" ON public.grade_scale
  FOR ALL TO authenticated
  USING (public.can_manage_people(auth.uid()))
  WITH CHECK (public.can_manage_people(auth.uid()));

CREATE TRIGGER update_grade_scale_updated_at BEFORE UPDATE ON public.grade_scale
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Seed a standard Bangladesh GPA-5 grade scale
INSERT INTO public.grade_scale (letter, min_percent, max_percent, grade_point) VALUES
  ('A+', 80, 100, 5.00),
  ('A',  70, 79.99, 4.00),
  ('A-', 60, 69.99, 3.50),
  ('B',  50, 59.99, 3.00),
  ('C',  40, 49.99, 2.00),
  ('D',  33, 39.99, 1.00),
  ('F',  0,  32.99, 0.00);

-- ============ exam_results ============
CREATE TABLE public.exam_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id uuid NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  subject_id uuid NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  marks_obtained numeric NOT NULL DEFAULT 0,
  full_marks numeric NOT NULL DEFAULT 100,
  is_absent boolean NOT NULL DEFAULT false,
  remarks text,
  recorded_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (exam_id, student_id, subject_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.exam_results TO authenticated;
GRANT ALL ON public.exam_results TO service_role;
ALTER TABLE public.exam_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff view all results" ON public.exam_results
  FOR SELECT TO authenticated
  USING (public.can_record_attendance(auth.uid()));
CREATE POLICY "Students view own published results" ON public.exam_results
  FOR SELECT TO authenticated
  USING (
    public.is_my_student(student_id)
    AND EXISTS (SELECT 1 FROM public.exams e WHERE e.id = exam_id AND e.is_published = true)
  );
CREATE POLICY "Recorders insert results" ON public.exam_results
  FOR INSERT TO authenticated
  WITH CHECK (public.can_record_attendance(auth.uid()));
CREATE POLICY "Recorders update results" ON public.exam_results
  FOR UPDATE TO authenticated
  USING (public.can_record_attendance(auth.uid()));
CREATE POLICY "Recorders delete results" ON public.exam_results
  FOR DELETE TO authenticated
  USING (public.can_record_attendance(auth.uid()));

CREATE TRIGGER update_exam_results_updated_at BEFORE UPDATE ON public.exam_results
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ Portal read access for students ============
CREATE POLICY "Students view own attendance" ON public.attendance
  FOR SELECT TO authenticated
  USING (public.is_my_student(student_id));

CREATE POLICY "Students view own fees" ON public.fee_payments
  FOR SELECT TO authenticated
  USING (public.is_my_student(student_id));
