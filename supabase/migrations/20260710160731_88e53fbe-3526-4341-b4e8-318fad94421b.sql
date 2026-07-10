-- Website images bucket: managers upload/manage; signed URLs allow public landing display.
CREATE POLICY "Managers upload website images"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'website' AND public.can_manage_people(auth.uid()));

CREATE POLICY "Managers update website images"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'website' AND public.can_manage_people(auth.uid()));

CREATE POLICY "Managers delete website images"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'website' AND public.can_manage_people(auth.uid()));

CREATE POLICY "Managers read website images"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'website' AND public.can_manage_people(auth.uid()));