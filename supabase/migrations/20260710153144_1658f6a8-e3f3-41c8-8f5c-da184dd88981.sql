
CREATE TABLE public.notification_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  body_bn TEXT NOT NULL,
  body_en TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.notification_templates TO authenticated;
GRANT ALL ON public.notification_templates TO service_role;

ALTER TABLE public.notification_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can read templates" ON public.notification_templates
  FOR SELECT TO authenticated
  USING (
    public.can_manage_people(auth.uid())
    OR public.can_manage_finance(auth.uid())
    OR public.can_record_attendance(auth.uid())
  );

CREATE POLICY "Managers can manage templates" ON public.notification_templates
  FOR ALL TO authenticated
  USING (public.can_manage_people(auth.uid()))
  WITH CHECK (public.can_manage_people(auth.uid()));

CREATE TRIGGER update_notification_templates_updated_at
  BEFORE UPDATE ON public.notification_templates
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.notification_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  template_key TEXT,
  channel TEXT NOT NULL DEFAULT 'whatsapp',
  student_id UUID REFERENCES public.students(id) ON DELETE SET NULL,
  recipient_name TEXT,
  recipient_phone TEXT,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'sent',
  created_by UUID DEFAULT auth.uid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.notification_logs TO authenticated;
GRANT ALL ON public.notification_logs TO service_role;

ALTER TABLE public.notification_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can read logs" ON public.notification_logs
  FOR SELECT TO authenticated
  USING (
    public.can_manage_people(auth.uid())
    OR public.can_manage_finance(auth.uid())
    OR public.can_record_attendance(auth.uid())
  );

CREATE POLICY "Staff can create logs" ON public.notification_logs
  FOR INSERT TO authenticated
  WITH CHECK (
    public.can_manage_people(auth.uid())
    OR public.can_manage_finance(auth.uid())
    OR public.can_record_attendance(auth.uid())
  );

CREATE POLICY "Managers can delete logs" ON public.notification_logs
  FOR DELETE TO authenticated
  USING (public.can_manage_people(auth.uid()));

INSERT INTO public.notification_templates (key, body_bn, body_en) VALUES
('fee_due', 'প্রিয় {guardian}, {name} ({class}) এর {amount} ফি বকেয়া রয়েছে। অনুগ্রহ করে দ্রুত পরিশোধ করুন। — {institution}', 'Dear {guardian}, {name} ({class}) has an outstanding fee of {amount}. Please pay at the earliest. — {institution}'),
('fee_paid', 'প্রিয় {guardian}, {name} ({class}) এর {amount} ফি গ্রহণ করা হয়েছে (রসিদ: {receipt})। ধন্যবাদ। — {institution}', 'Dear {guardian}, we received {amount} fee for {name} ({class}) (Receipt: {receipt}). Thank you. — {institution}'),
('absent', 'প্রিয় {guardian}, আজ {date} তারিখে {name} ({class}) বিদ্যালয়ে অনুপস্থিত ছিল। — {institution}', 'Dear {guardian}, {name} ({class}) was absent on {date}. — {institution}'),
('result', 'প্রিয় {guardian}, {name} ({class}) {exam} পরীক্ষায় GPA {gpa} ({grade}) অর্জন করেছে। অভিনন্দন! — {institution}', 'Dear {guardian}, {name} ({class}) achieved GPA {gpa} ({grade}) in {exam}. Congratulations! — {institution}'),
('notice', '{title}: {body} — {institution}', '{title}: {body} — {institution}');
