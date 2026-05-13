import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendUpIcon, ClockIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToolCache } from "@/hooks/useToolCache";
import { CacheNotice } from "./CacheNotice";
import { ToolPlaceholder } from "./ToolPlaceholder";

// Local icon
const FingerprintIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M2 12C2 6.5 6.5 2 12 2a10 10 0 0 1 8 4" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M5 19.5C5.5 18 6 15 6 12c0-.7.12-1.37.34-2" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M17.29 21.02c.12-.6.43-2.3.5-3.02" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M8.65 22c.21-.66.45-1.32.57-2" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M14 13.12c0 2.38 0 6.38-1 8.88" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M2 16h.01" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M21.8 16c.2-2 .131-5.354 0-6" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M9 6.8a6 6 0 0 1 9 5.2c0 .47 0 1.17-.02 2" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);

interface PatternData {
  id: string;
  pattern_name: string;
  accuracy: number;
  matches_count: number;
  last_match_date: string;
}

export const PatternMatcher = () => {
  const { data: patterns, setData: setPatterns, savedAt, fromCache } =
    useToolCache<PatternData[]>("pattern-matcher", []);
  const [loading, setLoading] = useState(patterns.length === 0);

  useEffect(() => {
    const fetchPatterns = async () => {
      try {
        const { data } = await supabase
          .from('accuracy_metrics')
          .select('*')
          .eq('metric_type', 'market')
          .order('accuracy_rate', { ascending: false })
          .limit(8);

        if (data) {
          setPatterns(
            data
              .filter((m: any) => (m.total_predictions ?? 0) >= 10)
              .slice(0, 5)
              .map((m: any) => ({
                id: m.id,
                pattern_name: m.metric_key,
                accuracy: Math.round(Number(m.accuracy_rate) || 0),
                matches_count: m.total_predictions ?? 0,
                last_match_date: m.last_calculated_at,
              }))
          );
        }
      } catch (e) {
        console.error('PatternMatcher error', e);
      } finally {
        setLoading(false);
      }
    };
    fetchPatterns();
  }, []);

  return (
    <Card className="border-accent/30 bg-accent/5">
      <CardHeader>
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <FingerprintIcon size={20} className="text-accent" />
          Top Padrões Encontrados
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        <CacheNotice savedAt={savedAt} visible={fromCache} />
        {loading ? (
          <ToolPlaceholder rows={3} rowHeight={64} message="Procurando padrões…" hint="Cruzando histórico recente" />
        ) : patterns.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <FingerprintIcon size={40} className="mx-auto mb-2 opacity-50" />
            <p className="text-sm">Coletando padrões...</p>
            <p className="text-xs">Padrões aparecerão após mais validações</p>
          </div>
        ) : (
        <div className="space-y-3">
          {patterns.map((pattern) => (
            <div key={pattern.id} className="flex items-center justify-between p-3 rounded-lg bg-background/50">
              <div className="flex-1">
                <p className="font-semibold">{pattern.pattern_name}</p>
                <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                  <span className="flex items-center gap-1">
                    <TrendUpIcon size={14} />
                    {pattern.matches_count} partidas
                  </span>
                  <span className="flex items-center gap-1">
                    <ClockIcon size={14} />
                    {new Date(pattern.last_match_date).toLocaleDateString('pt-BR')}
                  </span>
                </div>
              </div>
              <Badge 
                variant={pattern.accuracy >= 70 ? "default" : "secondary"}
                className={cn(
                  pattern.accuracy >= 70 && "bg-primary/20 text-primary"
                )}
              >
                {pattern.accuracy}%
              </Badge>
            </div>
          ))}
        </div>
        )}
      </CardContent>
    </Card>
  );
};