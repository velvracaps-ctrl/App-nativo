import { Card } from "@/components/ui/card";
import { useWorldCupMatches } from "@/hooks/useWorldCup";
import { WorldCupTrophyIcon, WCChevronRightIcon, WCCalendarIcon } from "@/components/icons";
import { FlagBadge } from "@/components/worldcup/FlagBadge";

interface BracketMatch {
  id: string;
  homeTeam: { name: string; flag: string; code: string; score?: number } | null;
  awayTeam: { name: string; flag: string; code: string; score?: number } | null;
  winner?: "home" | "away";
}

const BracketMatchCard = ({ match, stage }: { match: BracketMatch; stage: string }) => {
  const isFinal = stage === "final";
  
  return (
    <div className={`
      p-2 rounded-lg border bg-card/50 min-w-[140px]
      ${isFinal ? "border-primary/40 bg-primary/[0.05]" : "border-border/40"}
    `}>
      {match.homeTeam && match.awayTeam ? (
        <div className="space-y-1.5">
          <div className={`
            flex items-center justify-between gap-2 text-[12px]
            ${match.winner === "home" ? "font-semibold text-foreground" : "text-muted-foreground"}
          `}>
            <div className="flex items-center gap-1.5 min-w-0">
              <FlagBadge code={match.homeTeam.code} emoji={match.homeTeam.flag} size="sm" />
              <span className="hidden sm:inline truncate">{match.homeTeam.name}</span>
            </div>
            {match.homeTeam.score !== undefined && (
              <span className="tabular-nums font-bold">{match.homeTeam.score}</span>
            )}
          </div>
          <div className={`
            flex items-center justify-between gap-2 text-[12px]
            ${match.winner === "away" ? "font-semibold text-foreground" : "text-muted-foreground"}
          `}>
            <div className="flex items-center gap-1.5 min-w-0">
              <FlagBadge code={match.awayTeam.code} emoji={match.awayTeam.flag} size="sm" />
              <span className="hidden sm:inline truncate">{match.awayTeam.name}</span>
            </div>
            {match.awayTeam.score !== undefined && (
              <span className="tabular-nums font-bold">{match.awayTeam.score}</span>
            )}
          </div>
        </div>
      ) : (
        <div className="text-center py-2">
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
            {isFinal ? "Final" : "A definir"}
          </span>
        </div>
      )}
    </div>
  );
};

export const WorldCupBracketMini = () => {
  const { data: allMatches, isLoading } = useWorldCupMatches();

  // Build bracket from real data
  const stages = ["quarter", "semi", "final"] as const;
  const stageLabels: Record<string, string> = {
    quarter: "Quartas",
    semi: "Semis",
    final: "Final",
  };

  const getMatchesByStage = (stage: string) => {
    if (!allMatches) return [];
    return allMatches
      .filter((m) => m.stage === stage)
      .map((m) => ({
        id: m.id,
        homeTeam: m.home_team ? { name: m.home_team.name, flag: m.home_team.flag_emoji, code: m.home_team.code, score: m.home_score ?? undefined } : null,
        awayTeam: m.away_team ? { name: m.away_team.name, flag: m.away_team.flag_emoji, code: m.away_team.code, score: m.away_score ?? undefined } : null,
        winner: m.status === "finished" && m.home_score != null && m.away_score != null
          ? (m.home_score > m.away_score ? "home" : "away") as "home" | "away"
          : undefined,
      }));
  };

  const hasKnockoutMatches = allMatches?.some(m => ["round16", "quarter", "semi", "final"].includes(m.stage));

  if (isLoading) {
    return (
      <Card className="relative overflow-hidden p-4 pl-[14px] border-border/40 bg-gradient-to-br from-primary/[0.03] via-background to-background">
        <div className="absolute left-0 top-4 bottom-4 w-[2px] rounded-full bg-primary/50" />
        <div className="flex items-center gap-2 mb-4">
          <WorldCupTrophyIcon className="h-5 w-5 text-primary" />
          <div className="h-4 w-24 bg-muted/30 rounded animate-pulse" />
        </div>
        <div className="flex gap-2">
          {[1, 2, 3].map(i => <div key={i} className="flex-1 h-20 bg-muted/20 rounded-lg animate-pulse" />)}
        </div>
      </Card>
    );
  }

  return (
    <Card className="relative overflow-hidden p-4 pl-[14px] border-border/40 bg-gradient-to-br from-primary/[0.03] via-background to-background">
      <div className="absolute left-0 top-4 bottom-4 w-[2px] rounded-full bg-primary/50" />
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary/80">Eliminatórias</p>
          <h3 className="mt-0.5 text-base font-bold text-foreground flex items-center gap-1.5">
            <WorldCupTrophyIcon className="h-4 w-4 text-primary" />
            Chaveamento
          </h3>
        </div>
      </div>

      {!hasKnockoutMatches ? (
        <div className="text-center py-8">
          <WCCalendarIcon className="h-10 w-10 mx-auto text-muted-foreground/40 mb-3" size={40} />
          <p className="text-sm text-muted-foreground">Fase eliminatória ainda não definida</p>
          <p className="text-xs text-muted-foreground/60 mt-1">Disponível após a fase de grupos</p>
        </div>
      ) : (
        <div className="flex items-stretch gap-2 overflow-x-auto pb-2 -mx-1 px-1">
          {stages.map((stage, idx) => {
            const matches = getMatchesByStage(stage);
            if (matches.length === 0 && stage !== "final") return null;
            return (
              <div key={stage} className="flex items-stretch gap-2">
                {idx > 0 && (
                  <div className="flex items-center">
                    <WCChevronRightIcon className="h-4 w-4 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-shrink-0 space-y-2 self-center">
                  <p className={`text-[10px] text-center mb-2 font-semibold uppercase tracking-[0.16em] ${stage === "final" ? "text-primary" : "text-muted-foreground"}`}>
                    {stageLabels[stage]}
                  </p>
                  {matches.length > 0 ? (
                    matches.map((match) => (
                      <BracketMatchCard key={match.id} match={match} stage={stage} />
                    ))
                  ) : (
                    <div className="p-2 rounded-lg border border-border/30 bg-card/30 text-center">
                      <span className="text-xs text-muted-foreground">A definir</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};