CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read their own roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.protect_business_application_review()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.user_id IS DISTINCT FROM OLD.user_id THEN
    RAISE EXCEPTION 'Application ownership cannot be changed';
  END IF;
  IF NEW.status NOT IN ('pending', 'approved', 'rejected') THEN
    RAISE EXCEPTION 'Invalid application status';
  END IF;
  IF NEW.status IS DISTINCT FROM OLD.status
     AND NOT public.has_role((select auth.uid()), 'admin') THEN
    RAISE EXCEPTION 'Only administrators can review applications';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER protect_business_application_review
BEFORE UPDATE ON public.business_applications
FOR EACH ROW
EXECUTE FUNCTION public.protect_business_application_review();

DROP POLICY "Applicants read own application" ON public.business_applications;
DROP POLICY "Applicants edit own application" ON public.business_applications;

CREATE POLICY "Owners and admins read applications"
ON public.business_applications
FOR SELECT
TO authenticated
USING (
  user_id = (select auth.uid())
  OR (select public.has_role((select auth.uid()), 'admin'))
  OR (status = 'approved' AND business_type IN ('salon', 'freelancer'))
);

CREATE POLICY "Visitors read approved professionals"
ON public.business_applications
FOR SELECT
TO anon
USING (status = 'approved' AND business_type IN ('salon', 'freelancer'));

CREATE POLICY "Owners and admins edit applications"
ON public.business_applications
FOR UPDATE
TO authenticated
USING (
  user_id = (select auth.uid())
  OR (select public.has_role((select auth.uid()), 'admin'))
)
WITH CHECK (
  user_id = (select auth.uid())
  OR (select public.has_role((select auth.uid()), 'admin'))
);

REVOKE ALL ON TABLE public.business_applications FROM anon, authenticated;
GRANT SELECT (
  id, business_name, business_type, city, zip, services, bio,
  email, phone, website, instagram, status, created_at, updated_at
) ON public.business_applications TO anon, authenticated;
GRANT SELECT (user_id) ON public.business_applications TO authenticated;
GRANT INSERT (
  user_id, business_name, business_type, city, zip, services, bio,
  email, phone, website, instagram
) ON public.business_applications TO authenticated;
GRANT UPDATE (
  business_name, business_type, city, zip, services, bio,
  email, phone, website, instagram, status
) ON public.business_applications TO authenticated;
GRANT ALL ON public.business_applications TO service_role;

CREATE INDEX business_applications_approved_professionals_idx
ON public.business_applications (status, business_type, updated_at DESC);