REVOKE ALL ON TABLE public.business_applications FROM anon, authenticated;
GRANT SELECT ON public.business_applications TO authenticated;
GRANT INSERT (user_id, business_name, business_type, city, zip, services, bio, email, phone, website, instagram) ON public.business_applications TO authenticated;
GRANT UPDATE (business_name, business_type, city, zip, services, bio, email, phone, website, instagram) ON public.business_applications TO authenticated;