-- Criar função para atualizar role baseado no product_id do Stripe
CREATE OR REPLACE FUNCTION public.update_user_role_from_stripe(
  _user_id uuid,
  _product_id text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _new_role app_role;
BEGIN
  -- Determinar role baseado no product_id
  CASE _product_id
    WHEN 'prod_TA4QSC6JElN9LW' THEN _new_role := 'premium';
    WHEN 'prod_TA4QuaXCJx3oGC' THEN _new_role := 'elite';
    ELSE _new_role := 'user';
  END CASE;

  -- Remover roles antigas (premium/elite) mas manter 'user'
  DELETE FROM public.user_roles 
  WHERE user_id = _user_id 
  AND role IN ('premium', 'elite');

  -- Adicionar nova role se não for 'user' (já existe por padrão)
  IF _new_role != 'user' THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (_user_id, _new_role)
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
END;
$$;

-- Criar alguns jogos de exemplo
INSERT INTO public.matches (home_team, away_team, league, match_date, status, home_team_logo, away_team_logo, venue)
VALUES 
  ('Flamengo', 'Palmeiras', 'Brasileirão Serie A', NOW() + INTERVAL '2 hours', 'upcoming', 'https://placehold.co/80x80/DC143C/FFFFFF/png?text=FLA', 'https://placehold.co/80x80/006437/FFFFFF/png?text=PAL', 'Maracanã - Rio de Janeiro'),
  ('Real Madrid', 'Barcelona', 'La Liga', NOW() + INTERVAL '4 hours', 'upcoming', 'https://placehold.co/80x80/FFFFFF/000000/png?text=RMA', 'https://placehold.co/80x80/004D98/DC143C/png?text=BAR', 'Santiago Bernabéu - Madrid'),
  ('Manchester City', 'Liverpool', 'Premier League', NOW() + INTERVAL '1 hour', 'upcoming', 'https://placehold.co/80x80/6CABDD/FFFFFF/png?text=MCI', 'https://placehold.co/80x80/C8102E/FFFFFF/png?text=LIV', 'Etihad Stadium - Manchester'),
  ('PSG', 'Olympique Marseille', 'Ligue 1', NOW() - INTERVAL '30 minutes', 'live', 'https://placehold.co/80x80/004170/FFFFFF/png?text=PSG', 'https://placehold.co/80x80/2FAEE0/FFFFFF/png?text=OM', 'Parc des Princes - Paris')
ON CONFLICT DO NOTHING;