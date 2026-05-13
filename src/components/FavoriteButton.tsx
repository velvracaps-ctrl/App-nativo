import { Button } from "@/components/ui/button";
import { HeartIcon } from "@/components/icons";
import { useFavorites } from "@/hooks/useFavorites";
import { cn } from "@/lib/utils";

interface FavoriteButtonProps {
  matchId?: string;
  teamName?: string;
  leagueName?: string;
  size?: "sm" | "default" | "lg" | "icon";
  variant?: "ghost" | "outline" | "default";
  className?: string;
}

export const FavoriteButton = ({
  matchId,
  teamName,
  leagueName,
  size = "icon",
  variant = "ghost",
  className
}: FavoriteButtonProps) => {
  const { isFavorite, toggleFavorite, loading } = useFavorites();
  const favorite = isFavorite(matchId, teamName, leagueName);

  return (
    <Button
      size={size}
      variant={variant}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(matchId, teamName, leagueName);
      }}
      disabled={loading}
      className={cn(className)}
    >
      <HeartIcon
        size={16}
        className={cn(
          "transition-all",
          favorite ? "fill-primary text-primary" : "text-muted-foreground"
        )}
      />
    </Button>
  );
};
