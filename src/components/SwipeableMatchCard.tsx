import { useState } from "react";
import { MatchCard } from "./MatchCard";
import { HeartIcon, StarIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

interface SwipeableMatchCardProps {
  id: string;
  homeTeam: string;
  awayTeam: string;
  homeTeamLogo: string;
  awayTeamLogo: string;
  league: string;
  time: string;
  date: string;
  status: "live" | "upcoming" | "finished";
  predictions: {
    market: string;
    probability: number;
    trend: "up" | "down";
  }[];
  elapsed?: number | null;
  period?: string | null;
  homeScore?: number;
  awayScore?: number;
  goalsHome?: any[];
  goalsAway?: any[];
  cardsHome?: any[];
  cardsAway?: any[];
  onFavorite?: () => void;
  onRate?: () => void;
  isFavorite?: boolean;
}

export const SwipeableMatchCard = ({
  id,
  homeTeam,
  awayTeam,
  homeTeamLogo,
  awayTeamLogo,
  league,
  time,
  date,
  status,
  predictions,
  elapsed,
  period,
  homeScore,
  awayScore,
  goalsHome,
  goalsAway,
  cardsHome,
  cardsAway,
  onFavorite,
  onRate,
  isFavorite,
}: SwipeableMatchCardProps) => {
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const [swipeDirection, setSwipeDirection] = useState<'left' | 'right' | null>(null);

  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(0);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe && onRate) {
      setSwipeDirection('left');
      setTimeout(() => {
        onRate();
        setSwipeDirection(null);
      }, 200);
    }

    if (isRightSwipe && onFavorite) {
      setSwipeDirection('right');
      setTimeout(() => {
        onFavorite();
        setSwipeDirection(null);
      }, 200);
    }
  };

  return (
    <div className="relative overflow-hidden">
      {/* Swipe hints */}
      <div
        className={cn(
          "absolute inset-0 flex items-center justify-start pl-8 bg-primary/20 transition-opacity z-0",
          swipeDirection === 'right' ? "opacity-100" : "opacity-0"
        )}
      >
        <HeartIcon size={32} className="text-primary" />
      </div>
      <div
        className={cn(
          "absolute inset-0 flex items-center justify-end pr-8 bg-accent/20 transition-opacity z-0",
          swipeDirection === 'left' ? "opacity-100" : "opacity-0"
        )}
      >
        <StarIcon size={32} className="text-accent" />
      </div>

      {/* Card */}
      <div
        className={cn(
          "relative z-10 transition-transform duration-200",
          swipeDirection === 'right' && "translate-x-4",
          swipeDirection === 'left' && "-translate-x-4"
        )}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <MatchCard
          id={id}
          homeTeam={homeTeam}
          awayTeam={awayTeam}
          homeTeamLogo={homeTeamLogo}
          awayTeamLogo={awayTeamLogo}
          league={league}
          time={time}
          date={date}
          status={status}
          predictions={predictions}
          elapsed={elapsed}
          period={period}
          homeScore={homeScore}
          awayScore={awayScore}
          goalsHome={goalsHome}
          goalsAway={goalsAway}
          cardsHome={cardsHome}
          cardsAway={cardsAway}
        />
      </div>
    </div>
  );
};
