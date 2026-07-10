-- Guardian communication preferences: opt-in/out per student per notification type
CREATE TABLE public.notification_preferences (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  trigger_key text NOT NULL,
  sms_enabled boolean NOT NULL DEFAULT true,
  whatsapp_enabled boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (student_id, trigger_key)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.notification_preferences TO authenticated;
GRANT ALL ON public.notification_preferences TO service_role;

ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;

-- Staff who manage people can manage all preferences
CREATE POLICY "Staff manage all notification preferences"
ON public.notification_preferences
FOR ALL
TO authenticated
USING (public.can_manage_people(auth.uid()))
WITH CHECK (public.can_manage_people(auth.uid()));

-- Guardians (linked users) can view their own students' preferences
CREATE POLICY "Guardians view own notification preferences"
ON public.notification_preferences
FOR SELECT
TO authenticated
USING (public.is_my_student(student_id));

-- Guardians (linked users) can set their own students' preferences
CREATE POLICY "Guardians insert own notification preferences"
ON public.notification_preferences
FOR INSERT
TO authenticated
WITH CHECK (public.is_my_student(student_id));

CREATE POLICY "Guardians update own notification preferences"
ON public.notification_preferences
FOR UPDATE
TO authenticated
USING (public.is_my_student(student_id))
WITH CHECK (public.is_my_student(student_id));

CREATE TRIGGER update_notification_preferences_updated_at
BEFORE UPDATE ON public.notification_preferences
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();