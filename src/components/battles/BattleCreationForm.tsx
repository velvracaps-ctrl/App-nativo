import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FlameIcon, ZapIcon, UsersIcon, SearchIcon } from "@/components/icons";
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useBattles } from '@/hooks/useBattles';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

interface Match {
  id: string;
  home_team: string;
  away_team: string;
  match_date: string;
  league: string;
}

interface UserProfile {
  id: string;
  full_name: string | null;
  email: string;
}

const BattleCreationForm = () => {
  const { createBattle } = useBattles();
  const [opponentSearch, setOpponentSearch] = useState('');
  const [selectedOpponent, setSelectedOpponent] = useState<UserProfile | null>(null);
  const [selectedMatch, setSelectedMatch] = useState<string>('');
  const [prediction, setPrediction] = useState('');
  const [stakeAmount, setStakeAmount] = useState('100');
  const [showUserSearch, setShowUserSearch] = useState(false);

  // Fetch upcoming matches
  const { data: matches = [] } = useQuery({
    queryKey: ['upcoming-matches-battles'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('matches')
        .select('id, home_team, away_team, match_date, league')
        .eq('status', 'upcoming')
        .gte('match_date', new Date().toISOString())
        .order('match_date', { ascending: true })
        .limit(20);
      
      if (error) throw error;
      return (data || []) as Match[];
    },
  });

  // Search users
  const { data: searchResults = [] } = useQuery({
    queryKey: ['user-search', opponentSearch],
    queryFn: async () => {
      if (opponentSearch.length < 2) return [];
      
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .or(`full_name.ilike.%${opponentSearch}%,email.ilike.%${opponentSearch}%`)
        .limit(5);
      
      if (error) throw error;
      return (data || []) as UserProfile[];
    },
    enabled: opponentSearch.length >= 2,
  });

  const handleCreateBattle = () => {
    if (!prediction.trim()) return;
    
    createBattle.mutate({
      opponent_id: selectedOpponent?.id,
      match_id: selectedMatch || undefined,
      challenger_prediction: prediction,
      stake_amount: parseFloat(stakeAmount) || 100
    }, {
      onSuccess: () => {
        setPrediction('');
        setStakeAmount('100');
        setSelectedOpponent(null);
        setSelectedMatch('');
        setOpponentSearch('');
      }
    });
  };

  const selectedMatchInfo = matches.find(m => m.id === selectedMatch);

  return (
    <Card className="p-6">
      <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
        <FlameIcon className="h-6 w-6 text-accent" />
        Criar Batalha
      </h3>
      
      <div className="space-y-4">
        {/* Opponent Search */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Oponente (opcional)</label>
          <div className="relative">
            <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input 
              placeholder="Buscar por nome ou email..."
              value={opponentSearch}
              onChange={(e) => {
                setOpponentSearch(e.target.value);
                setShowUserSearch(true);
              }}
              onFocus={() => setShowUserSearch(true)}
              className="pl-10"
            />
            
            {showUserSearch && searchResults.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-popover border rounded-lg shadow-lg max-h-48 overflow-auto">
                {searchResults.map((user) => (
                  <button
                    key={user.id}
                    className="w-full p-3 flex items-center gap-3 hover:bg-muted/50 transition-colors text-left"
                    onClick={() => {
                      setSelectedOpponent(user);
                      setOpponentSearch(user.full_name || user.email.split('@')[0]);
                      setShowUserSearch(false);
                    }}
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>
                        {(user.full_name || user.email)[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-sm">
                        {user.full_name || user.email.split('@')[0]}
                      </p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
          
          {selectedOpponent && (
            <div className="flex items-center gap-2 p-2 bg-primary/10 rounded-lg">
              <Avatar className="h-6 w-6">
                <AvatarFallback className="text-xs">
                  {(selectedOpponent.full_name || selectedOpponent.email)[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium">
                {selectedOpponent.full_name || selectedOpponent.email.split('@')[0]}
              </span>
              <Button 
                variant="ghost" 
                size="sm" 
                className="ml-auto h-6 px-2"
                onClick={() => {
                  setSelectedOpponent(null);
                  setOpponentSearch('');
                }}
              >
                ✕
              </Button>
            </div>
          )}
          
          {!selectedOpponent && (
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <UsersIcon size={12} />
              Deixe vazio para desafio aberto (qualquer um pode aceitar)
            </p>
          )}
        </div>

        {/* Match Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Partida</label>
          <Select value={selectedMatch} onValueChange={setSelectedMatch}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione uma partida..." />
            </SelectTrigger>
            <SelectContent>
              {matches.map((match) => (
                <SelectItem key={match.id} value={match.id}>
                  <div className="flex flex-col">
                    <span>{match.home_team} vs {match.away_team}</span>
                    <span className="text-xs text-muted-foreground">
                      {match.league} • {new Date(match.match_date).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {selectedMatchInfo && (
            <Badge variant="secondary" className="mt-1">
              {selectedMatchInfo.home_team} vs {selectedMatchInfo.away_team}
            </Badge>
          )}
        </div>

        {/* Prediction */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Sua Previsão *</label>
          <Textarea 
            placeholder="Ex: Vitória do time da casa, Over 2.5 gols, Ambas marcam..."
            value={prediction}
            onChange={(e) => setPrediction(e.target.value)}
            rows={2}
          />
        </div>

        {/* Stake Amount */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Valor em Jogo (moedas virtuais)</label>
          <div className="flex gap-2">
            {[50, 100, 200, 500].map((amount) => (
              <Button
                key={amount}
                variant={stakeAmount === String(amount) ? "default" : "outline"}
                size="sm"
                onClick={() => setStakeAmount(String(amount))}
              >
                {amount}
              </Button>
            ))}
            <Input
              type="number"
              value={stakeAmount}
              onChange={(e) => setStakeAmount(e.target.value)}
              className="w-24"
              min="10"
              max="10000"
            />
          </div>
        </div>

        <Button 
          className="w-full gap-2" 
          onClick={handleCreateBattle}
          disabled={!prediction.trim() || createBattle.isPending}
        >
          <ZapIcon size={20} />
          {createBattle.isPending ? 'Criando...' : 'Enviar Desafio'}
        </Button>
      </div>
    </Card>
  );
};

export default BattleCreationForm;
