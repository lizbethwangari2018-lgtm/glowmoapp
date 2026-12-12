CREATE TABLE public.business_applications (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL UNIQUE,
 business_name text NOT NULL,
 business_type text NOT NULL,
 city text NOT NULL,
 zip text NOT NULL,
 services jsonb NOT NULL,
 bio text NOT NULL,
 email text NOT NULL,
 phone text NOT NULL DEFAULT '',
 website text NOT NULL DEFAULT '',
 instagram text NOT NULL DEFAULT '',
 status text NOT NULL DEFAULT 'pending',
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.business_applications TO authenticated;
GRANT INSERT (user_id, business_name, business_type, city, zip, services, bio, email, phone, website, instagram) ON public.business_applications TO authenticated;
GRANT UPDATE (business_name, business_type, city, zip, services, bio, email, phone, website, instagram) ON public.business_applications TO authenticated;
GRANT ALL ON public.business_applications TO service_role;
ALTER TABLE public.business_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Applicants read own application" ON public.business_applications FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Applicants submit own pending application" ON public.business_applications FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()) AND status = 'pending');
CREATE POLICY "Applicants edit own application" ON public.business_applications FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE FUNCTION public.validate_business_application() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE service jsonb;
BEGIN
 IF length(btrim(NEW.business_name)) NOT BETWEEN 1 AND 100 OR NEW.business_type NOT IN ('brand','salon','freelancer') OR length(btrim(NEW.city)) NOT BETWEEN 1 AND 100 OR NEW.zip !~ '^[0-9]{5}(-[0-9]{4})?$' OR length(btrim(NEW.bio)) NOT BETWEEN 1 AND 2000 THEN
  RAISE EXCEPTION 'Invalid business details';
 END IF;
 IF length(NEW.email) > 255 OR NEW.email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' OR length(NEW.phone) > 30 OR (NEW.phone <> '' AND NEW.phone !~ '^[0-9+().[:space:]-]{7,30}$') OR length(NEW.website) > 500 OR (NEW.website <> '' AND NEW.website !~ '^https?://[^[:space:]]+$') OR length(NEW.instagram) > 31 OR (NEW.instagram <> '' AND NEW.instagram !~ '^@?[A-Za-z0-9_.]{1,30}$') THEN
  RAISE EXCEPTION 'Invalid contact details';
 END IF;
 IF jsonb_typeof(NEW.services) IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'Services must be a list'; END IF;
 IF jsonb_array_length(NEW.services) NOT BETWEEN 1 AND 20 THEN RAISE EXCEPTION 'Add between 1 and 20 services'; END IF;
 FOR service IN SELECT value FROM jsonb_array_elements(NEW.services) LOOP
  IF jsonb_typeof(service) IS DISTINCT FROM 'object' OR jsonb_typeof(service->'name') IS DISTINCT FROM 'string' OR length(btrim(service->>'name')) NOT BETWEEN 1 AND 100 OR jsonb_typeof(service->'starting_price') IS DISTINCT FROM 'number' THEN RAISE EXCEPTION 'Invalid service'; END IF;
  IF (service->>'starting_price')::numeric < 0 OR (service->>'starting_price')::numeric > 100000 OR round((service->>'starting_price')::numeric, 2) <> (service->>'starting_price')::numeric THEN RAISE EXCEPTION 'Invalid starting price'; END IF;
 END LOOP;
 NEW.updated_at := now();
 RETURN NEW;
END $$;
CREATE TRIGGER validate_business_application BEFORE INSERT OR UPDATE ON public.business_applications FOR EACH ROW EXECUTE FUNCTION public.validate_business_application();