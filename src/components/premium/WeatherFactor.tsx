import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { useToolCache } from "@/hooks/useToolCache";
import { CacheNotice } from "./CacheNotice";
import { ToolPlaceholder } from "./ToolPlaceholder";

// Custom Weather Icons
const CloudIcon = ({ className }: { className?: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M18 10a4 4 0 0 0-4-4 5 5 0 0 0-9.9 1A3 3 0 1 0 4 16h14a4 4 0 0 0 0-8z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const SunIcon = ({ className }: { className?: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5"/>
    <path d="M12 3V5M12 19V21M21 12H19M5 12H3M18.364 5.636L16.95 7.05M7.05 16.95L5.636 18.364M18.364 18.364L16.95 16.95M7.05 7.05L5.636 5.636" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

const CloudRainIcon = ({ className }: { className?: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M16 13V19M12 15V21M8 13V19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M18 8a4 4 0 0 0-4-4 5 5 0 0 0-9.9 1A3 3 0 1 0 4 12h14a4 4 0 0 0 0-8z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const WindIcon = ({ className }: { className?: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M9.59 4.59A2 2 0 1 1 11 8H2M12.59 19.41A2 2 0 1 0 14 16H2M17.73 7.73A2.5 2.5 0 1 1 19.5 12H2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const ThermometerIcon = ({ className }: { className?: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const DropletsIcon = ({ className }: { className?: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M7 16.3c2.2 0 4-1.8 4-4 0-1.5-1.3-3.5-4-6-2.7 2.5-4 4.5-4 6 0 2.2 1.8 4 4 4z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M17 18.3c1.8 0 3.2-1.4 3.2-3.2 0-1.2-1-2.8-3.2-4.8-2.2 2-3.2 3.6-3.2 4.8 0 1.8 1.4 3.2 3.2 3.2z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

interface WeatherData {
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  venue: string;
  city?: string | null;
  temperature: number | null;
  condition: 'sunny' | 'cloudy' | 'rainy' | 'windy' | 'hot' | 'cold' | 'unknown';
  humidity: number | null;
  windSpeed: number | null;
  unavailable?: boolean;
  impact: string;
  recommendation: string;
  impactLevel: 'positive' | 'negative' | 'neutral';
}

export const WeatherFactor = () => {
  const { data: weatherData, setData: setWeatherData, savedAt, fromCache } =
    useToolCache<WeatherData[]>("weather-factor", []);
  const [loading, setLoading] = useState(weatherData.length === 0);

  useEffect(() => {
    const fetchWeatherData = async () => {
      try {
        // Busca previsão real via edge function (Open-Meteo)
        const { data, error } = await supabase.functions.invoke('fetch-weather', {
          body: { limit: 10 },
        });
        if (error) throw error;
        const list: WeatherData[] = Array.isArray(data?.data) ? data.data : [];
        setWeatherData(list);
      } catch (error) {
        console.error('Error fetching weather:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchWeatherData();
  }, []);

  const getWeatherIcon = (condition: string) => {
    switch (condition) {
      case 'sunny': return <SunIcon className="h-5 w-5 text-yellow-400" />;
      case 'rainy': return <CloudRainIcon className="h-5 w-5 text-blue-400" />;
      case 'windy': return <WindIcon className="h-5 w-5 text-cyan-400" />;
      default: return <CloudIcon className="h-5 w-5 text-gray-400" />;
    }
  };

  const getImpactColor = (level: string) => {
    switch (level) {
      case 'positive': return 'text-green-400 bg-green-500/20 border-green-500/30';
      case 'negative': return 'text-red-400 bg-red-500/20 border-red-500/30';
      default: return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
    }
  };

  return (
    <Card className="border-sky-500/20 bg-gradient-to-br from-card to-sky-950/10">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <CloudIcon className="h-5 w-5 text-sky-400" />
          Weather Factor
          <Badge variant="outline" className="ml-auto text-xs bg-amber-500/10 text-amber-400 border-amber-500/30">
            Beta
          </Badge>
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Impacto climático estimado (integração com provedor de clima em breve)
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <CacheNotice savedAt={savedAt} visible={fromCache} />
        {loading ? (
          <ToolPlaceholder rows={3} rowHeight={80} message="Verificando clima…" hint="Cruzando previsão e estádio" />
        ) : weatherData.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <CloudIcon className="h-10 w-10 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Sem dados climáticos</p>
          </div>
        ) : (
          weatherData.slice(0, 5).map((weather) => (
            <div
              key={weather.matchId}
              className="p-3 rounded-lg bg-background/50 border border-border/50"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {weather.homeTeam} vs {weather.awayTeam}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {weather.venue}{weather.city ? ` · ${weather.city}` : ''}
                  </p>
                </div>
                {getWeatherIcon(weather.condition)}
              </div>

              {weather.unavailable ? (
                <div className="p-2 rounded border border-border/50 bg-muted/30">
                  <p className="text-xs text-muted-foreground">
                    Previsão indisponível para este local
                  </p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-3 gap-2 mb-2">
                    <div className="flex items-center gap-1 text-xs">
                      <ThermometerIcon className="h-3 w-3 text-red-400" />
                      <span>{weather.temperature}°C</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs">
                      <DropletsIcon className="h-3 w-3 text-blue-400" />
                      <span>{weather.humidity}%</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs">
                      <WindIcon className="h-3 w-3 text-cyan-400" />
                      <span>{weather.windSpeed} km/h</span>
                    </div>
                  </div>
                  <div className={`p-2 rounded border ${getImpactColor(weather.impactLevel)}`}>
                    <p className="text-xs mb-1">{weather.impact}</p>
                    <p className="text-xs font-medium">💡 {weather.recommendation}</p>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};