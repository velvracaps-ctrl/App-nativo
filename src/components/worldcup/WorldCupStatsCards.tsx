import { Card } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { useWorldCupUserStats } from "@/hooks/useWorldCup";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  WCCrownIcon, 
  WCTargetIcon, 
  WCAwardIcon, 
  WCTrendUpIcon 
} from "@/components/icons/WorldCupIcons";

interface StatsData {
  ranking: number | null;
  totalParticipants: number;
  accuracy: number;
  predictions: number;
  badges: number;
  totalBadges: number;
  points: number;
}

interface WorldCupStatsCardsProps {
  stats?: StatsData;
  isLoading?: boolean;
}

export const WorldCupStatsCards = ({ stats: propStats, isLoading: propLoading }: WorldCupStatsCardsProps) => {
  const hookStats = useWorldCupUserStats();
  const stats = propStats || hookStats;
  const isLoading = propLoading !== undefined ? propLoading : false;

  const cards = [
    {
      icon: WCCrownIcon,
      label: "Ranking Copa",
      value: stats.ranking ? `#${stats.ranking}` : "-",
      subtext: `de ${stats.totalParticipants || "?"}`,
      color: "text-primary",
      bgColor: "bg-primary/10",
      to: "/copa-2026/ranking",
      aria: "Ver ranking completo da Copa",
    },
    {
      icon: WCTargetIcon,
      label: "Precisão",
      value: `${stats.accuracy}%`,
      subtext: `${stats.predictions} palpites`,
      color: "text-foreground/90",
      bgColor: "bg-muted/40",
      to: "/copa-2026/perfil-previsoes",
      aria: "Ver seu perfil de previsões",
    },
    {
      icon: WCAwardIcon,
      label: "Badges",
      value: `${stats.badges}/${stats.totalBadges}`,
      subtext: "conquistados",
      color: "text-foreground/90",
      bgColor: "bg-muted/40",
      to: "/copa-2026/badges",
      aria: "Ver suas badges da Copa",
    },
    {
      icon: WCTrendUpIcon,
      label: "Pontos",
      value: stats.points.toLocaleString(),
      subtext: "acumulados",
      color: "text-primary",
      bgColor: "bg-primary/10",
      to: "/copa-2026/perfil-previsoes",
      aria: "Ver seu desempenho na Copa",
    },
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-2.5">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-3 bg-card/50">
            <div className="flex items-start gap-2.5">
              <Skeleton className="h-8 w-8 rounded-lg" />
              <div className="space-y-1.5">
                <Skeleton className="h-3 w-14" />
                <Skeleton className="h-5 w-10" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2.5">
      {cards.map((card, index) => (
        <Link
          key={index}
          to={card.to}
          aria-label={card.aria}
          className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded-[var(--radius)]"
        >
          <Card className="relative overflow-hidden p-3 pl-[14px] bg-card/50 hover:bg-card/70 border-border/40 transition-colors active:scale-[0.98]">
            <div className="absolute left-0 top-3 bottom-3 w-[2px] rounded-full bg-primary/40" />
            <div className="flex items-start gap-2.5">
              <div className={`p-1.5 rounded-md border border-border/30 ${card.bgColor}`}>
                <card.icon className={`h-4 w-4 ${card.color}`} size={16} />
              </div>
              <div className="min-w-0">
                <p className="card-stat-label">{card.label}</p>
                <p className="card-stat-value text-foreground">{card.value}</p>
                <p className="card-stat-label">{card.subtext}</p>
              </div>
            </div>
          </Card>
        </Link>
      ))}
    </div>
  );
};
