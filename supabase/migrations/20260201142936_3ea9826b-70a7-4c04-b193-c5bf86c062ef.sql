-- Tabela para armazenar predições AI para jogos da Copa 2026
CREATE TABLE public.worldcup_ai_predictions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  match_id UUID NOT NULL REFERENCES public.worldcup_matches(id) ON DELETE CASCADE,
  
  -- Resultado 1X2
  home_win_probability NUMERIC(5,4) NOT NULL DEFAULT 0,
  draw_probability NUMERIC(5,4) NOT NULL DEFAULT 0,
  away_win_probability NUMERIC(5,4) NOT NULL DEFAULT 0,
  
  -- Over/Under Gols
  over_15_probability NUMERIC(5,4),
  over_25_probability NUMERIC(5,4),
  under_25_probability NUMERIC(5,4),
  
  -- Ambas Marcam
  btts_yes_probability NUMERIC(5,4),
  btts_no_probability NUMERIC(5,4),
  
  -- Palpite principal recomendado
  recommended_bet TEXT NOT NULL,
  recommended_bet_probability NUMERIC(5,4) NOT NULL,
  recommended_bet_odds NUMERIC(5,2),
  
  -- Análise e contexto
  confidence_level TEXT NOT NULL DEFAULT 'medium' CHECK (confidence_level IN ('low', 'medium', 'high', 'very_high')),
  analysis_summary TEXT,
  key_factors JSONB DEFAULT '[]'::jsonb,
  
  -- Resultado e validação
  was_correct BOOLEAN,
  validated_at TIMESTAMPTZ,
  
  -- Metadados
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  -- Apenas uma predição por jogo
  UNIQUE(match_id)
);

-- Enable RLS
ALTER TABLE public.worldcup_ai_predictions ENABLE ROW LEVEL SECURITY;

-- Permitir leitura pública (todos podem ver as predições AI)
CREATE POLICY "Anyone can view AI predictions"
ON public.worldcup_ai_predictions
FOR SELECT
USING (true);

-- Apenas sistema pode inserir/atualizar (via service role)
CREATE POLICY "Service role can manage AI predictions"
ON public.worldcup_ai_predictions
FOR ALL
USING (auth.role() = 'service_role')
WITH CHECK (auth.role() = 'service_role');

-- Index para busca por jogo
CREATE INDEX idx_worldcup_ai_predictions_match ON public.worldcup_ai_predictions(match_id);
CREATE INDEX idx_worldcup_ai_predictions_confidence ON public.worldcup_ai_predictions(confidence_level);

-- Trigger para atualizar updated_at
CREATE TRIGGER update_worldcup_ai_predictions_updated_at
BEFORE UPDATE ON public.worldcup_ai_predictions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger para validar predições quando jogo termina
CREATE OR REPLACE FUNCTION public.validate_worldcup_ai_prediction()
RETURNS TRIGGER AS $$
DECLARE
  pred_record RECORD;
  home_won BOOLEAN;
  away_won BOOLEAN;
  was_draw BOOLEAN;
  total_goals INT;
  both_scored BOOLEAN;
  prediction_correct BOOLEAN;
BEGIN
  -- Só processa quando status muda para 'finished'
  IF NEW.status = 'finished' AND OLD.status != 'finished' THEN
    -- Buscar predição AI para este jogo
    SELECT * INTO pred_record FROM public.worldcup_ai_predictions WHERE match_id = NEW.id;
    
    IF FOUND THEN
      -- Calcular resultado
      home_won := NEW.home_score > NEW.away_score;
      away_won := NEW.away_score > NEW.home_score;
      was_draw := NEW.home_score = NEW.away_score;
      total_goals := COALESCE(NEW.home_score, 0) + COALESCE(NEW.away_score, 0);
      both_scored := NEW.home_score > 0 AND NEW.away_score > 0;
      
      -- Validar palpite recomendado
      prediction_correct := FALSE;
      
      CASE 
        WHEN pred_record.recommended_bet = 'Vitória Casa' THEN prediction_correct := home_won;
        WHEN pred_record.recommended_bet = 'Empate' THEN prediction_correct := was_draw;
        WHEN pred_record.recommended_bet = 'Vitória Fora' THEN prediction_correct := away_won;
        WHEN pred_record.recommended_bet = 'Mais de 1.5 Gols' THEN prediction_correct := total_goals > 1;
        WHEN pred_record.recommended_bet = 'Mais de 2.5 Gols' THEN prediction_correct := total_goals > 2;
        WHEN pred_record.recommended_bet = 'Menos de 2.5 Gols' THEN prediction_correct := total_goals < 3;
        WHEN pred_record.recommended_bet = 'Ambas Marcam Sim' THEN prediction_correct := both_scored;
        WHEN pred_record.recommended_bet = 'Ambas Marcam Não' THEN prediction_correct := NOT both_scored;
        ELSE prediction_correct := FALSE;
      END CASE;
      
      -- Atualizar predição com resultado
      UPDATE public.worldcup_ai_predictions
      SET 
        was_correct = prediction_correct,
        validated_at = now(),
        updated_at = now()
      WHERE id = pred_record.id;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Trigger na tabela de jogos
CREATE TRIGGER validate_worldcup_ai_on_finish
AFTER UPDATE ON public.worldcup_matches
FOR EACH ROW
EXECUTE FUNCTION public.validate_worldcup_ai_prediction();

-- Habilitar realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.worldcup_ai_predictions;