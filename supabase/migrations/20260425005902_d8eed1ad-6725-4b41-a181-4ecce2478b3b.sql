
DROP POLICY IF EXISTS "Service role can insert agent analysis" ON public.ai_agent_analysis;

-- Apenas admins via cliente; service_role já bypassa RLS automaticamente nas edge functions
CREATE POLICY "Admins can insert agent analysis"
  ON public.ai_agent_analysis FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
