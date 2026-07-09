
-- ============ ROLES ============
CREATE TYPE public.app_role AS ENUM (
  'super_admin', 'principal', 'teacher', 'accountant', 'office_staff', 'student', 'guardian'
);

CREATE TABLE public.profiles (
  id UUID NOT NULL PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

CREATE TABLE public.user_roles (
  id UUID NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

-- Admins can view all roles
CREATE POLICY "Admins can view all roles" ON public.user_roles FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'principal'));

-- helper: does any super_admin exist yet? (used to gate first-run setup)
CREATE OR REPLACE FUNCTION public.setup_complete()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'super_admin')
$$;
GRANT EXECUTE ON FUNCTION public.setup_complete() TO anon, authenticated;

-- ============ shared updated_at trigger ============
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

-- auto-create a profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone)
  VALUES (NEW.id, NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'phone')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ INSTITUTION SETTINGS (singleton, public info only) ============
CREATE TABLE public.institution_settings (
  id UUID NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_type TEXT NOT NULL DEFAULT 'school',
  name TEXT NOT NULL DEFAULT 'Smart Edu Manager',
  name_bn TEXT,
  slogan TEXT,
  slogan_bn TEXT,
  logo_url TEXT,
  eiin TEXT,
  address TEXT,
  address_bn TEXT,
  phone TEXT,
  hotline TEXT,
  whatsapp TEXT,
  email TEXT,
  website TEXT,
  academic_year TEXT,
  default_language TEXT NOT NULL DEFAULT 'bn',
  map_embed_url TEXT,
  landing_content JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.institution_settings TO anon, authenticated;
GRANT ALL ON public.institution_settings TO service_role;
ALTER TABLE public.institution_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view institution settings" ON public.institution_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins can update institution settings" ON public.institution_settings FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin')) WITH CHECK (public.has_role(auth.uid(), 'super_admin'));
CREATE TRIGGER update_institution_settings_updated_at BEFORE UPDATE ON public.institution_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ ONLINE ADMISSION APPLICATIONS ============
CREATE TABLE public.admission_applications (
  id UUID NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
  student_name TEXT NOT NULL,
  guardian_name TEXT,
  mobile TEXT NOT NULL,
  class_applied TEXT,
  gender TEXT,
  date_of_birth DATE,
  address TEXT,
  previous_institution TEXT,
  photo_url TEXT,
  document_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT INSERT ON public.admission_applications TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.admission_applications TO authenticated;
GRANT ALL ON public.admission_applications TO service_role;
ALTER TABLE public.admission_applications ENABLE ROW LEVEL SECURITY;
-- Anyone can submit an application (status forced to 'pending' by trigger below)
CREATE POLICY "Anyone can submit an admission application" ON public.admission_applications FOR INSERT TO anon, authenticated WITH CHECK (true);
-- Only staff can read/manage applications
CREATE POLICY "Staff can view applications" ON public.admission_applications FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'principal') OR public.has_role(auth.uid(), 'office_staff'));
CREATE POLICY "Staff can update applications" ON public.admission_applications FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'principal') OR public.has_role(auth.uid(), 'office_staff'))
  WITH CHECK (public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'principal') OR public.has_role(auth.uid(), 'office_staff'));
CREATE POLICY "Staff can delete applications" ON public.admission_applications FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'principal'));

-- force status to 'pending' on public insert to prevent tampering
CREATE OR REPLACE FUNCTION public.force_application_pending()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.status = 'pending'; NEW.admin_notes = NULL; RETURN NEW; END; $$;
CREATE TRIGGER force_admission_pending BEFORE INSERT ON public.admission_applications
  FOR EACH ROW EXECUTE FUNCTION public.force_application_pending();
CREATE TRIGGER update_admission_applications_updated_at BEFORE UPDATE ON public.admission_applications
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ NOTICES ============
CREATE TABLE public.notices (
  id UUID NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  title_bn TEXT,
  content TEXT,
  content_bn TEXT,
  category TEXT DEFAULT 'general',
  is_published BOOLEAN NOT NULL DEFAULT true,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.notices TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notices TO authenticated;
GRANT ALL ON public.notices TO service_role;
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view published notices" ON public.notices FOR SELECT TO anon, authenticated USING (is_published = true);
CREATE POLICY "Staff can view all notices" ON public.notices FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'principal') OR public.has_role(auth.uid(), 'teacher') OR public.has_role(auth.uid(), 'office_staff'));
CREATE POLICY "Staff can manage notices" ON public.notices FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'principal') OR public.has_role(auth.uid(), 'teacher'))
  WITH CHECK (public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'principal') OR public.has_role(auth.uid(), 'teacher'));
CREATE TRIGGER update_notices_updated_at BEFORE UPDATE ON public.notices
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- seed a single institution settings row
INSERT INTO public.institution_settings (name, name_bn, institution_type, hotline, whatsapp, default_language)
VALUES ('Smart Edu Manager', 'স্মার্ট এডু ম্যানেজার', 'school', '01612418485', '01612418485', 'bn');
