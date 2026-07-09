
-- handle_new_user is a signup trigger only; must never be callable via the API
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
-- has_role is only needed inside RLS for signed-in users; anon never evaluates it
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM anon;
