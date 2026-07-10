
-- Student documents metadata table
CREATE TABLE public.student_documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  doc_type TEXT NOT NULL DEFAULT 'other',
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  uploaded_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.student_documents TO authenticated;
GRANT ALL ON public.student_documents TO service_role;

ALTER TABLE public.student_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Managers manage student documents"
  ON public.student_documents FOR ALL TO authenticated
  USING (public.can_manage_people(auth.uid()))
  WITH CHECK (public.can_manage_people(auth.uid()));

CREATE POLICY "Students view own documents"
  ON public.student_documents FOR SELECT TO authenticated
  USING (public.is_my_student(student_id));

CREATE INDEX idx_student_documents_student ON public.student_documents(student_id);

-- Storage policies for private "photos" bucket
CREATE POLICY "Managers read photos"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'photos' AND public.can_manage_people(auth.uid()));

CREATE POLICY "Managers upload photos"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'photos' AND public.can_manage_people(auth.uid()));

CREATE POLICY "Managers update photos"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'photos' AND public.can_manage_people(auth.uid()));

CREATE POLICY "Managers delete photos"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'photos' AND public.can_manage_people(auth.uid()));

-- Storage policies for private "documents" bucket
CREATE POLICY "Managers read documents"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'documents' AND public.can_manage_people(auth.uid()));

CREATE POLICY "Managers upload documents"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'documents' AND public.can_manage_people(auth.uid()));

CREATE POLICY "Managers update documents"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'documents' AND public.can_manage_people(auth.uid()));

CREATE POLICY "Managers delete documents"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'documents' AND public.can_manage_people(auth.uid()));
