-- Add column to control name visibility preference
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS show_real_name boolean DEFAULT false;