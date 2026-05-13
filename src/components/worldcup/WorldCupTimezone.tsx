import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  WCGlobeIcon,
  WCClockIcon,
  WCChevronDownIcon,
  WCCheckIcon
} from "@/components/icons/WorldCupIcons";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Timezone {
  id: string;
  label: string;
  offset: number;
  city: string;
}

const POPULAR_TIMEZONES: Timezone[] = [
  { id: "America/New_York", label: "EST (EUA)", offset: -5, city: "Nova York" },
  { id: "America/Los_Angeles", label: "PST (EUA)", offset: -8, city: "Los Angeles" },
  { id: "America/Chicago", label: "CST (EUA)", offset: -6, city: "Chicago" },
  { id: "America/Denver", label: "MST (EUA)", offset: -7, city: "Denver" },
  { id: "America/Mexico_City", label: "CDMX (México)", offset: -6, city: "Cidade do México" },
  { id: "America/Toronto", label: "EST (Canadá)", offset: -5, city: "Toronto" },
  { id: "America/Vancouver", label: "PST (Canadá)", offset: -8, city: "Vancouver" },
  { id: "America/Sao_Paulo", label: "BRT (Brasil)", offset: -3, city: "São Paulo" },
  { id: "Europe/London", label: "GMT (Reino Unido)", offset: 0, city: "Londres" },
  { id: "Europe/Paris", label: "CET (Europa)", offset: 1, city: "Paris" },
  { id: "Europe/Berlin", label: "CET (Alemanha)", offset: 1, city: "Berlim" },
  { id: "Asia/Tokyo", label: "JST (Japão)", offset: 9, city: "Tóquio" },
  { id: "Asia/Dubai", label: "GST (Emirados)", offset: 4, city: "Dubai" },
  { id: "Australia/Sydney", label: "AEST (Austrália)", offset: 10, city: "Sydney" },
  { id: "Africa/Lagos", label: "WAT (Nigéria)", offset: 1, city: "Lagos" },
];

export const WorldCupTimezone = () => {
  const [selectedTimezone, setSelectedTimezone] = useState<Timezone>(POPULAR_TIMEZONES[0]);
  const [currentTime, setCurrentTime] = useState<string>("");
  const [autoDetected, setAutoDetected] = useState(false);

  useEffect(() => {
    // Auto-detect user's timezone
    const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const found = POPULAR_TIMEZONES.find((tz) => tz.id === userTimezone);
    if (found) {
      setSelectedTimezone(found);
      setAutoDetected(true);
    }
  }, []);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        timeZone: selectedTimezone.id,
        hour: "2-digit",
        minute: "2-digit",
        weekday: "short",
        day: "numeric",
        month: "short",
      };
      setCurrentTime(now.toLocaleString("pt-BR", options));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [selectedTimezone]);

  // Example: Next match time converted
  const nextMatchUTC = new Date("2026-06-11T18:00:00Z"); // Example kickoff
  const localMatchTime = nextMatchUTC.toLocaleString("pt-BR", {
    timeZone: selectedTimezone.id,
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50 overflow-hidden">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/10">
              <WCGlobeIcon className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground text-sm">Seu Fuso Horário</h3>
              {autoDetected && (
                <span className="text-[10px] text-emerald-500">✓ Detectado automaticamente</span>
              )}
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                {selectedTimezone.label}
              <WCChevronDownIcon className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="max-h-[300px] overflow-y-auto">
              {POPULAR_TIMEZONES.map((tz) => (
                <DropdownMenuItem
                  key={tz.id}
                  onClick={() => {
                    setSelectedTimezone(tz);
                    setAutoDetected(false);
                  }}
                  className="flex items-center justify-between"
                >
                  <span>{tz.city} ({tz.label})</span>
                  {selectedTimezone.id === tz.id && (
                    <WCCheckIcon className="h-4 w-4 text-primary ml-2" />
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <motion.div
            className="p-3 rounded-lg bg-background/50 border border-border/30"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-2 mb-1">
              <WCClockIcon className="h-3 w-3 text-muted-foreground" />
              <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Agora</span>
            </div>
            <p className="text-lg font-bold text-foreground">{currentTime}</p>
            <p className="text-xs text-muted-foreground">{selectedTimezone.city}</p>
          </motion.div>

          <motion.div
            className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] text-emerald-500 uppercase tracking-wide font-medium">
                Próximo Jogo
              </span>
            </div>
            <p className="text-sm font-semibold text-foreground capitalize">{localMatchTime}</p>
            <p className="text-[10px] text-muted-foreground">no seu horário local</p>
          </motion.div>
        </div>
      </CardContent>
    </Card>
  );
};
