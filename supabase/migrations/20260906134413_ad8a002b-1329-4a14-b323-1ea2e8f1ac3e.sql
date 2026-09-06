-- COMPLAINTS
CREATE TABLE public.complaints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES public.students(id) ON DELETE SET NULL,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  category text NOT NULL DEFAULT 'general',
  subject text NOT NULL,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'open',
  admin_reply text,
  replied_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  replied_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.complaints TO authenticated;
GRANT ALL ON public.complaints TO service_role;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;

CREATE POLICY "complaints_insert_own" ON public.complaints FOR INSERT TO authenticated
  WITH CHECK (created_by = auth.uid());
CREATE POLICY "complaints_select_own" ON public.complaints FOR SELECT TO authenticated
  USING (created_by = auth.uid() OR public.can_manage_people(auth.uid()));
CREATE POLICY "complaints_update_admin" ON public.complaints FOR UPDATE TO authenticated
  USING (public.can_manage_people(auth.uid())) WITH CHECK (public.can_manage_people(auth.uid()));
CREATE POLICY "complaints_delete_admin" ON public.complaints FOR DELETE TO authenticated
  USING (public.can_manage_people(auth.uid()));

CREATE TRIGGER update_complaints_updated_at BEFORE UPDATE ON public.complaints
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ACTIVITY LOGS
CREATE TABLE public.activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  action text NOT NULL,
  entity text,
  entity_id text,
  description text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.activity_logs TO authenticated;
GRANT ALL ON public.activity_logs TO service_role;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "activity_insert_self" ON public.activity_logs FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());
CREATE POLICY "activity_select_admin_or_own" ON public.activity_logs FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.can_manage_people(auth.uid()));

CREATE INDEX activity_logs_created_at_idx ON public.activity_logs (created_at DESC);

-- DEPARTMENTS
CREATE TABLE public.departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  name_bn text,
  head_teacher_id uuid REFERENCES public.teachers(id) ON DELETE SET NULL,
  note text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.departments TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.departments TO authenticated;
GRANT ALL ON public.departments TO service_role;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "departments_select_all" ON public.departments FOR SELECT USING (true);
CREATE POLICY "departments_insert_admin" ON public.departments FOR INSERT TO authenticated
  WITH CHECK (public.can_manage_people(auth.uid()));
CREATE POLICY "departments_update_admin" ON public.departments FOR UPDATE TO authenticated
  USING (public.can_manage_people(auth.uid())) WITH CHECK (public.can_manage_people(auth.uid()));
CREATE POLICY "departments_delete_admin" ON public.departments FOR DELETE TO authenticated
  USING (public.can_manage_people(auth.uid()));

CREATE TRIGGER update_departments_updated_at BEFORE UPDATE ON public.departments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();