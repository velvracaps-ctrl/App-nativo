ALTER TABLE public.worldcup_teams
  ADD COLUMN IF NOT EXISTS logo_url text,
  ADD COLUMN IF NOT EXISTS api_team_id integer,
  ADD COLUMN IF NOT EXISTS country_en text,
  ADD COLUMN IF NOT EXISTS founded integer,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS worldcup_teams_api_team_id_idx ON public.worldcup_teams(api_team_id);