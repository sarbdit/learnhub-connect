
-- ===== Groups / Streams =====
CREATE TABLE public.groups (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  name_bn TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.groups TO authenticated;
GRANT ALL ON public.groups TO service_role;
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can view groups" ON public.groups FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers can insert groups" ON public.groups FOR INSERT TO authenticated WITH CHECK (can_manage_people(auth.uid()));
CREATE POLICY "Managers can update groups" ON public.groups FOR UPDATE TO authenticated USING (can_manage_people(auth.uid())) WITH CHECK (can_manage_people(auth.uid()));
CREATE POLICY "Managers can delete groups" ON public.groups FOR DELETE TO authenticated USING (can_manage_people(auth.uid()));
CREATE TRIGGER update_groups_updated_at BEFORE UPDATE ON public.groups FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ===== Academic Years =====
CREATE TABLE public.academic_years (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  start_date DATE,
  end_date DATE,
  is_current BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.academic_years TO authenticated;
GRANT ALL ON public.academic_years TO service_role;
ALTER TABLE public.academic_years ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can view academic_years" ON public.academic_years FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers can insert academic_years" ON public.academic_years FOR INSERT TO authenticated WITH CHECK (can_manage_people(auth.uid()));
CREATE POLICY "Managers can update academic_years" ON public.academic_years FOR UPDATE TO authenticated USING (can_manage_people(auth.uid())) WITH CHECK (can_manage_people(auth.uid()));
CREATE POLICY "Managers can delete academic_years" ON public.academic_years FOR DELETE TO authenticated USING (can_manage_people(auth.uid()));
CREATE TRIGGER update_academic_years_updated_at BEFORE UPDATE ON public.academic_years FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ===== Shifts =====
CREATE TABLE public.shifts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  name_bn TEXT,
  start_time TEXT,
  end_time TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.shifts TO authenticated;
GRANT ALL ON public.shifts TO service_role;
ALTER TABLE public.shifts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can view shifts" ON public.shifts FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers can insert shifts" ON public.shifts FOR INSERT TO authenticated WITH CHECK (can_manage_people(auth.uid()));
CREATE POLICY "Managers can update shifts" ON public.shifts FOR UPDATE TO authenticated USING (can_manage_people(auth.uid())) WITH CHECK (can_manage_people(auth.uid()));
CREATE POLICY "Managers can delete shifts" ON public.shifts FOR DELETE TO authenticated USING (can_manage_people(auth.uid()));
CREATE TRIGGER update_shifts_updated_at BEFORE UPDATE ON public.shifts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ===== Routine slots =====
CREATE TABLE public.routine_slots (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  class_id UUID REFERENCES public.classes(id) ON DELETE CASCADE,
  section_id UUID REFERENCES public.sections(id) ON DELETE SET NULL,
  day_of_week INTEGER NOT NULL,
  period_no INTEGER NOT NULL DEFAULT 1,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
  teacher_id UUID REFERENCES public.teachers(id) ON DELETE SET NULL,
  start_time TEXT,
  end_time TEXT,
  room TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.routine_slots TO authenticated;
GRANT ALL ON public.routine_slots TO service_role;
ALTER TABLE public.routine_slots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can view routine_slots" ON public.routine_slots FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers can insert routine_slots" ON public.routine_slots FOR INSERT TO authenticated WITH CHECK (can_manage_people(auth.uid()));
CREATE POLICY "Managers can update routine_slots" ON public.routine_slots FOR UPDATE TO authenticated USING (can_manage_people(auth.uid())) WITH CHECK (can_manage_people(auth.uid()));
CREATE POLICY "Managers can delete routine_slots" ON public.routine_slots FOR DELETE TO authenticated USING (can_manage_people(auth.uid()));
CREATE TRIGGER update_routine_slots_updated_at BEFORE UPDATE ON public.routine_slots FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ===== Teacher assignments =====
CREATE TABLE public.teacher_assignments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  teacher_id UUID NOT NULL REFERENCES public.teachers(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE,
  class_id UUID REFERENCES public.classes(id) ON DELETE CASCADE,
  section_id UUID REFERENCES public.sections(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.teacher_assignments TO authenticated;
GRANT ALL ON public.teacher_assignments TO service_role;
ALTER TABLE public.teacher_assignments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can view teacher_assignments" ON public.teacher_assignments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers can insert teacher_assignments" ON public.teacher_assignments FOR INSERT TO authenticated WITH CHECK (can_manage_people(auth.uid()));
CREATE POLICY "Managers can update teacher_assignments" ON public.teacher_assignments FOR UPDATE TO authenticated USING (can_manage_people(auth.uid())) WITH CHECK (can_manage_people(auth.uid()));
CREATE POLICY "Managers can delete teacher_assignments" ON public.teacher_assignments FOR DELETE TO authenticated USING (can_manage_people(auth.uid()));
CREATE TRIGGER update_teacher_assignments_updated_at BEFORE UPDATE ON public.teacher_assignments FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ===== Syllabus =====
CREATE TABLE public.syllabus (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  class_id UUID REFERENCES public.classes(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  file_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.syllabus TO authenticated;
GRANT ALL ON public.syllabus TO service_role;
ALTER TABLE public.syllabus ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can view syllabus" ON public.syllabus FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers can insert syllabus" ON public.syllabus FOR INSERT TO authenticated WITH CHECK (can_manage_people(auth.uid()));
CREATE POLICY "Managers can update syllabus" ON public.syllabus FOR UPDATE TO authenticated USING (can_manage_people(auth.uid())) WITH CHECK (can_manage_people(auth.uid()));
CREATE POLICY "Managers can delete syllabus" ON public.syllabus FOR DELETE TO authenticated USING (can_manage_people(auth.uid()));
CREATE TRIGGER update_syllabus_updated_at BEFORE UPDATE ON public.syllabus FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ===== Add group & shift to students =====
ALTER TABLE public.students ADD COLUMN IF NOT EXISTS group_id UUID REFERENCES public.groups(id) ON DELETE SET NULL;
ALTER TABLE public.students ADD COLUMN IF NOT EXISTS shift_id UUID REFERENCES public.shifts(id) ON DELETE SET NULL;
