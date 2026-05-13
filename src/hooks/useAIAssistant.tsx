import { useState, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useWorldCupMode } from '@/contexts/WorldCupModeContext';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export const useAIAssistant = () => {
  const { user } = useAuth();
  const { isWorldCupMode } = useWorldCupMode();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const sendMessage = useCallback(async (content: string, matchId?: string) => {
    if (!content.trim()) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: content.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.access_token) {
        toast.error('Você precisa estar logado para usar o assistente');
        setIsLoading(false);
        return;
      }

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-assistant`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            message: content,
            matchId,
            isWorldCupMode,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erro ao processar mensagem');
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('Sem resposta');

      const decoder = new TextDecoder();
      let assistantContent = '';
      const assistantId = crypto.randomUUID();

      setMessages(prev => [...prev, {
        id: assistantId,
        role: 'assistant',
        content: '',
        timestamp: new Date(),
      }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;

            try {
              const parsed = JSON.parse(data);
              const delta = parsed.choices?.[0]?.delta?.content;
              if (delta) {
                assistantContent += delta;
                setMessages(prev => 
                  prev.map(msg => 
                    msg.id === assistantId 
                      ? { ...msg, content: assistantContent }
                      : msg
                  )
                );
              }
            } catch {
              // Ignore parse errors for incomplete chunks
            }
          }
        }
      }

    } catch (error) {
      console.error('AI Assistant error:', error);
      toast.error(error instanceof Error ? error.message : 'Erro ao enviar mensagem');
      setMessages(prev => prev.filter(m => m.role !== 'assistant' || m.content));
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, isWorldCupMode]);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  // Quick actions mudam de acordo com o modo
  const quickActions = isWorldCupMode ? [
    { label: '🏆 Próximos jogos da Copa', message: 'Quais são os próximos jogos da Copa do Mundo 2026?' },
    { label: '🤖 Análise IA do jogo', message: 'Qual jogo tem a melhor análise de IA para apostar?' },
    { label: '📊 Meu ranking no bolão', message: 'Como estou no ranking do bolão da Copa? Quantos pontos tenho?' },
    { label: '🏅 Minhas conquistas Copa', message: 'Quais badges da Copa já ganhei e quais faltam?' },
  ] : [
    { label: '🎯 Melhores análises hoje', message: 'Quais são as melhores análises para hoje?' },
    { label: '📊 Minha performance', message: 'Como está minha performance? Analise meus acertos e erros.' },
    { label: '💡 Dica de estratégia', message: 'Me dê uma dica de estratégia para melhorar meus resultados' },
    { label: '🔥 Jogos ao vivo', message: 'Quais jogos ao vivo têm boas oportunidades agora?' },
  ];

  const troubleshootActions = isWorldCupMode ? [
    { label: '✈️ Guia de viagem', message: 'Me ajude com dicas de viagem para a Copa nos EUA, México e Canadá' },
    { label: '🏟️ Info do estádio', message: 'Quais estádios terão jogos? Me dê info de transporte e dicas' },
    { label: '💱 Câmbio e gorjetas', message: 'Como funciona o câmbio e gorjetas nos países-sede da Copa?' },
    { label: '🗣️ Frases úteis', message: 'Quais frases em inglês e espanhol preciso saber na Copa?' },
    { label: '📋 Checklist dia de jogo', message: 'O que levar e como me preparar para o dia do jogo na Copa?' },
    { label: '🆘 Emergências', message: 'Quais são os números de emergência e dicas de segurança nos países-sede?' },
  ] : [
    { label: '❓ Por que perdi?', message: 'Analise minhas últimas apostas perdidas e me explique o que deu errado' },
    { label: '📉 Recuperar banca', message: 'Estou com a banca negativa, como posso recuperar de forma segura?' },
    { label: '🎲 Mercado ideal', message: 'Qual mercado de apostas é mais adequado para o meu perfil?' },
    { label: '⚠️ Erros comuns', message: 'Quais são os erros mais comuns que iniciantes cometem em apostas?' },
    { label: '🧠 Gestão emocional', message: 'Como controlar as emoções e evitar apostas impulsivas?' },
    { label: '💰 Gestão de banca', message: 'Explique como fazer uma boa gestão de banca para apostas' },
  ];

  return {
    messages,
    isLoading,
    isOpen,
    setIsOpen,
    sendMessage,
    clearMessages,
    quickActions,
    troubleshootActions,
    isWorldCupMode,
  };
};
