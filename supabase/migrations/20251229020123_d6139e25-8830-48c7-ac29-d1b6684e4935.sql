-- Remove the SECURITY DEFINER view that was flagged
DROP VIEW IF EXISTS public.public_profiles;

-- Create a regular view without SECURITY DEFINER (will respect RLS)
CREATE OR REPLACE VIEW public.public_profiles 
WITH (security_invoker = on) AS
SELECT id, full_name, avatar_url
FROM public.profiles;

-- Grant select on the safe view
GRANT SELECT ON public.public_profiles TO authenticated;
GRANT SELECT ON public.public_profiles TO anon;