import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPinIcon, TrophyIcon, CalendarIcon } from "@/components/icons";

// Cloud icon - add to our icon system
const CloudIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M6.5 19C4.01 19 2 17.21 2 15C2 12.79 4.01 11 6.5 11C6.67 11 6.84 11.01 7 11.03C7.03 8.24 9.24 6 12 6C14.49 6 16.55 7.81 16.93 10.18C19.22 10.63 21 12.54 21 14.83C21 17.44 18.87 19 16.5 19H6.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

interface MatchContextProps {
  venue: string;
  league: string;
  matchDate: string;
  homeTeam: string;
  awayTeam: string;
}

export const MatchContext = ({ venue, league, matchDate, homeTeam, awayTeam }: MatchContextProps) => {
  const date = new Date(matchDate);
  const dayOfWeek = date.toLocaleDateString('pt-BR', { weekday: 'long' });
  const formattedDate = date.toLocaleDateString('pt-BR');
  const formattedTime = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  return (
    <Card className="p-6">
      <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
        <MapPinIcon className="h-5 w-5 text-primary" size={20} />
        Contexto da Partida
      </h3>

      <div className="space-y-4">
        {/* Data e Horário */}
        <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
          <CalendarIcon className="h-5 w-5 text-primary mt-0.5" size={20} />
          <div>
            <p className="text-sm font-semibold text-muted-foreground">DATA E HORÁRIO</p>
            <p className="text-base font-medium capitalize">{dayOfWeek}, {formattedDate}</p>
            <p className="text-sm text-muted-foreground">{formattedTime}</p>
          </div>
        </div>

        {/* Local */}
        <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
          <MapPinIcon className="h-5 w-5 text-primary mt-0.5" size={20} />
          <div>
            <p className="text-sm font-semibold text-muted-foreground">LOCAL</p>
            <p className="text-base font-medium">{venue || 'Estádio a confirmar'}</p>
            <Badge variant="outline" className="mt-1">
              Mando de {homeTeam}
            </Badge>
          </div>
        </div>

        {/* Competição */}
        <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
          <TrophyIcon className="h-5 w-5 text-primary mt-0.5" size={20} />
          <div>
            <p className="text-sm font-semibold text-muted-foreground">COMPETIÇÃO</p>
            <p className="text-base font-medium">{league}</p>
          </div>
        </div>

        {/* Condições Climáticas (placeholder - pode ser integrado com API de clima) */}
        <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
          <CloudIcon className="h-5 w-5 text-primary mt-0.5" size={20} />
          <div>
            <p className="text-sm font-semibold text-muted-foreground">CLIMA PREVISTO</p>
            <p className="text-sm text-muted-foreground">
              Acompanhe as condições climáticas próximo ao horário da partida
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
};