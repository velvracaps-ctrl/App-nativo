import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type Theme = {
  id: string;
  slot: number;
  label: string;
  emoji: string;
  hint: string;
};

const THEMES: Theme[] = [
  { id: "morning_brief", slot: 8, label: "Morning Brief", emoji: "🌅", hint: "Abertura institucional do dia" },
  { id: "pick_teaser", slot: 11, label: "Pick of the Day teaser", emoji: "💎", hint: "Provoca curiosidade do pick top" },
  { id: "stat_curiosity", slot: 14, label: "Curiosidade estatística", emoji: "📊", hint: "Stat insólita do confronto" },
  { id: "live_edge", slot: 16, label: "Live Edge", emoji: "🔴", hint: "Oportunidade live em destaque" },
  { id: "myth_vs_fact", slot: 18, label: "Mito vs Verdade", emoji: "🧠", hint: "Desmonta um mito do mercado" },
  { id: "roi_recap", slot: 20, label: "ROI Recap", emoji: "📈", hint: "Resumo de performance 24h" },
  { id: "vip_teaser", slot: 22, label: "VIP Teaser", emoji: "👑", hint: "Convite sutil para o Elite" },
];

type CardRow = {
  id: string;
  card_date: string;
  theme: string;
  slot_hour: number;
  status: string;
  caption: string | null;
  image_url: string | null;
  error_message: string | null;
  sent_at: string | null;
  created_at: string;
};

export default function AdminTelegramDailyCards() {
  const [rows, setRows] = useState<CardRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyTheme, setBusyTheme] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const { data } = await supabase
      .from("telegram_daily_cards")
      .select("*")
      .gte("card_date", since)
      .order("created_at", { ascending: false })
      .limit(50);
    setRows((data as CardRow[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const trigger = async (themeId: string) => {
    setBusyTheme(themeId);
    try {
      const { data, error } = await supabase.functions.invoke("telegram-daily-cards", {
        body: { theme: themeId, force: true, trigger: "admin" },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      toast.success(`Card "${themeId}" gerado e enviado!`);
      await load();
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      toast.error(`Falha ao gerar: ${msg}`);
    } finally {
      setBusyTheme(null);
    }
  };

  const today = new Date().toISOString().slice(0, 10);
  const lastByTheme = new Map<string, CardRow>();
  for (const r of rows) {
    const cur = lastByTheme.get(r.theme);
    if (!cur || new Date(r.created_at) > new Date(cur.created_at)) {
      lastByTheme.set(r.theme, r);
    }
  }

  return (
    <Card className="p-4 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h3 className="text-base font-semibold">🍌 Cards diários · Nano Banana</h3>
          <p className="text-xs text-muted-foreground">
            7 temas rotativos · Imagem gerada por IA · Disparo automático a cada 2 horas (8h às 22h).
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={load} disabled={loading}>
          {loading ? "Atualizando…" : "↻ Atualizar"}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {THEMES.map((t) => {
          const last = lastByTheme.get(t.id);
          const sentToday = last && last.card_date === today && last.status === "sent";
          return (
            <div
              key={t.id}
              className="rounded-lg border border-border/60 bg-card/40 p-3 flex flex-col gap-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold">
                    {t.emoji} {t.label}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    Slot {String(t.slot).padStart(2, "0")}:00 · {t.hint}
                  </div>
                </div>
                {sentToday ? (
                  <Badge className="text-[10px] bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                    enviado hoje
                  </Badge>
                ) : last?.status === "error" ? (
                  <Badge variant="destructive" className="text-[10px]">erro</Badge>
                ) : (
                  <Badge variant="outline" className="text-[10px]">
                    {last ? "pendente" : "nunca enviado"}
                  </Badge>
                )}
              </div>

              {last?.image_url && (
                <a href={last.image_url} target="_blank" rel="noreferrer">
                  <img
                    src={last.image_url}
                    alt={t.label}
                    className="rounded-md w-full aspect-square object-cover border border-border/40"
                    loading="lazy"
                  />
                </a>
              )}

              {last?.caption && (
                <pre className="whitespace-pre-wrap text-[10.5px] leading-snug bg-muted/30 rounded-md p-2 max-h-32 overflow-auto">
                  {last.caption}
                </pre>
              )}

              {last?.error_message && (
                <div className="text-[10px] text-rose-400 truncate" title={last.error_message}>
                  {last.error_message}
                </div>
              )}

              <Button
                size="sm"
                variant="secondary"
                disabled={busyTheme === t.id}
                onClick={() => trigger(t.id)}
              >
                {busyTheme === t.id ? "Gerando…" : "✨ Gerar e enviar agora"}
              </Button>
            </div>
          );
        })}
      </div>
    </Card>
  );
}