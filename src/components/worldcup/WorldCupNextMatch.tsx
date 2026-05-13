import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useWorldCupMatches } from "@/hooks/useWorldCup";
import { WCClockIcon, WCPinIcon, WCChevronRightIcon } from "@/components/icons/WorldCupIcons";
import { FlagBadge } from "@/components/worldcup/FlagBadge";

interface CountdownTime {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const CountdownUnit = ({ value, label, index }: { value: number; label: string; index: number }) => {
  const prev = useRef(value);
  const changed = prev.current !== value;
  prev.current = value;

  return (
    <div className="flex flex-col items-center gap-0.5">
      <div className="relative bg-card/80 border border-border/40 rounded-lg w-[52px] h-[52px] flex items-center justify-center overflow-hidden shadow-sm">
        {/* Flip effect line */}
        <div className="absolute inset-x-0 top-1/2 h-px bg-border/20" />
        
        <AnimatePresence mode="popLayout">
          <motion.span
            key={value}
            initial={changed ? { y: -8, opacity: 0 } : false}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 8, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="text-xl font-bold text-foreground tabular-nums"
          >
            {String(value).padStart(2, "0")}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="text-[9px] font-medium text-muted-foreground uppercase tracking-wider">{label}</span>
    </div>
  );
};

export const WorldCupNextMatch = ({ onPredict }: { onPredict?: (matchId: string) => void }) => {
  const { data: matches } = useWorldCupMatches();
  const [countdown, setCountdown] = useState<CountdownTime>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  const nextMatch = matches?.find(m => m.status === "upcoming" || m.status === "scheduled");

  useEffect(() => {
    if (!nextMatch) return;

    const calculate = () => {
      const diff = new Date(nextMatch.match_date).getTime() - Date.now();
      if (diff > 0) {
        setCountdown({
          days: Math.floor(diff / 86400000),
          hours: Math.floor((diff / 3600000) % 24),
          minutes: Math.floor((diff / 60000) % 60),
          seconds: Math.floor((diff / 1000) % 60),
        });
      }
    };

    calculate();
    const timer = setInterval(calculate, 1000);
    return () => clearInterval(timer);
  }, [nextMatch]);

  if (!nextMatch || !nextMatch.home_team || !nextMatch.away_team) return null;

  const units: { value: number; label: string }[] = [
    { value: countdown.days, label: "Dias" },
    { value: countdown.hours, label: "Horas" },
    { value: countdown.minutes, label: "Min" },
    { value: countdown.seconds, label: "Seg" },
  ];

  const matchDate = new Date(nextMatch.match_date);

  return (
    <Card className="relative overflow-hidden border-primary/20">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-amber-500/5" />
      <div className="absolute top-0 right-0 w-40 h-40 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      
      <div className="relative p-4 space-y-4">
        {/* Label */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            <span className="text-[11px] font-semibold text-primary uppercase tracking-widest">
              Próximo Jogo
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground bg-card/50 px-2 py-0.5 rounded-full border border-border/30">
            <WCClockIcon className="h-3 w-3" />
            {matchDate.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })} • {matchDate.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
          </div>
        </div>

        {/* Teams */}
        <div className="flex items-center justify-between py-1 gap-2">
          <motion.div 
            className="flex items-center gap-2.5 flex-1 min-w-0"
            initial={{ x: -10, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <FlagBadge
              code={nextMatch.home_team.code}
              emoji={nextMatch.home_team.flag_emoji}
              size="md"
            />
            <div className="min-w-0">
              <p className="font-semibold text-foreground text-[14px] leading-tight truncate">
                {nextMatch.home_team.name}
              </p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                Casa
              </p>
            </div>
          </motion.div>

          <div className="shrink-0 px-1">
            <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-muted-foreground/70">
              VS
            </span>
          </div>

          <motion.div 
            className="flex items-center gap-2.5 flex-1 justify-end min-w-0"
            initial={{ x: 10, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.15 }}
          >
            <div className="text-right min-w-0">
              <p className="font-semibold text-foreground text-[14px] leading-tight truncate">
                {nextMatch.away_team.name}
              </p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                Fora
              </p>
            </div>
            <FlagBadge
              code={nextMatch.away_team.code}
              emoji={nextMatch.away_team.flag_emoji}
              size="md"
            />
          </motion.div>
        </div>

        {/* Countdown */}
        <div className="flex items-center justify-center gap-2">
          {units.map((unit, i) => (
            <div key={unit.label} className="flex items-center gap-2">
              <CountdownUnit value={unit.value} label={unit.label} index={i} />
              {i < units.length - 1 && (
                <span className="text-lg font-bold text-muted-foreground/20 -mt-4">:</span>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-1 border-t border-border/20">
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <WCPinIcon className="h-3 w-3" />
            <span className="truncate max-w-[160px]">{nextMatch.venue || nextMatch.city || "Local a definir"}</span>
          </div>
          <Button
            size="sm"
            className="h-7 text-[11px] px-3 gap-1"
            onClick={() => onPredict?.(nextMatch.id)}
          >
            Fazer Palpite
            <WCChevronRightIcon className="h-3 w-3" />
          </Button>
        </div>
      </div>
    </Card>
  );
};
