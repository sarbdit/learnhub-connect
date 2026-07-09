
-- Helper: finance managers
CREATE OR REPLACE FUNCTION public.can_manage_finance(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id
      AND role IN ('super_admin', 'principal', 'accountant', 'office_staff')
  )
$$;
REVOKE EXECUTE ON FUNCTION public.can_manage_finance(uuid) FROM PUBLIC, anon;

-- Helper: attendance recorders (adds teacher to the people managers)
CREATE OR REPLACE FUNCTION public.can_record_attendance(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id
      AND role IN ('super_admin', 'principal', 'office_staff', 'teacher')
  )
$$;
REVOKE EXECUTE ON FUNCTION public.can_record_attendance(uuid) FROM PUBLIC, anon;

-- ATTENDANCE
CREATE TABLE public.attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  class_id uuid REFERENCES public.classes(id) ON DELETE SET NULL,
  section_id uuid REFERENCES public.sections(id) ON DELETE SET NULL,
  date date NOT NULL DEFAULT CURRENT_DATE,
  status text NOT NULL DEFAULT 'present',
  remark text,
  recorded_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_id, date)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.attendance TO authenticated;
GRANT ALL ON public.attendance TO service_role;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Attendance recorders can view" ON public.attendance
  FOR SELECT TO authenticated USING (public.can_record_attendance(auth.uid()));
CREATE POLICY "Attendance recorders can insert" ON public.attendance
  FOR INSERT TO authenticated WITH CHECK (public.can_record_attendance(auth.uid()));
CREATE POLICY "Attendance recorders can update" ON public.attendance
  FOR UPDATE TO authenticated USING (public.can_record_attendance(auth.uid()))
  WITH CHECK (public.can_record_attendance(auth.uid()));
CREATE POLICY "Attendance recorders can delete" ON public.attendance
  FOR DELETE TO authenticated USING (public.can_record_attendance(auth.uid()));
CREATE TRIGGER update_attendance_updated_at BEFORE UPDATE ON public.attendance
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE INDEX idx_attendance_date ON public.attendance(date);
CREATE INDEX idx_attendance_student ON public.attendance(student_id);

-- FEE TYPES
CREATE TABLE public.fee_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  name_bn text,
  class_id uuid REFERENCES public.classes(id) ON DELETE CASCADE,
  amount numeric NOT NULL DEFAULT 0,
  frequency text NOT NULL DEFAULT 'monthly',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fee_types TO authenticated;
GRANT ALL ON public.fee_types TO service_role;
ALTER TABLE public.fee_types ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Finance can view fee types" ON public.fee_types
  FOR SELECT TO authenticated USING (public.can_manage_finance(auth.uid()));
CREATE POLICY "Finance can insert fee types" ON public.fee_types
  FOR INSERT TO authenticated WITH CHECK (public.can_manage_finance(auth.uid()));
CREATE POLICY "Finance can update fee types" ON public.fee_types
  FOR UPDATE TO authenticated USING (public.can_manage_finance(auth.uid()))
  WITH CHECK (public.can_manage_finance(auth.uid()));
CREATE POLICY "Finance can delete fee types" ON public.fee_types
  FOR DELETE TO authenticated USING (public.can_manage_finance(auth.uid()));
CREATE TRIGGER update_fee_types_updated_at BEFORE UPDATE ON public.fee_types
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- FEE PAYMENTS
CREATE TABLE public.fee_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  fee_type_id uuid REFERENCES public.fee_types(id) ON DELETE SET NULL,
  title text NOT NULL,
  amount numeric NOT NULL DEFAULT 0,
  discount numeric NOT NULL DEFAULT 0,
  paid_amount numeric NOT NULL DEFAULT 0,
  month text,
  payment_date date NOT NULL DEFAULT CURRENT_DATE,
  method text NOT NULL DEFAULT 'cash',
  status text NOT NULL DEFAULT 'paid',
  note text,
  received_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fee_payments TO authenticated;
GRANT ALL ON public.fee_payments TO service_role;
ALTER TABLE public.fee_payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Finance can view fee payments" ON public.fee_payments
  FOR SELECT TO authenticated USING (public.can_manage_finance(auth.uid()));
CREATE POLICY "Finance can insert fee payments" ON public.fee_payments
  FOR INSERT TO authenticated WITH CHECK (public.can_manage_finance(auth.uid()));
CREATE POLICY "Finance can update fee payments" ON public.fee_payments
  FOR UPDATE TO authenticated USING (public.can_manage_finance(auth.uid()))
  WITH CHECK (public.can_manage_finance(auth.uid()));
CREATE POLICY "Finance can delete fee payments" ON public.fee_payments
  FOR DELETE TO authenticated USING (public.can_manage_finance(auth.uid()));
CREATE TRIGGER update_fee_payments_updated_at BEFORE UPDATE ON public.fee_payments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE INDEX idx_fee_payments_student ON public.fee_payments(student_id);
CREATE INDEX idx_fee_payments_date ON public.fee_payments(payment_date);

-- SALARY PAYMENTS
CREATE TABLE public.salary_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_type text NOT NULL DEFAULT 'teacher',
  employee_id uuid,
  employee_name text NOT NULL,
  title text,
  amount numeric NOT NULL DEFAULT 0,
  month text,
  payment_date date NOT NULL DEFAULT CURRENT_DATE,
  method text NOT NULL DEFAULT 'cash',
  note text,
  paid_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.salary_payments TO authenticated;
GRANT ALL ON public.salary_payments TO service_role;
ALTER TABLE public.salary_payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Finance can view salary" ON public.salary_payments
  FOR SELECT TO authenticated USING (public.can_manage_finance(auth.uid()));
CREATE POLICY "Finance can insert salary" ON public.salary_payments
  FOR INSERT TO authenticated WITH CHECK (public.can_manage_finance(auth.uid()));
CREATE POLICY "Finance can update salary" ON public.salary_payments
  FOR UPDATE TO authenticated USING (public.can_manage_finance(auth.uid()))
  WITH CHECK (public.can_manage_finance(auth.uid()));
CREATE POLICY "Finance can delete salary" ON public.salary_payments
  FOR DELETE TO authenticated USING (public.can_manage_finance(auth.uid()));
CREATE TRIGGER update_salary_payments_updated_at BEFORE UPDATE ON public.salary_payments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- TRANSACTIONS (accounting ledger)
CREATE TABLE public.transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL DEFAULT 'income',
  category text,
  title text NOT NULL,
  amount numeric NOT NULL DEFAULT 0,
  date date NOT NULL DEFAULT CURRENT_DATE,
  method text NOT NULL DEFAULT 'cash',
  reference text,
  note text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.transactions TO authenticated;
GRANT ALL ON public.transactions TO service_role;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Finance can view transactions" ON public.transactions
  FOR SELECT TO authenticated USING (public.can_manage_finance(auth.uid()));
CREATE POLICY "Finance can insert transactions" ON public.transactions
  FOR INSERT TO authenticated WITH CHECK (public.can_manage_finance(auth.uid()));
CREATE POLICY "Finance can update transactions" ON public.transactions
  FOR UPDATE TO authenticated USING (public.can_manage_finance(auth.uid()))
  WITH CHECK (public.can_manage_finance(auth.uid()));
CREATE POLICY "Finance can delete transactions" ON public.transactions
  FOR DELETE TO authenticated USING (public.can_manage_finance(auth.uid()));
CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE INDEX idx_transactions_date ON public.transactions(date);
