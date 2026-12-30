REVOKE ALL ON TABLE public.user_roles FROM anon, authenticated;
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
REVOKE ALL ON TABLE public.business_applications FROM anon, authenticated;
GRANT SELECT (id, business_name, business_type, city, zip, services, bio, email, phone, website, instagram, status, created_at, updated_at) ON public.business_applications TO anon, authenticated;
GRANT SELECT (user_id) ON public.business_applications TO authenticated;
GRANT INSERT (user_id, business_name, business_type, city, zip, services, bio, email, phone, website, instagram) ON public.business_applications TO authenticated;
GRANT UPDATE (business_name, business_type, city, zip, services, bio, email, phone, website, instagram, status) ON public.business_applications TO authenticated;
GRANT ALL ON public.business_applications TO service_role;