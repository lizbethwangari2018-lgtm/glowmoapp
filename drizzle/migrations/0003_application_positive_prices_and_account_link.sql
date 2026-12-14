ALTER TABLE public.business_applications ADD CONSTRAINT business_applications_profile_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;
CREATE FUNCTION public.require_positive_application_prices() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF EXISTS (SELECT 1 FROM jsonb_array_elements(NEW.services) service WHERE (service->>'starting_price')::numeric <= 0) THEN
  RAISE EXCEPTION 'Enter a starting price above 0.';
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER require_positive_application_prices BEFORE INSERT OR UPDATE ON public.business_applications FOR EACH ROW EXECUTE FUNCTION public.require_positive_application_prices();