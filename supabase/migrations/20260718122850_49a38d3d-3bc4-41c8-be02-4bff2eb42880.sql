
CREATE TABLE public.employee_attendance_audit (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  attendance_id UUID,
  employee_id UUID NOT NULL,
  employee_type TEXT NOT NULL,
  date DATE NOT NULL,
  old_status TEXT,
  new_status TEXT,
  action TEXT NOT NULL CHECK (action IN ('insert','update','delete')),
  changed_by UUID,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX employee_attendance_audit_date_idx ON public.employee_attendance_audit (date DESC, changed_at DESC);
CREATE INDEX employee_attendance_audit_employee_idx ON public.employee_attendance_audit (employee_id, date DESC);

GRANT SELECT ON public.employee_attendance_audit TO authenticated;
GRANT ALL ON public.employee_attendance_audit TO service_role;

ALTER TABLE public.employee_attendance_audit ENABLE ROW LEVEL SECURITY;

CREATE POLICY "People managers can view employee attendance audit"
  ON public.employee_attendance_audit FOR SELECT
  TO authenticated
  USING (public.can_manage_people(auth.uid()));

CREATE OR REPLACE FUNCTION public.log_employee_attendance_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.employee_attendance_audit
      (attendance_id, employee_id, employee_type, date, old_status, new_status, action, changed_by)
    VALUES (NEW.id, NEW.employee_id, NEW.employee_type, NEW.date, NULL, NEW.status, 'insert', COALESCE(NEW.recorded_by, auth.uid()));
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    IF NEW.status IS DISTINCT FROM OLD.status THEN
      INSERT INTO public.employee_attendance_audit
        (attendance_id, employee_id, employee_type, date, old_status, new_status, action, changed_by)
      VALUES (NEW.id, NEW.employee_id, NEW.employee_type, NEW.date, OLD.status, NEW.status, 'update', COALESCE(NEW.recorded_by, auth.uid()));
    END IF;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO public.employee_attendance_audit
      (attendance_id, employee_id, employee_type, date, old_status, new_status, action, changed_by)
    VALUES (OLD.id, OLD.employee_id, OLD.employee_type, OLD.date, OLD.status, NULL, 'delete', auth.uid());
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

CREATE TRIGGER employee_attendance_audit_trg
AFTER INSERT OR UPDATE OR DELETE ON public.employee_attendance
FOR EACH ROW EXECUTE FUNCTION public.log_employee_attendance_change();
