-- Remove a constraint antiga e adiciona uma nova com os tipos de requisitos expandidos
ALTER TABLE public.badges DROP CONSTRAINT IF EXISTS valid_requirement_type;

ALTER TABLE public.badges ADD CONSTRAINT valid_requirement_type CHECK (
  requirement_type IN (
    'bets_total', 'bets_count', 'wins_count', 'win_streak', 'favorites_count', 
    'matches_viewed', 'roi', 'chat_messages', 'win_rate', 'profit',
    'community_predictions', 'community_accuracy_60', 'community_accuracy_70', 
    'community_accuracy_80', 'community_likes_received', 'community_comments_received'
  )
);

-- Inserir badges de precisão para tipsters da comunidade
INSERT INTO public.badges (name, description, icon, requirement_type, requirement_value) VALUES 
('Tipster Iniciante', '5 palpites validados na comunidade', '📝', 'community_predictions', 5),
('Tipster Ativo', '15 palpites validados na comunidade', '📊', 'community_predictions', 15),
('Tipster Expert', '30 palpites validados na comunidade', '🎓', 'community_predictions', 30),
('Tipster Preciso', '60%+ de precisão com 10+ palpites', '🎯', 'community_accuracy_60', 10),
('Tipster Certeiro', '70%+ de precisão com 10+ palpites', '💎', 'community_accuracy_70', 10),
('Tipster Lendário', '80%+ de precisão com 15+ palpites', '👑', 'community_accuracy_80', 15),
('Estrela da Comunidade', '50+ curtidas em seus palpites', '⭐', 'community_likes_received', 50),
('Voz da Comunidade', '20+ comentários em seus palpites', '💬', 'community_comments_received', 20)
ON CONFLICT DO NOTHING;