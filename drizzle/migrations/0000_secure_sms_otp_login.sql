ALTER TABLE public.institution_settings
  ADD COLUMN IF NOT EXISTS sms_otp_enabled boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS sms_sender_id text NOT NULL DEFAULT 'SmartEdu';

CREATE TABLE public.sms_otp_challenges (
  user_id uuid NOT NULL,
  session_id text NOT NULL,
  code_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 5),
  sent_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, session_id)
);
GRANT ALL ON public.sms_otp_challenges TO service_role;
REVOKE ALL ON public.sms_otp_challenges FROM anon, authenticated;
ALTER TABLE public.sms_otp_challenges ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.sms_otp_verified_sessions (
  user_id uuid NOT NULL,
  session_id text NOT NULL,
  verified_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  PRIMARY KEY (user_id, session_id)
);
GRANT ALL ON public.sms_otp_verified_sessions TO service_role;
REVOKE ALL ON public.sms_otp_verified_sessions FROM anon, authenticated;
ALTER TABLE public.sms_otp_verified_sessions ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_sms_otp_verified()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT CASE
    WHEN auth.uid() IS NULL THEN false
    WHEN NOT COALESCE((SELECT sms_otp_enabled FROM public.institution_settings LIMIT 1), false) THEN true
    ELSE EXISTS (
      SELECT 1
      FROM public.sms_otp_verified_sessions s
      WHERE s.user_id = auth.uid()
        AND s.session_id = auth.jwt() ->> 'session_id'
        AND s.expires_at > now()
    )
  END
$$;
REVOKE ALL ON FUNCTION public.is_sms_otp_verified() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_sms_otp_verified() TO authenticated;

DO $$
DECLARE
  target_table text;
BEGIN
  FOR target_table IN
    SELECT c.relname
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relkind = 'r'
      AND c.relrowsecurity
      AND c.relname NOT IN ('profiles', 'sms_otp_challenges', 'sms_otp_verified_sessions')
  LOOP
    EXECUTE format(
      'CREATE POLICY %I ON public.%I AS RESTRICTIVE FOR ALL TO authenticated USING (public.is_sms_otp_verified()) WITH CHECK (public.is_sms_otp_verified())',
      'sms_otp_gate',
      target_table
    );
  END LOOP;
END
$$;