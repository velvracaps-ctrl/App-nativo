import React from 'react';
import { Card } from '@/components/ui/card';
import { UsersIcon } from '@/components/icons';
import { cn } from '@/lib/utils';
import { Battle } from '@/hooks/useBattles';
import BattleCard from './BattleCard';
import { Skeleton } from '@/components/ui/skeleton';

// Local icon definition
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

interface OpenChallengesProps {
  challenges: Battle[];
  loading?: boolean;
  onAccept: (battleId: string, prediction: string) => void;
  isAccepting?: boolean;
}

const OpenChallenges: React.FC<OpenChallengesProps> = ({
  challenges,
  loading,
  onAccept,
  isAccepting
}) => {
  if (loading) {
    return (
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <SwordsIcon className="text-primary" size={20} />
          Desafios Abertos
        </h3>
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <SwordsIcon className="text-primary" size={20} />
        Desafios Abertos
        {challenges.length > 0 && (
          <span className="ml-auto text-sm font-normal text-muted-foreground">
            {challenges.length} disponíveis
          </span>
        )}
      </h3>
      
      {challenges.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <UsersIcon className="mx-auto mb-3 opacity-30" size={48} />
          <p>Nenhum desafio aberto no momento</p>
          <p className="text-sm">Crie um desafio para começar!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {challenges.map((challenge) => (
            <BattleCard
              key={challenge.id}
              battle={challenge}
              onAccept={onAccept}
              isAccepting={isAccepting}
            />
          ))}
        </div>
      )}
    </Card>
  );
};

export default OpenChallenges;
