-- ========== Helper: who may manage people & academics ==========
CREATE OR REPLACE FUNCTION public.can_manage_people(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id
      AND role IN ('super_admin', 'principal', 'office_staff')
  )
$$;

-- ========== CLASSES ==========
CREATE TABLE public.classes (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  name_bn text,
  level int,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.classes TO authenticated;
GRANT ALL ON public.classes TO service_role;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can view classes" ON public.classes
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers can insert classes" ON public.classes
  FOR INSERT TO authenticated WITH CHECK (public.can_manage_people(auth.uid()));
CREATE POLICY "Managers can update classes" ON public.classes
  FOR UPDATE TO authenticated USING (public.can_manage_people(auth.uid())) WITH CHECK (public.can_manage_people(auth.uid()));
CREATE POLICY "Managers can delete classes" ON public.classes
  FOR DELETE TO authenticated USING (public.can_manage_people(auth.uid()));

-- ========== SECTIONS ==========
CREATE TABLE public.sections (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  class_id uuid NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  name text NOT NULL,
  capacity int,
  room text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sections TO authenticated;
GRANT ALL ON public.sections TO service_role;
ALTER TABLE public.sections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can view sections" ON public.sections
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers can insert sections" ON public.sections
  FOR INSERT TO authenticated WITH CHECK (public.can_manage_people(auth.uid()));
CREATE POLICY "Managers can update sections" ON public.sections
  FOR UPDATE TO authenticated USING (public.can_manage_people(auth.uid())) WITH CHECK (public.can_manage_people(auth.uid()));
CREATE POLICY "Managers can delete sections" ON public.sections
  FOR DELETE TO authenticated USING (public.can_manage_people(auth.uid()));

-- ========== SUBJECTS ==========
CREATE TABLE public.subjects (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  class_id uuid REFERENCES public.classes(id) ON DELETE CASCADE,
  name text NOT NULL,
  name_bn text,
  code text,
  full_marks int NOT NULL DEFAULT 100,
  pass_marks int NOT NULL DEFAULT 33,
  is_optional boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.subjects TO authenticated;
GRANT ALL ON public.subjects TO service_role;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can view subjects" ON public.subjects
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers can insert subjects" ON public.subjects
  FOR INSERT TO authenticated WITH CHECK (public.can_manage_people(auth.uid()));
CREATE POLICY "Managers can update subjects" ON public.subjects
  FOR UPDATE TO authenticated USING (public.can_manage_people(auth.uid())) WITH CHECK (public.can_manage_people(auth.uid()));
CREATE POLICY "Managers can delete subjects" ON public.subjects
  FOR DELETE TO authenticated USING (public.can_manage_people(auth.uid()));

-- ========== STUDENTS ==========
CREATE TABLE public.students (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  student_code text UNIQUE,
  roll text,
  full_name text NOT NULL,
  full_name_bn text,
  gender text,
  date_of_birth date,
  blood_group text,
  religion text,
  photo_url text,
  class_id uuid REFERENCES public.classes(id) ON DELETE SET NULL,
  section_id uuid REFERENCES public.sections(id) ON DELETE SET NULL,
  admission_date date NOT NULL DEFAULT current_date,
  address text,
  phone text,
  email text,
  guardian_name text,
  guardian_phone text,
  guardian_relation text,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.students TO authenticated;
GRANT ALL ON public.students TO service_role;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can view students" ON public.students
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers can insert students" ON public.students
  FOR INSERT TO authenticated WITH CHECK (public.can_manage_people(auth.uid()));
CREATE POLICY "Managers can update students" ON public.students
  FOR UPDATE TO authenticated USING (public.can_manage_people(auth.uid())) WITH CHECK (public.can_manage_people(auth.uid()));
CREATE POLICY "Managers can delete students" ON public.students
  FOR DELETE TO authenticated USING (public.can_manage_people(auth.uid()));

-- ========== TEACHERS ==========
CREATE TABLE public.teachers (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  employee_code text UNIQUE,
  full_name text NOT NULL,
  full_name_bn text,
  designation text,
  department text,
  gender text,
  qualification text,
  blood_group text,
  phone text,
  email text,
  address text,
  photo_url text,
  join_date date NOT NULL DEFAULT current_date,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.teachers TO authenticated;
GRANT ALL ON public.teachers TO service_role;
ALTER TABLE public.teachers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can view teachers" ON public.teachers
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers can insert teachers" ON public.teachers
  FOR INSERT TO authenticated WITH CHECK (public.can_manage_people(auth.uid()));
CREATE POLICY "Managers can update teachers" ON public.teachers
  FOR UPDATE TO authenticated USING (public.can_manage_people(auth.uid())) WITH CHECK (public.can_manage_people(auth.uid()));
CREATE POLICY "Managers can delete teachers" ON public.teachers
  FOR DELETE TO authenticated USING (public.can_manage_people(auth.uid()));

-- ========== STAFF ==========
CREATE TABLE public.staff (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  employee_code text UNIQUE,
  full_name text NOT NULL,
  full_name_bn text,
  designation text,
  department text,
  gender text,
  phone text,
  email text,
  address text,
  photo_url text,
  join_date date NOT NULL DEFAULT current_date,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.staff TO authenticated;
GRANT ALL ON public.staff TO service_role;
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can view staff" ON public.staff
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers can insert staff" ON public.staff
  FOR INSERT TO authenticated WITH CHECK (public.can_manage_people(auth.uid()));
CREATE POLICY "Managers can update staff" ON public.staff
  FOR UPDATE TO authenticated USING (public.can_manage_people(auth.uid())) WITH CHECK (public.can_manage_people(auth.uid()));
CREATE POLICY "Managers can delete staff" ON public.staff
  FOR DELETE TO authenticated USING (public.can_manage_people(auth.uid()));

-- ========== updated_at triggers ==========
CREATE TRIGGER trg_classes_updated BEFORE UPDATE ON public.classes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_sections_updated BEFORE UPDATE ON public.sections
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_subjects_updated BEFORE UPDATE ON public.subjects
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_students_updated BEFORE UPDATE ON public.students
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_teachers_updated BEFORE UPDATE ON public.teachers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_staff_updated BEFORE UPDATE ON public.staff
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ========== Helpful indexes ==========
CREATE INDEX idx_sections_class ON public.sections(class_id);
CREATE INDEX idx_subjects_class ON public.subjects(class_id);
CREATE INDEX idx_students_class ON public.students(class_id);
CREATE INDEX idx_students_section ON public.students(section_id);
CREATE INDEX idx_students_status ON public.students(status);
CREATE INDEX idx_teachers_status ON public.teachers(status);
CREATE INDEX idx_staff_status ON public.staff(status);