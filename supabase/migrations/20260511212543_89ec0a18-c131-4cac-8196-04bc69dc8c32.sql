CREATE TABLE public.worldcup_favorite_tools (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  tool_slug TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, tool_slug)
);

CREATE INDEX idx_worldcup_favorite_tools_user ON public.worldcup_favorite_tools(user_id);

ALTER TABLE public.worldcup_favorite_tools ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own favorite tools"
ON public.worldcup_favorite_tools FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can add their own favorite tools"
ON public.worldcup_favorite_tools FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own favorite tools"
ON public.worldcup_favorite_tools FOR DELETE
USING (auth.uid() = user_id);