
-- Replace the "always true" public insert policy with basic required-field validation
DROP POLICY "Anyone can submit an admission application" ON public.admission_applications;
CREATE POLICY "Anyone can submit an admission application" ON public.admission_applications
  FOR INSERT TO anon, authenticated
  WITH CHECK (char_length(btrim(student_name)) > 1 AND char_length(btrim(mobile)) >= 6);

-- has_role: remove the default PUBLIC execute; only signed-in users evaluate it (via RLS)
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
