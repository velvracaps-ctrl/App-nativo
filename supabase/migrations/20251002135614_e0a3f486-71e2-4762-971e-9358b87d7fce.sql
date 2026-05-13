-- Remover jogos duplicados, mantendo apenas o primeiro de cada grupo
WITH duplicates AS (
  SELECT 
    id,
    ROW_NUMBER() OVER (
      PARTITION BY home_team, away_team, league, match_date::date
      ORDER BY created_at ASC
    ) as rn
  FROM matches
)
DELETE FROM matches
WHERE id IN (
  SELECT id FROM duplicates WHERE rn > 1
);