import { useState } from "react";
import { TrophyIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

interface LeagueItem {
  name: string;
  logo?: string;
  count: number;
  todayCount?: number;
}

interface HomeLeagueExplorerProps {
  leagues: LeagueItem[];
  selectedLeague: string | null;
  onSelectLeague: (league: string | null) => void;
}

export const HomeLeagueExplorer = ({
  leagues,
  selectedLeague,
  onSelectLeague,
}: HomeLeagueExplorerProps) => {
  const [open, setOpen] = useState(false);

  if (leagues.length === 0) return null;

  const top = leagues.slice(0, 12);

  return (
    <section className="space-y-2">
      <div className="flex items-center justify-between px-0.5 gap-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="group flex items-center gap-1.5 -mx-1 px-1 py-0.5 rounded-md hover:bg-muted/40 transition-colors"
        >
          <h2 className="text-sm font-semibold tracking-tight">Explorar por ligas</h2>
          <span className="text-[10px] text-muted-foreground tabular-nums">
            ({top.length})
          </span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            className={cn(
              "text-muted-foreground transition-transform duration-200",
              open ? "rotate-180" : "rotate-0"
            )}
          >
            <path
              d="M6 9l6 6 6-6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        {selectedLeague && (
          <button
            onClick={() => onSelectLeague(null)}
            className="text-[11px] text-primary hover:underline"
          >
            Limpar
          </button>
        )}
      </div>
      <div
        className={cn(
          "grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-1.5 overflow-hidden transition-all duration-300",
          open ? "max-h-[1000px] opacity-100" : "max-h-0 opacity-0 pointer-events-none"
        )}
      >
        {top.map((league) => {
          const active = selectedLeague === league.name;
          return (
            <button
              key={league.name}
              onClick={() => onSelectLeague(active ? null : league.name)}
              className={cn(
                "group flex flex-col items-center justify-center gap-1 p-2 rounded-lg border transition-all text-center",
                "border-border/50 bg-card/40 hover:bg-card hover:border-primary/40",
                active && "border-primary/60 bg-primary/10"
              )}
            >
              <div className="w-7 h-7 rounded-md bg-muted/40 flex items-center justify-center shrink-0 overflow-hidden">
                {league.logo ? (
                  <img
                    src={league.logo}
                    alt={league.name}
                    className="w-5 h-5 object-contain"
                    loading="lazy"
                  />
                ) : (
                  <TrophyIcon size={12} className="text-muted-foreground" />
                )}
              </div>
              <p className="text-[10px] font-medium leading-tight line-clamp-1 w-full">
                {league.name}
              </p>
              <p className="text-[9px] text-muted-foreground tabular-nums leading-none">
                {league.count}
                {league.todayCount && league.todayCount > 0 ? ` • +${league.todayCount}` : ""}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
};