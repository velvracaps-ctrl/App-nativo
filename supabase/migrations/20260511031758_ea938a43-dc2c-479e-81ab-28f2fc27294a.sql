
-- Normalização automática de status de partidas.
-- Garante que qualquer escrita (sync da API-Football, edge functions, admin)
-- grave SEMPRE em forma canônica: upcoming | live | finished | postponed | cancelled.

CREATE OR REPLACE FUNCTION public.normalize_match_status(raw text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $$
DECLARE
  v text;
  u text;
BEGIN
  IF raw IS NULL THEN RETURN 'upcoming'; END IF;
  v := btrim(raw);
  IF v = '' THEN RETURN 'upcoming'; END IF;
  u := upper(v);

  -- API-Football codes
  IF u IN ('LIVE','1H','2H','HT','ET','BT','P','INT') THEN RETURN 'live'; END IF;
  IF u IN ('NS','TBD') THEN RETURN 'upcoming'; END IF;
  IF u IN ('FT','AET','PEN','AWD','WO') THEN RETURN 'finished'; END IF;
  IF u IN ('PST','SUSP') THEN RETURN 'postponed'; END IF;
  IF u IN ('CANC','ABD') THEN RETURN 'cancelled'; END IF;

  -- Já em canônico / variações comuns
  v := lower(v);
  IF v IN ('live') THEN RETURN 'live'; END IF;
  IF v IN ('upcoming','scheduled') THEN RETURN 'upcoming'; END IF;
  IF v IN ('finished','ended','ft') THEN RETURN 'finished'; END IF;
  IF v IN ('postponed') THEN RETURN 'postponed'; END IF;
  IF v IN ('cancelled','canceled') THEN RETURN 'cancelled'; END IF;

  RETURN v;
END;
$$;

CREATE OR REPLACE FUNCTION public.matches_normalize_status_trigger()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.status := public.normalize_match_status(NEW.status);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_matches_normalize_status ON public.matches;
CREATE TRIGGER trg_matches_normalize_status
BEFORE INSERT OR UPDATE OF status ON public.matches
FOR EACH ROW
EXECUTE FUNCTION public.matches_normalize_status_trigger();

-- Backfill defensivo: força tudo que estiver fora do padrão a virar canônico.
UPDATE public.matches
SET status = public.normalize_match_status(status)
WHERE status IS DISTINCT FROM public.normalize_match_status(status);

-- Índice para acelerar filtros por status (Elite consulta muito).
CREATE INDEX IF NOT EXISTS idx_matches_status ON public.matches (status);
CREATE INDEX IF NOT EXISTS idx_matches_status_date ON public.matches (status, match_date);
