-- Add validation columns to community_posts
ALTER TABLE public.community_posts 
ADD COLUMN IF NOT EXISTS validation_status text DEFAULT 'pending' CHECK (validation_status IN ('pending', 'correct', 'incorrect')),
ADD COLUMN IF NOT EXISTS validated_at timestamp with time zone;

-- Create index for faster validation queries
CREATE INDEX IF NOT EXISTS idx_community_posts_validation 
ON public.community_posts(match_id, validation_status) 
WHERE match_id IS NOT NULL AND validation_status = 'pending';