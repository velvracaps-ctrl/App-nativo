import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link } from "react-router-dom";
import { useWorldCupLeaderboard, useWorldCupUserRanking } from "@/hooks/useWorldCup";
import { 
  WorldCupTrophyIcon, 
  WCMedalIcon, 
  WCChevronRightIcon, 
  WCTrendUpIcon, 
  WCTrendDownIcon, 
  WCLoaderIcon 
} from "@/components/icons";
import { useAuth } from "@/hooks/useAuth";

interface LeaderboardEntry {
  rank: number;
  previousRank?: number;
  user: {
    id: string;
    name: string;
    avatar?: string;
  };
  points: number;
  accuracy: number;
  predictions: number;
  isCurrentUser?: boolean;
}

interface WorldCupLeaderboardPreviewProps {
  entries?: LeaderboardEntry[];
  currentUserEntry?: LeaderboardEntry;
}

const getRankIcon = (rank: number) => {
  switch (rank) {
    case 1:
      return <WorldCupTrophyIcon className="h-4 w-4 text-amber-500" />;
    case 2:
      return <WCMedalIcon className="h-4 w-4 text-gray-400" />;
    case 3:
      return <WCMedalIcon className="h-4 w-4 text-amber-600" />;
    default:
      return null;
  }
};

const getRankTrend = (current: number, previous?: number) => {
  if (!previous) return null;
  if (current < previous) {
    return <WCTrendUpIcon className="h-3 w-3 text-primary" />;
  } else if (current > previous) {
    return <WCTrendDownIcon className="h-3 w-3 text-destructive" />;
  }
  return null;
};

export const WorldCupLeaderboardPreview = ({
  entries: propEntries,
  currentUserEntry: propCurrentUser,
}: WorldCupLeaderboardPreviewProps) => {
  const { user } = useAuth();
  const { data: leaderboard, isLoading } = useWorldCupLeaderboard(5);
  const { data: userRanking } = useWorldCupUserRanking();

  // Convert DB leaderboard to display format
  const convertLeaderboard = (): LeaderboardEntry[] => {
    if (!leaderboard) return [];

    return leaderboard.map((entry: any, index: number) => ({
      rank: index + 1,
      user: {
        id: entry.user_id,
        name: entry.profile?.full_name || entry.profile?.username || `Anônimo`,
        avatar: entry.profile?.avatar_url || undefined,
      },
      points: entry.total_points,
      accuracy: entry.accuracy_rate,
      predictions: entry.total_predictions,
      isCurrentUser: entry.user_id === user?.id,
    }));
  };

  const entries = propEntries || convertLeaderboard();

  // Generate current user entry if they're not in top entries
  const currentUserEntry =
    propCurrentUser ||
    (userRanking && !entries.find((e) => e.user.id === user?.id)
      ? {
          rank: userRanking.current_rank || 99,
          user: { id: user?.id || "", name: "Você" },
          points: userRanking.total_points,
          accuracy: userRanking.accuracy_rate,
          predictions: userRanking.total_predictions,
          isCurrentUser: true,
        }
      : undefined);

  if (isLoading) {
    return (
      <Card className="overflow-hidden">
        <div className="p-4 border-b border-border/50 flex items-center gap-2">
          <WorldCupTrophyIcon className="h-5 w-5 text-amber-500" />
          <WCLoaderIcon className="h-4 w-4" />
        </div>
        <div className="p-4 space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-12 bg-muted/30 rounded animate-pulse" />
          ))}
        </div>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="p-4 border-b border-border/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <WorldCupTrophyIcon className="h-5 w-5 text-amber-500" />
          <h3 className="font-semibold text-foreground">Ranking Copa 2026</h3>
        </div>
        <Button asChild variant="ghost" size="sm" className="text-primary">
          <Link to="/copa-2026?tab=social">
            Ver todos
            <WCChevronRightIcon className="h-4 w-4 ml-1" />
          </Link>
        </Button>
      </div>

      <div className="divide-y divide-border/50">
        {entries.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            <WorldCupTrophyIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>Nenhum participante ainda</p>
            <p className="text-sm">Seja o primeiro a fazer palpites!</p>
          </div>
        ) : (
          entries.map((entry) => (
            <div
              key={entry.user.id}
              className={`
                flex items-center gap-3 p-3
                ${entry.rank <= 3 ? "bg-amber-500/5" : ""}
                ${entry.isCurrentUser ? "bg-primary/5" : ""}
              `}
            >
              {/* Rank */}
              <div className="w-8 flex items-center justify-center">
                {getRankIcon(entry.rank) || (
                  <span className="text-sm font-bold text-muted-foreground">
                    {entry.rank}
                  </span>
                )}
              </div>

              {/* User */}
              <Avatar className="h-8 w-8">
                <AvatarImage src={entry.user.avatar} />
                <AvatarFallback className="text-xs">
                  {entry.user.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground text-sm truncate">
                  {entry.user.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {entry.accuracy}% precisão
                </p>
              </div>

              {/* Trend */}
              <div className="flex items-center gap-1">
                {getRankTrend(entry.rank, entry.previousRank)}
              </div>

              {/* Points */}
              <div className="text-right">
                <p className="font-bold text-foreground">{entry.points.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">pts</p>
              </div>
            </div>
          ))
        )}

        {/* Current user (if not in top) */}
        {currentUserEntry && currentUserEntry.rank > entries.length && (
          <>
            <div className="py-2 text-center">
              <span className="text-xs text-muted-foreground">• • •</span>
            </div>
            <div className="flex items-center gap-3 p-3 bg-primary/5 border-l-2 border-primary">
              <div className="w-8 flex items-center justify-center">
                <span className="text-sm font-bold text-primary">
                  {currentUserEntry.rank}
                </span>
              </div>

              <Avatar className="h-8 w-8 ring-2 ring-primary">
                <AvatarImage src={currentUserEntry.user.avatar} />
                <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                  EU
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0">
                <p className="font-medium text-primary text-sm">
                  {currentUserEntry.user.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {currentUserEntry.accuracy}% precisão
                </p>
              </div>

              <div className="flex items-center gap-1">
                {getRankTrend(currentUserEntry.rank, currentUserEntry.previousRank)}
              </div>

              <div className="text-right">
                <p className="font-bold text-primary">{currentUserEntry.points.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">pts</p>
              </div>
            </div>
          </>
        )}
      </div>
    </Card>
  );
};
