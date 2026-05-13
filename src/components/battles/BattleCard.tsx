import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { TrophyIcon, FlameIcon, ClockIcon, CheckIcon, CloseIcon } from '@/components/icons';
import { cn } from '@/lib/utils';
import { Battle } from '@/hooks/useBattles';
import { useAuth } from '@/hooks/useAuth';
import { useCommunityProfiles } from '@/hooks/useCommunityProfiles';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

// Local icon definitions
const CrownIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M2 17L4 7L8 11L12 4L16 11L20 7L22 17H2Z" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round"/>
    <path d="M4 20H20" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);

const SwordsIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M14.5 17.5L3 6V3H6L17.5 14.5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M13 19L19 13" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M16 16L21 21" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M9.5 17.5L21 6V3H18L6.5 14.5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M11 19L5 13" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M8 16L3 21" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);

interface BattleCardProps {
  battle: Battle;
  onAccept?: (battleId: string, prediction: string) => void;
  onCancel?: (battleId: string) => void;
  onRematch?: (opponentId: string) => void;
  isAccepting?: boolean;
  isCancelling?: boolean;
}

const BattleCard: React.FC<BattleCardProps> = ({
  battle,
  onAccept,
  onCancel,
  onRematch,
  isAccepting,
  isCancelling
}) => {
  const { user } = useAuth();
  const [acceptPrediction, setAcceptPrediction] = useState('');
  const [showAcceptForm, setShowAcceptForm] = useState(false);
  
  const userIds = [battle.challenger_id, battle.opponent_id].filter(Boolean) as string[];
  const { getDisplayName, getInitials, profiles } = useCommunityProfiles(userIds);

  // Fetch match info
  const { data: matchInfo } = useQuery({
    queryKey: ['match-info', battle.match_id],
    queryFn: async () => {
      if (!battle.match_id) return null;
      const { data } = await supabase
        .from('matches')
        .select('home_team, away_team, match_date, status')
        .eq('id', battle.match_id)
        .single();
      return data;
    },
    enabled: !!battle.match_id,
  });

  const isChallenger = user?.id === battle.challenger_id;
  const isOpponent = user?.id === battle.opponent_id;
  const isWinner = battle.winner_id === user?.id;
  const isLoser = battle.status === 'completed' && battle.winner_id && battle.winner_id !== user?.id;
  const canAccept = !isChallenger && battle.status === 'pending' && !battle.opponent_id;

  const timeAgo = formatDistanceToNow(new Date(battle.created_at), { 
    addSuffix: true, 
    locale: ptBR 
  });

  const handleAccept = () => {
    if (acceptPrediction.trim() && onAccept) {
      onAccept(battle.id, acceptPrediction);
      setShowAcceptForm(false);
      setAcceptPrediction('');
    }
  };

  const getStatusBadge = () => {
    switch (battle.status) {
      case 'active':
        return (
          <Badge variant="destructive" className="gap-1">
            <FlameIcon size={12} />
            Ao Vivo
          </Badge>
        );
      case 'pending':
        return (
          <Badge variant="secondary" className="gap-1">
            <ClockIcon size={12} />
            Aguardando
          </Badge>
        );
      case 'completed':
        if (isWinner) {
          return (
            <Badge className="bg-green-600 gap-1">
              <CrownIcon size={12} />
              Vitória
            </Badge>
          );
        } else if (isLoser) {
          return (
            <Badge variant="destructive" className="gap-1">
              <CloseIcon size={12} />
              Derrota
            </Badge>
          );
        }
        return <Badge variant="outline">Finalizado</Badge>;
      default:
        return <Badge variant="outline">{battle.status}</Badge>;
    }
  };

  const getCardStyle = () => {
    if (battle.status === 'active') {
      return 'border-orange-500/30 bg-gradient-to-r from-orange-500/5 to-red-500/5';
    }
    if (battle.status === 'completed' && isWinner) {
      return 'border-green-500/30 bg-gradient-to-r from-green-500/5 to-emerald-500/5';
    }
    if (battle.status === 'completed' && isLoser) {
      return 'border-red-500/30 bg-gradient-to-r from-red-500/5 to-rose-500/5';
    }
    return '';
  };

  return (
    <Card className={`p-6 ${getCardStyle()}`}>
      <div className="flex items-center justify-between mb-4">
        {getStatusBadge()}
        <span className="text-sm text-muted-foreground">{timeAgo}</span>
      </div>

      {battle.status === 'active' || battle.status === 'completed' ? (
        <>
          {/* VS Layout */}
          <div className="grid grid-cols-3 gap-4 items-center mb-4">
            {/* Challenger */}
            <div className="text-center">
              <Avatar className="h-12 w-12 mx-auto mb-2 ring-2 ring-primary/20">
                <AvatarFallback>
                  {getInitials(battle.challenger_id)}
                </AvatarFallback>
              </Avatar>
              <p className="team-name truncate">
                {isChallenger ? 'Você' : getDisplayName(battle.challenger_id)}
              </p>
              <Badge variant="outline" className="mt-1 text-xs">
                {battle.challenger_prediction}
              </Badge>
            </div>

            {/* Center */}
            <div className="text-center">
              <div className="bg-primary/10 rounded-full p-3 inline-block">
                {battle.status === 'completed' ? (
                  <TrophyIcon className="text-primary" size={24} />
                ) : (
                  <SwordsIcon className="text-primary" size={24} />
                )}
              </div>
              <p className="metric-lg mt-2">{battle.stake_amount}</p>
              <p className="card-stat-label">Em jogo</p>
            </div>

            {/* Opponent */}
            <div className="text-center">
              <Avatar className="h-12 w-12 mx-auto mb-2 ring-2 ring-primary/20">
                <AvatarFallback>
                  {battle.opponent_id ? getInitials(battle.opponent_id) : '?'}
                </AvatarFallback>
              </Avatar>
              <p className="team-name truncate">
                {battle.opponent_id 
                  ? (isOpponent ? 'Você' : getDisplayName(battle.opponent_id))
                  : 'Aguardando...'}
              </p>
              {battle.opponent_prediction && (
                <Badge variant="outline" className="mt-1 text-xs">
                  {battle.opponent_prediction}
                </Badge>
              )}
            </div>
          </div>

          <Separator className="my-4" />
          
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              {matchInfo 
                ? `${matchInfo.home_team} vs ${matchInfo.away_team}`
                : 'Partida não especificada'}
            </span>
            {battle.status === 'completed' && isWinner && (
              <span className="font-bold text-green-600">+{battle.stake_amount} ganhos</span>
            )}
            {battle.status === 'completed' && isLoser && (
              <span className="font-bold text-red-500">-{battle.stake_amount} perdidos</span>
            )}
          </div>

          {/* Actions */}
          {battle.status === 'completed' && battle.opponent_id && onRematch && (
            <Button 
              variant="ghost" 
              size="sm" 
              className="w-full mt-4"
              onClick={() => onRematch(isChallenger ? battle.opponent_id! : battle.challenger_id)}
            >
              Revanche
            </Button>
          )}
        </>
      ) : (
        <>
          {/* Pending Layout */}
          <div className="flex items-center gap-4">
            <Avatar className="h-12 w-12">
              <AvatarFallback>
                {getInitials(battle.challenger_id)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <p className="font-semibold">
                {isChallenger 
                  ? `Você ${battle.opponent_id ? `desafiou ${getDisplayName(battle.opponent_id)}` : 'criou um desafio aberto'}`
                  : `${getDisplayName(battle.challenger_id)} criou um desafio`}
              </p>
              <p className="text-sm text-muted-foreground">
                {matchInfo 
                  ? `${matchInfo.home_team} vs ${matchInfo.away_team}`
                  : 'Partida não especificada'} 
                {' - '}
                {battle.challenger_prediction}
              </p>
              <p className="text-sm font-medium mt-1">{battle.stake_amount} em jogo</p>
            </div>
            
            <div className="flex gap-2">
              {isChallenger && onCancel && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => onCancel(battle.id)}
                  disabled={isCancelling}
                >
                  Cancelar
                </Button>
              )}
              
              {canAccept && (
                <Button 
                  variant="default" 
                  size="sm"
                  onClick={() => setShowAcceptForm(true)}
                >
                  Aceitar
                </Button>
              )}
            </div>
          </div>

          {/* Accept Form */}
          {showAcceptForm && (
            <div className="mt-4 p-4 bg-muted/30 rounded-lg space-y-3">
              <p className="text-sm font-medium">Sua previsão para aceitar:</p>
              <Input
                placeholder="Digite sua previsão..."
                value={acceptPrediction}
                onChange={(e) => setAcceptPrediction(e.target.value)}
              />
              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  onClick={handleAccept}
                  disabled={!acceptPrediction.trim() || isAccepting}
                  className="gap-1"
                >
                  <CheckIcon size={16} />
                  {isAccepting ? 'Aceitando...' : 'Confirmar'}
                </Button>
                <Button 
                  size="sm" 
                  variant="ghost"
                  onClick={() => {
                    setShowAcceptForm(false);
                    setAcceptPrediction('');
                  }}
                >
                  Cancelar
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </Card>
  );
};

export default BattleCard;
