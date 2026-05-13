
-- ===========================================
-- WORLD CUP 2026 - INNOVATIVE FEATURES
-- ===========================================

-- 1. TIME CAPSULE - Cápsula do Tempo
CREATE TABLE public.worldcup_time_capsules (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  champion_prediction_id UUID REFERENCES public.worldcup_teams(id),
  top_scorer_prediction TEXT,
  best_player_prediction TEXT,
  personal_message TEXT,
  photo_url TEXT,
  audio_url TEXT,
  expectations TEXT,
  mood_emoji TEXT,
  is_locked BOOLEAN DEFAULT true,
  unlock_date TIMESTAMP WITH TIME ZONE DEFAULT '2026-07-19 23:59:59+00', -- Final date
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  opened_at TIMESTAMP WITH TIME ZONE
);

-- 2. COLLECTIBLE CARDS - Cards Colecionáveis
CREATE TABLE public.worldcup_collectible_cards (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  match_id UUID REFERENCES public.worldcup_matches(id),
  card_type TEXT NOT NULL DEFAULT 'standard', -- standard, gold, legendary
  card_rarity TEXT NOT NULL DEFAULT 'common', -- common, rare, epic, legendary
  watched_live BOOLEAN DEFAULT false,
  watched_at_stadium BOOLEAN DEFAULT false,
  correct_prediction BOOLEAN DEFAULT false,
  exact_score BOOLEAN DEFAULT false,
  personal_note TEXT,
  mood_rating INTEGER CHECK (mood_rating >= 1 AND mood_rating <= 5),
  highlight_moment TEXT,
  card_image_url TEXT,
  xp_earned INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 3. PROPHET RANKING - Profeta da Copa
CREATE TABLE public.worldcup_prophet_rankings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  prophet_level TEXT DEFAULT 'novice', -- novice, apprentice, oracle, prophet, legend
  total_points INTEGER DEFAULT 0,
  accuracy_score DECIMAL(5,2) DEFAULT 0,
  streak_current INTEGER DEFAULT 0,
  streak_best INTEGER DEFAULT 0,
  group_stage_accuracy DECIMAL(5,2),
  knockout_accuracy DECIMAL(5,2),
  upset_predictions_correct INTEGER DEFAULT 0,
  early_predictions_bonus INTEGER DEFAULT 0,
  prophet_title TEXT,
  special_achievements JSONB DEFAULT '[]'::jsonb,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 4. FAN PULSE - Pulse da Torcida (sentiment analysis cache)
CREATE TABLE public.worldcup_fan_pulse (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  match_id UUID REFERENCES public.worldcup_matches(id),
  team_id UUID REFERENCES public.worldcup_teams(id),
  sentiment_score DECIMAL(5,2), -- -100 to 100
  excitement_level INTEGER CHECK (excitement_level >= 0 AND excitement_level <= 100),
  confidence_level INTEGER CHECK (confidence_level >= 0 AND confidence_level <= 100),
  trending_hashtags TEXT[],
  sample_posts JSONB,
  total_mentions INTEGER DEFAULT 0,
  positive_mentions INTEGER DEFAULT 0,
  negative_mentions INTEGER DEFAULT 0,
  neutral_mentions INTEGER DEFAULT 0,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 5. CHAIN BETS - Apostas em Cadeia
CREATE TABLE public.worldcup_chain_bets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  chain_name TEXT,
  matches JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array of match predictions
  current_multiplier DECIMAL(5,2) DEFAULT 1.0,
  max_multiplier_reached DECIMAL(5,2) DEFAULT 1.0,
  coins_wagered INTEGER DEFAULT 0,
  potential_payout INTEGER DEFAULT 0,
  actual_payout INTEGER,
  status TEXT DEFAULT 'active', -- active, won, lost, partial
  current_streak INTEGER DEFAULT 0,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 6. PRESENCE ACHIEVEMENTS - Achievements de Presença
CREATE TABLE public.worldcup_presence_achievements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  achievement_type TEXT NOT NULL, -- early_bird, night_owl, marathon, global_citizen, etc
  achievement_name TEXT NOT NULL,
  achievement_description TEXT,
  achievement_icon TEXT,
  match_id UUID REFERENCES public.worldcup_matches(id),
  earned_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  bonus_xp INTEGER DEFAULT 0,
  metadata JSONB DEFAULT '{}'::jsonb
);

-- 7. FAN MEETUPS - Encontros de Torcedores
CREATE TABLE public.worldcup_fan_meetups (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  organizer_id UUID NOT NULL,
  team_id UUID REFERENCES public.worldcup_teams(id),
  match_id UUID REFERENCES public.worldcup_matches(id),
  city TEXT NOT NULL,
  venue_name TEXT,
  venue_address TEXT,
  meetup_date TIMESTAMP WITH TIME ZONE NOT NULL,
  max_attendees INTEGER,
  current_attendees INTEGER DEFAULT 0,
  description TEXT,
  is_public BOOLEAN DEFAULT true,
  status TEXT DEFAULT 'active', -- active, cancelled, completed
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 8. MEETUP ATTENDEES
CREATE TABLE public.worldcup_meetup_attendees (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  meetup_id UUID REFERENCES public.worldcup_fan_meetups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  status TEXT DEFAULT 'confirmed', -- confirmed, maybe, cancelled
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(meetup_id, user_id)
);

-- 9. STADIUM ATMOSPHERE - Áudio/Ambiente do Estádio
CREATE TABLE public.worldcup_stadium_atmosphere (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  match_id UUID REFERENCES public.worldcup_matches(id),
  stadium_name TEXT,
  atmosphere_rating INTEGER CHECK (atmosphere_rating >= 1 AND atmosphere_rating <= 5),
  noise_level INTEGER CHECK (noise_level >= 0 AND noise_level <= 100),
  crowd_type TEXT, -- electric, tense, festive, quiet
  notable_chants TEXT[],
  audio_sample_url TEXT,
  user_reports INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.worldcup_time_capsules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.worldcup_collectible_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.worldcup_prophet_rankings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.worldcup_fan_pulse ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.worldcup_chain_bets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.worldcup_presence_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.worldcup_fan_meetups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.worldcup_meetup_attendees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.worldcup_stadium_atmosphere ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Time Capsules
CREATE POLICY "Users can view their own time capsules" ON public.worldcup_time_capsules
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own time capsules" ON public.worldcup_time_capsules
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own time capsules" ON public.worldcup_time_capsules
  FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies for Collectible Cards
CREATE POLICY "Users can view their own cards" ON public.worldcup_collectible_cards
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own cards" ON public.worldcup_collectible_cards
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own cards" ON public.worldcup_collectible_cards
  FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies for Prophet Rankings (public view, own update)
CREATE POLICY "Anyone can view prophet rankings" ON public.worldcup_prophet_rankings
  FOR SELECT USING (true);
CREATE POLICY "Users can manage their own ranking" ON public.worldcup_prophet_rankings
  FOR ALL USING (auth.uid() = user_id);

-- RLS Policies for Fan Pulse (public read)
CREATE POLICY "Anyone can view fan pulse" ON public.worldcup_fan_pulse
  FOR SELECT USING (true);

-- RLS Policies for Chain Bets
CREATE POLICY "Users can view their own chain bets" ON public.worldcup_chain_bets
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own chain bets" ON public.worldcup_chain_bets
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own chain bets" ON public.worldcup_chain_bets
  FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies for Presence Achievements
CREATE POLICY "Users can view their own achievements" ON public.worldcup_presence_achievements
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "System can insert achievements" ON public.worldcup_presence_achievements
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies for Fan Meetups (public view)
CREATE POLICY "Anyone can view public meetups" ON public.worldcup_fan_meetups
  FOR SELECT USING (is_public = true OR auth.uid() = organizer_id);
CREATE POLICY "Users can create meetups" ON public.worldcup_fan_meetups
  FOR INSERT WITH CHECK (auth.uid() = organizer_id);
CREATE POLICY "Organizers can update their meetups" ON public.worldcup_fan_meetups
  FOR UPDATE USING (auth.uid() = organizer_id);

-- RLS Policies for Meetup Attendees
CREATE POLICY "Anyone can view meetup attendees" ON public.worldcup_meetup_attendees
  FOR SELECT USING (true);
CREATE POLICY "Users can join meetups" ON public.worldcup_meetup_attendees
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their attendance" ON public.worldcup_meetup_attendees
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can leave meetups" ON public.worldcup_meetup_attendees
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for Stadium Atmosphere (public read)
CREATE POLICY "Anyone can view stadium atmosphere" ON public.worldcup_stadium_atmosphere
  FOR SELECT USING (true);

-- Function to calculate prophet level
CREATE OR REPLACE FUNCTION public.calculate_prophet_level(accuracy DECIMAL)
RETURNS TEXT AS $$
BEGIN
  IF accuracy >= 80 THEN RETURN 'legend';
  ELSIF accuracy >= 65 THEN RETURN 'prophet';
  ELSIF accuracy >= 50 THEN RETURN 'oracle';
  ELSIF accuracy >= 35 THEN RETURN 'apprentice';
  ELSE RETURN 'novice';
  END IF;
END;
$$ LANGUAGE plpgsql IMMUTABLE SET search_path = public;

-- Function to generate card rarity based on prediction accuracy
CREATE OR REPLACE FUNCTION public.determine_card_rarity(exact_score BOOLEAN, correct_prediction BOOLEAN, watched_live BOOLEAN)
RETURNS TEXT AS $$
BEGIN
  IF exact_score AND watched_live THEN RETURN 'legendary';
  ELSIF exact_score THEN RETURN 'epic';
  ELSIF correct_prediction AND watched_live THEN RETURN 'rare';
  ELSE RETURN 'common';
  END IF;
END;
$$ LANGUAGE plpgsql IMMUTABLE SET search_path = public;
