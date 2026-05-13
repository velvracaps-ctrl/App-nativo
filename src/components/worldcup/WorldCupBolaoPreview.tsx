import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Link } from "react-router-dom";
import { useWorldCupChampionBet, useWorldCupTeams } from "@/hooks/useWorldCup";
import { useAuth } from "@/hooks/useAuth";
import { 
  WorldCupTrophyIcon, 
  WCCoinsIcon, 
  WCLockIcon, 
  WCChevronRightIcon, 
  WCLoaderIcon 
} from "@/components/icons";
import { FlagBadge } from "@/components/worldcup/FlagBadge";
interface BolaoData {
  selectedTeam: {
    name: string;
    flag: string;
    code: string;
  } | null;
  coinsWagered: number;
  odds: number;
  popularity: number;
  isLocked: boolean;
}

interface WorldCupBolaoPreviewProps {
  bolao?: BolaoData;
  onSelectChampion?: () => void;
}

export const WorldCupBolaoPreview = ({ bolao: propBolao, onSelectChampion }: WorldCupBolaoPreviewProps) => {
  const { user } = useAuth();
  const { data: championBet, isLoading } = useWorldCupChampionBet();
  const { data: teams } = useWorldCupTeams();

  // Calculate popularity — will be real data when Copa starts
  const calculatePopularity = (_teamCode?: string) => {
    // TODO: Aggregate from worldcup_champion_bets when Copa starts
    return 0;
  };

  // Use prop data if provided (preview mode), otherwise use real data
  const bolaoData: BolaoData = propBolao || (championBet && championBet.team
    ? {
        selectedTeam: {
          name: championBet.team.name,
          flag: championBet.team.flag_emoji,
          code: championBet.team.code,
        },
        coinsWagered: championBet.coins_wagered,
        odds: Number(championBet.odds_at_bet),
        popularity: calculatePopularity(championBet.team.code),
        isLocked: championBet.status === "locked",
      }
    : {
        selectedTeam: null,
        coinsWagered: 0,
        odds: 1,
        popularity: 0,
        isLocked: false,
      });

  const potentialWin = bolaoData.selectedTeam
    ? Math.round(bolaoData.coinsWagered * bolaoData.odds)
    : 0;

  if (isLoading) {
    return (
      <Card className="relative overflow-hidden p-4 pl-[14px] border-border/40 bg-gradient-to-br from-primary/[0.05] via-background to-background">
        <div className="absolute left-0 top-4 bottom-4 w-[2px] rounded-full bg-primary/60" />
        <div className="flex items-center justify-center py-8">
          <WCLoaderIcon className="h-6 w-6 text-primary" />
        </div>
      </Card>
    );
  }

  return (
    <Card className="relative overflow-hidden p-4 pl-[14px] border-border/40 bg-gradient-to-br from-primary/[0.05] via-background to-background">
      <div className="absolute left-0 top-4 bottom-4 w-[2px] rounded-full bg-primary/60" />
      <Link
        to="/copa-2026/bolao"
        aria-label="Abrir Bolão & Experiências"
        className="flex items-center justify-between mb-4 -m-1 p-1 rounded-md hover:bg-foreground/[0.03] transition-colors"
      >
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary/80">Campeão</p>
          <h3 className="mt-0.5 text-base font-bold text-foreground flex items-center gap-1.5">
            <WorldCupTrophyIcon className="h-4 w-4 text-primary" />
            Meu Bolão
          </h3>
        </div>
        {bolaoData.isLocked ? (
          <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground bg-card/50 px-2 py-0.5 rounded-full border border-border/30">
            <WCLockIcon className="h-3 w-3" />
            Fechado
          </div>
        ) : (
          <WCChevronRightIcon className="h-4 w-4 text-muted-foreground" />
        )}
      </Link>

      {bolaoData.selectedTeam ? (
        <div className="space-y-4">
          {/* Selected team */}
          <div className="flex items-center gap-3 p-3 bg-background/50 rounded-lg border border-border/40">
            <FlagBadge code={bolaoData.selectedTeam.code} emoji={bolaoData.selectedTeam.flag} size="lg" />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-foreground text-[14px] leading-tight truncate">{bolaoData.selectedTeam.name}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Meu campeão</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Odds</p>
              <p className="font-bold text-primary tabular-nums">{bolaoData.odds}x</p>
            </div>
          </div>

          {/* Wager info */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-background/30 rounded-lg border border-border/30">
              <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
                <WCCoinsIcon className="h-3 w-3" />
                Apostado
              </div>
              <p className="font-bold text-foreground tabular-nums">{bolaoData.coinsWagered.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-background/30 rounded-lg border border-border/30">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Ganho potencial</div>
              <p className="font-bold text-primary tabular-nums">{potentialWin.toLocaleString()}</p>
            </div>
          </div>

          {/* Popularity */}
          <div>
            <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-muted-foreground mb-2">
              <span>Popularidade</span>
              <span className="tabular-nums">{bolaoData.popularity}% escolheram</span>
            </div>
            <Progress value={bolaoData.popularity} className="h-1.5" />
          </div>
        </div>
      ) : (
        <div className="text-center py-6">
          <div className="w-14 h-14 mx-auto mb-3 rounded-md bg-muted/40 border border-border/40 flex items-center justify-center">
            <WorldCupTrophyIcon className="h-7 w-7 text-primary/70" />
          </div>
          <p className="text-sm text-muted-foreground mb-4">Escolha seu campeão</p>
          {user ? (
            <Button onClick={onSelectChampion} className="gap-1">
              Fazer Palpite
              <WCChevronRightIcon className="h-4 w-4" />
            </Button>
          ) : (
            <Button variant="outline" onClick={() => window.location.href = "/auth"}>
              Faça login para participar
            </Button>
          )}
        </div>
      )}
    </Card>
  );
};
