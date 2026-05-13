import { StreakFlameIcon } from "@/components/icons";
import { useStreak } from "@/hooks/useStreak";
import { Skeleton } from "@/components/ui/skeleton";

export const StreakCounter = () => {
  const { streak, loading } = useStreak();

  if (loading) {
    return <Skeleton className="h-10 w-24" />;
  }

  if (streak === 0) return null;

  return (
    <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-muted/50 border border-border/50">
      <StreakFlameIcon size={16} className="text-primary" />
      <div className="flex flex-col">
        <span className="text-xs text-muted-foreground leading-none">Ativo há</span>
        <span className="text-sm font-medium text-foreground leading-none">
          {streak} {streak === 1 ? "dia" : "dias"}
        </span>
      </div>
    </div>
  );
};
