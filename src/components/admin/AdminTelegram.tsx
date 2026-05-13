import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const PRESETS: { id: string; label: string; text: string }[] = [
  {
    id: "daily",
    label: "📌 Daily Briefing",
    text:
      "<b>📌 INTELLIGENCE BRIEFING — HOJE</b>\n" +
      "<i>Top picks institucionais · AI-curated</i>\n\n" +
      "⭐ <b>1. Time A vs Time B</b>\n" +
      "   🏆 Champions League · ⏰ 16:30\n" +
      "   🎯 Over 2.5 · 📊 78% · 💎 +12.4%\n" +
      "   🧠 Alta · 💰 1.85\n\n" +
      "<i>⚡ Powered by TipsterMax AI</i>",
  },
  {
    id: "live",
    label: "🔴 Live Intelligence",
    text:
      "<b>🔴 LIVE INTELLIGENCE</b>\n\n" +
      "🏆 Premier League\n" +
      "⚔️ <b>Time A</b> 1 — 0 <b>Time B</b>\n" +
      "⏱️ 35'\n\n" +
      "🎯 <b>Live Market</b>\n" +
      "   Over 2.5 Goals\n\n" +
      "📊 <b>AI Probability:</b> 74%\n" +
      "💎 <b>Edge:</b> +9.2%  ·  💰 1.95\n" +
      "🧠 <b>Oracle Live:</b> Pulse · Quant\n\n" +
      "<i>⚡ Powered by TipsterMax AI</i>",
  },
  {
    id: "result",
    label: "✅ Result Verified",
    text:
      "<b>✅ RESULT VERIFIED — GREEN</b>\n\n" +
      "🏆 Premier League\n" +
      "⚔️ <b>Time A</b> 2 — 1 <b>Time B</b>\n\n" +
      "🎯 Over 2.5 Goals  ·  💰 1.85\n\n" +
      "<i>⚡ Tracked by TipsterMax AI</i>",
  },
  {
    id: "elite",
    label: "💎 Elite Value Radar",
    text:
      "<b>💎 ELITE VALUE RADAR</b>\n\n" +
      "🏆 Champions League\n" +
      "⚔️ <b>Real Madrid</b> vs <b>Arsenal</b> · ⏰ 17:00\n\n" +
      "🎯 <b>Market</b>\n" +
      "   Over 2.5 Goals\n\n" +
      "📊 <b>AI Probability:</b> 87%\n" +
      "💎 <b>Expected Value:</b> +14.2%  ·  💰 1.95\n" +
      "🧠 <b>Oracle Consensus:</b> Scout · Quant · Maestro · Sentinel · Pulse\n" +
      "🛡️ <b>Confidence:</b> Elite\n" +
      "⏰ <b>Best Entry:</b> Pre-live\n\n" +
      "<i>⚡ Powered by TipsterMax AI</i>",
  },
];

const APP_URL = "https://aposta-max-insights.lovable.app";
const TELEGRAM_CHANNEL_ID = "-1003237997116";

const DEFAULT_CHANNEL_TITLE = "TipsterMax · AI Signals";
const DEFAULT_CHANNEL_DESCRIPTION =
  "🤖 Sinais esportivos institucionais com IA preditiva.\n" +
  "💎 Picks com Expected Value, probabilidade e oracle consensus.\n" +
  "⚡ Powered by TipsterMax AI · GPT-5";
const DEFAULT_PIN_TEXT =
  "<b>📌 BEM-VINDO AO TIPSTERMAX</b>\n\n" +
  "🎯 Sinais diários curados por IA\n" +
  "💎 Value bets com EV positivo\n" +
  "🔴 Live intelligence em tempo real\n" +
  "✅ Resultados verificados\n\n" +
  "<i>⚡ Powered by TipsterMax AI</i>";

// ============ DYNAMIC TEMPLATES ============
type TemplateKey = "signal" | "live" | "result" | "daily" | "dailyItem";

const TEMPLATE_DEFAULTS: Record<TemplateKey, string> = {
  signal: [
    "{{header}}",
    "",
    "🏆 <b>{{competition}}</b>",
    "⚔️ {{home}} <b>vs</b> {{away}}{{kickoffLine}}",
    "",
    "🎯 <b>Mercado:</b> {{market}}",
    "📊 <b>Probabilidade IA:</b> {{prob}}%",
    "💎 <b>Valor esperado:</b> {{ev}}%{{oddsInline}}",
    "🧠 <b>Oracle Consensus:</b> {{personas}}",
    "🛡️ <b>Confiança:</b> {{confidence}}  ·  ⏰ <b>Entrada:</b> {{timing}}",
    "",
    "<b>TIPSTERMAX AI SCORE™</b>  ·  {{light}} <b>{{lightLabel}}</b>",
    "<code>{{scoreBar}}</code>  <b>{{score}}/100</b>",
    "{{analysisBlock}}",
    "{{footer}}",
  ].join("\n"),
  live: [
    "{{header}}",
    "",
    "🏆 <b>{{competition}}</b>",
    "⚔️ {{home}} <b>{{homeScore}} — {{awayScore}}</b> {{away}}",
    "",
    "🎯 <b>Mercado live:</b> {{market}}",
    "📊 <b>Probabilidade IA:</b> {{prob}}%",
    "💎 <b>Edge:</b> {{ev}}%{{oddsInline}}",
    "🧠 <b>Oracle Live:</b> {{personas}}",
    "",
    "<b>AI SCORE™</b> {{light}} <b>{{lightLabel}}</b>  ·  <code>{{scoreBar}}</code> <b>{{score}}</b>",
    "",
    "{{footer}}",
  ].join("\n"),
  result: [
    "{{header}}",
    "",
    "🏆 <b>{{competition}}</b>",
    "⚔️ {{home}} <b>{{homeScore}} — {{awayScore}}</b> {{away}}",
    "",
    "🎯 <b>Mercado:</b> {{market}}{{oddsInline}}",
    "",
    "{{footer}}",
  ].join("\n"),
  daily: ["{{header}}", "", "{{items}}", "{{footer}}"].join("\n"),
  dailyItem: [
    "{{star}}<b>{{index}}. {{home}} vs {{away}}</b>",
    "   🏆 {{competition}}{{kickoffInline}}",
    "   🎯 {{market}}  ·  📊 <b>{{prob}}%</b>  ·  💎 {{ev}}%",
    "   🧠 {{confidence}}{{oddsInline}}",
    "   {{light}} <b>AI Score {{score}}</b>  <code>{{scoreBar}}</code>",
    "",
  ].join("\n"),
};

const TEMPLATE_PLACEHOLDERS: Record<TemplateKey, string[]> = {
  signal: [
    "header", "footer", "competition", "home", "away", "market",
    "prob", "ev", "personas", "confidence", "timing",
    "kickoffLine", "oddsInline", "analysisBlock",
    "score", "scoreBar", "light", "lightLabel",
  ],
  live: [
    "header", "footer", "competition", "home", "away",
    "homeScore", "awayScore", "elapsed", "market", "prob", "ev",
    "personas", "oddsInline",
    "score", "scoreBar", "light", "lightLabel",
  ],
  result: [
    "header", "footer", "competition", "home", "away",
    "homeScore", "awayScore", "market", "oddsInline",
  ],
  daily: ["header", "footer", "date", "count", "items"],
  dailyItem: [
    "star", "index", "home", "away", "competition",
    "market", "prob", "ev", "confidence", "kickoffInline", "oddsInline",
    "score", "scoreBar", "light", "lightLabel",
  ],
};

const TEMPLATE_LABELS: Record<TemplateKey, string> = {
  signal: "📌 Signal / Daily Pick",
  live: "🔴 Live Alert",
  result: "✅ Result",
  daily: "📋 Daily Digest (envelope)",
  dailyItem: "📋 Daily Digest (item)",
};

const SAMPLE_VARS: Record<TemplateKey, Record<string, string>> = {
  signal: {
    header: "━━━━━━━━━━\n🔥 <b>VALUE BET RADAR</b>\n━━━━━━━━━━",
    footer: "\n━━━━━━━━━━\n<i>⚡ TipsterMax AI · v2.0</i>",
    competition: "Champions League",
    home: "Real Madrid",
    away: "Arsenal",
    market: "Over 2.5 Goals",
    prob: "78",
    ev: "+12.4",
    personas: "Quant · Scout · Maestro",
    confidence: "Alta",
    timing: "Pre-live",
    kickoffLine: "\n⏰ Sat 17:00",
    oddsInline: "  ·  💰 <b>1.95</b>",
    analysisBlock: "",
    score: "87",
    scoreBar: "████████░░",
    light: "🟢",
    lightLabel: "ENTRADA FORTE",
  },
  live: {
    header: "━━━━━━━━━━\n🔴 <b>LIVE INTELLIGENCE</b>\n━━━━━━━━━━\n<i>Sinal ao vivo · 35'</i>",
    footer: "━━━━━━━━━━\n<i>⚡ TipsterMax AI · v2.0</i>",
    competition: "Premier League",
    home: "Arsenal",
    away: "Chelsea",
    homeScore: "1",
    awayScore: "0",
    elapsed: "35",
    market: "Over 2.5 Goals",
    prob: "74",
    ev: "+9.2",
    personas: "Pulse · Quant",
    oddsInline: "  ·  💰 <b>1.95</b>",
    score: "81",
    scoreBar: "████████░░",
    light: "🟢",
    lightLabel: "ENTRADA FORTE",
  },
  result: {
    header: "━━━━━━━━━━\n✅ <b>RESULT VERIFIED · GREEN</b>\n━━━━━━━━━━",
    footer: "━━━━━━━━━━\n<i>⚡ TipsterMax AI · v2.0</i>",
    competition: "Premier League",
    home: "Arsenal",
    away: "Chelsea",
    homeScore: "2",
    awayScore: "1",
    market: "Over 2.5 Goals",
    oddsInline: "  ·  💰 <b>1.85</b>",
  },
  daily: {
    header: "━━━━━━━━━━\n📌 <b>INTELLIGENCE BRIEFING</b>\n━━━━━━━━━━\n<i>HOJE · Top 2 picks AI-curated</i>",
    footer: "━━━━━━━━━━\n<i>⚡ TipsterMax AI · v2.0</i>",
    date: "HOJE",
    count: "2",
    items:
      "⭐ <b>1. Real Madrid vs Arsenal</b>\n   🏆 Champions League · ⏰ 17:00\n   🎯 Over 2.5  ·  📊 <b>78%</b>  ·  💎 +12.4%\n   🧠 Alta  ·  💰 <b>1.95</b>\n\n<b>2. Liverpool vs City</b>\n   🏆 Premier League\n   🎯 BTTS  ·  📊 <b>71%</b>  ·  💎 +8.1%\n   🧠 Média  ·  💰 <b>1.85</b>",
  },
  dailyItem: {
    star: "⭐ ",
    index: "1",
    home: "Real Madrid",
    away: "Arsenal",
    competition: "Champions League",
    market: "Over 2.5 Goals",
    prob: "78",
    ev: "+12.4",
    confidence: "Alta",
    kickoffInline: " · ⏰ 17:00",
    oddsInline: "  ·  💰 <b>1.95</b>",
    score: "87",
    scoreBar: "███████░",
    light: "🟢",
    lightLabel: "ENTRADA FORTE",
  },
};

function applyTpl(tpl: string, vars: Record<string, string>): string {
  return tpl
    .replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? "")
    .replace(/\n{3,}/g, "\n\n");
}

export default function AdminTelegram() {
  const [text, setText] = useState(PRESETS[0].text);
  const [sending, setSending] = useState(false);
  const [silent, setSilent] = useState(false);
  const [withButton, setWithButton] = useState(true);
  const [buttonText, setButtonText] = useState("⚽ Abrir TipsterMax");
  const [buttonUrl, setButtonUrl] = useState(APP_URL);
  const [autoMode, setAutoMode] = useState<string | null>(null);
  const [sendingTest, setSendingTest] = useState(false);
  const [sendingTestCard, setSendingTestCard] = useState(false);

  // Filtros dinâmicos
  const ALL_CATEGORIES = [
    "elite_value",
    "premium",
    "recommended",
    "exploratory",
  ] as const;
  type FilterCfg = {
    min_probability: number;
    allowed_categories: string[];
    max_picks: number;
  };
  const [dailyCfg, setDailyCfg] = useState<FilterCfg>({
    min_probability: 0.7,
    allowed_categories: ["premium", "elite_value", "recommended", "exploratory"],
    max_picks: 5,
  });
  const [liveCfg, setLiveCfg] = useState<FilterCfg>({
    min_probability: 70,
    allowed_categories: ["premium", "elite_value"],
    max_picks: 3,
  });
  const [savingCfg, setSavingCfg] = useState<"daily" | "live" | null>(null);

  // Channel branding setup
  const [channelTitle, setChannelTitle] = useState(DEFAULT_CHANNEL_TITLE);
  const [channelDescription, setChannelDescription] = useState(
    DEFAULT_CHANNEL_DESCRIPTION,
  );
  const [channelPhotoUrl, setChannelPhotoUrl] = useState("");
  const [channelPinText, setChannelPinText] = useState(DEFAULT_PIN_TEXT);
  const [setupBusy, setSetupBusy] = useState<string | null>(null);
  const [setupResult, setSetupResult] = useState<
    | { ok: true; action: string; data: any; at: string }
    | { ok: false; action: string; message: string; at: string }
    | null
  >(null);

  // Dynamic templates state
  const [templates, setTemplates] = useState<Record<TemplateKey, string>>(TEMPLATE_DEFAULTS);
  const [activeTpl, setActiveTpl] = useState<TemplateKey>("signal");
  const [savingTpl, setSavingTpl] = useState(false);

  const runChannelAction = async (
    action:
      | "getChatInfo"
      | "setTitle"
      | "setDescription"
      | "setPhoto"
      | "pinMessage"
      | "unpinAll"
      | "applyAll",
    payload: Record<string, unknown> = {},
  ) => {
    setSetupBusy(action);
    try {
      const { data, error } = await supabase.functions.invoke(
        "telegram-channel-setup",
        { body: { action, ...payload } },
      );
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      toast.success(`Ação "${action}" executada ✅`);
      setSetupResult({
        ok: true,
        action,
        data,
        at: new Date().toLocaleTimeString("pt-BR"),
      });
      return data;
    } catch (e) {
      const message = e instanceof Error ? e.message : "erro desconhecido";
      toast.error(`Falha (${action}): ${message}`);
      setSetupResult({
        ok: false,
        action,
        message,
        at: new Date().toLocaleTimeString("pt-BR"),
      });
    } finally {
      setSetupBusy(null);
    }
  };

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("telegram_settings")
        .select("key,value")
        .in("key", ["daily_filters", "live_filters", "templates"]);
      for (const row of (data ?? []) as any[]) {
        const v = row.value || {};
        const cfg: FilterCfg = {
          min_probability: typeof v.min_probability === "number" ? v.min_probability : 0.7,
          allowed_categories: Array.isArray(v.allowed_categories)
            ? v.allowed_categories
            : [],
          max_picks: typeof v.max_picks === "number" ? v.max_picks : 5,
        };
        if (row.key === "daily_filters") setDailyCfg(cfg);
        if (row.key === "live_filters") setLiveCfg(cfg);
        if (row.key === "templates") {
          const stored = (row.value ?? {}) as Partial<Record<TemplateKey, string>>;
          setTemplates({
            signal: stored.signal || TEMPLATE_DEFAULTS.signal,
            live: stored.live || TEMPLATE_DEFAULTS.live,
            result: stored.result || TEMPLATE_DEFAULTS.result,
            daily: stored.daily || TEMPLATE_DEFAULTS.daily,
            dailyItem: stored.dailyItem || TEMPLATE_DEFAULTS.dailyItem,
          });
        }
      }
    })();
  }, []);

  const saveTemplates = async () => {
    setSavingTpl(true);
    try {
      const { error } = await supabase
        .from("telegram_settings")
        .upsert({ key: "templates", value: templates as any }, { onConflict: "key" });
      if (error) throw error;
      toast.success("Templates atualizados ✅ — próximos disparos usarão");
    } catch (e) {
      toast.error(`Falha: ${e instanceof Error ? e.message : "erro"}`);
    } finally {
      setSavingTpl(false);
    }
  };

  const resetTemplate = (key: TemplateKey) => {
    setTemplates({ ...templates, [key]: TEMPLATE_DEFAULTS[key] });
    toast.info(`Template ${key} restaurado (lembre de salvar)`);
  };

  const tplPreview = applyTpl(templates[activeTpl], SAMPLE_VARS[activeTpl]);

  const saveCfg = async (
    key: "daily_filters" | "live_filters",
    cfg: FilterCfg,
  ) => {
    setSavingCfg(key === "daily_filters" ? "daily" : "live");
    try {
      if (!cfg.allowed_categories.length) {
        toast.error("Selecione pelo menos uma categoria");
        return;
      }
      const { error } = await supabase
        .from("telegram_settings")
        .upsert({ key, value: cfg as any }, { onConflict: "key" });
      if (error) throw error;
      toast.success("Filtros atualizados ✅");
    } catch (e) {
      toast.error(`Falha ao salvar: ${e instanceof Error ? e.message : "erro"}`);
    } finally {
      setSavingCfg(null);
    }
  };

  const toggleCat = (cfg: FilterCfg, setCfg: (c: FilterCfg) => void, cat: string) => {
    const has = cfg.allowed_categories.includes(cat);
    setCfg({
      ...cfg,
      allowed_categories: has
        ? cfg.allowed_categories.filter((c) => c !== cat)
        : [...cfg.allowed_categories, cat],
    });
  };

  const charCount = text.length;
  const tooLong = charCount > 4096;

  const sendNow = async () => {
    if (!text.trim()) {
      toast.error("Escreva uma mensagem antes de enviar");
      return;
    }
    if (tooLong) {
      toast.error("Mensagem excede 4096 caracteres (limite do Telegram)");
      return;
    }
    setSending(true);
    try {
      const { data, error } = await supabase.functions.invoke("telegram-broadcast", {
        body: {
          chat_id: TELEGRAM_CHANNEL_ID,
          text,
          parse_mode: "HTML",
          disable_notification: silent,
          buttons:
            withButton && buttonText && buttonUrl
              ? [{ text: buttonText, url: buttonUrl }]
              : undefined,
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      toast.success("Mensagem enviada ao canal Telegram ✅");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Erro desconhecido";
      toast.error(`Falha ao enviar: ${msg}`);
    } finally {
      setSending(false);
    }
  };

  const triggerAuto = async (mode: "daily" | "live" | "results") => {
    setAutoMode(mode);
    try {
      const { data, error } = await supabase.functions.invoke(
        "telegram-auto-broadcast",
        { body: { mode } },
      );
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      if (data?.skipped) toast.info(`Nada a enviar: ${data.skipped}`);
      else if (data?.sent === 0) toast.info("Nenhuma novidade pra enviar agora");
      else toast.success(`Disparo ${mode}: ${data?.sent ?? data?.count ?? "OK"} mensagens enviadas`);
    } catch (e) {
      toast.error(`Falha (${mode}): ${e instanceof Error ? e.message : "erro"}`);
    } finally {
      setAutoMode(null);
    }
  };

  const sendTestSignal = async () => {
    setSendingTest(true);
    try {
      const matchId = "test";
      const { data, error } = await supabase.functions.invoke(
        "telegram-broadcast",
        {
          body: {
            chat_id: TELEGRAM_CHANNEL_ID,
            parse_mode: "HTML",
            disable_notification: true,
            template: {
              kind: "signal",
              competition: "Champions League",
              homeTeam: "Real Madrid",
              awayTeam: "Arsenal",
              market: "Over 2.5 Goals",
              probability: 0.78,
              odds: 1.95,
              timing: "Pre-live",
              kickoffLabel: "Sat 17:00",
              category: "elite_value",
            },
            button_rows: [
              [
                { text: "📊 Ver análise", url: `${APP_URL}/match/${matchId}` },
                { text: "⚡ Abrir app", url: APP_URL },
              ],
              [{ text: "💎 Entrar VIP", url: `${APP_URL}/plans` }],
            ],
          },
        },
      );
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      toast.success("Sinal de teste enviado ao canal ✅");
    } catch (e) {
      toast.error(`Falha no teste: ${e instanceof Error ? e.message : "erro"}`);
    } finally {
      setSendingTest(false);
    }
  };

  const sendTestCard = async () => {
    setSendingTestCard(true);
    try {
      const matchId = "test";
      const { data, error } = await supabase.functions.invoke(
        "telegram-broadcast",
        {
          body: {
            chat_id: TELEGRAM_CHANNEL_ID,
            parse_mode: "HTML",
            disable_notification: true,
            text: "💎 <b>ELITE VALUE RADAR</b> · Card premium teste\n🏆 Champions League · Sáb 17:00",
            card: {
              kind: "elite",
              competition: "UEFA Champions League",
              homeTeam: "Real Madrid",
              awayTeam: "Arsenal",
              homeLogo: "https://media.api-sports.io/football/teams/541.png",
              awayLogo: "https://media.api-sports.io/football/teams/42.png",
              market: "Over 2.5 Goals",
              probability: 0.78,
              odds: 1.95,
              category: "elite_value",
              kickoffLabel: "Sáb 17:00",
            },
            button_rows: [
              [
                { text: "📊 Ver análise", url: `${APP_URL}/match/${matchId}` },
                { text: "⚡ Abrir app", url: APP_URL },
              ],
              [{ text: "💎 Entrar VIP", url: `${APP_URL}/plans` }],
            ],
          },
        },
      );
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      toast.success("Card premium enviado ao canal ✅");
    } catch (e) {
      toast.error(`Falha no card: ${e instanceof Error ? e.message : "erro"}`);
    } finally {
      setSendingTestCard(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-3">
        <div>
          <h3 className="text-base font-semibold">Automações</h3>
          <p className="text-xs text-muted-foreground">
            Já rodam sozinhas via cron. Botões abaixo disparam manualmente pra testar.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={autoMode !== null}
            onClick={() => triggerAuto("daily")}
          >
            {autoMode === "daily" ? "Enviando..." : "🌅 Palpites do dia"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={autoMode !== null}
            onClick={() => triggerAuto("live")}
          >
            {autoMode === "live" ? "Enviando..." : "🔴 Alertas ao vivo"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={autoMode !== null}
            onClick={() => triggerAuto("results")}
          >
            {autoMode === "results" ? "Enviando..." : "✅ Resultados"}
          </Button>
        </div>
        <div className="text-[10px] text-muted-foreground space-y-0.5 pt-1">
          <p>• <b>Palpites do dia:</b> diariamente às 09:00 BRT (top 5 picks)</p>
          <p>• <b>Alertas ao vivo:</b> a cada 5 min (Premium ≥ 70% prob, deduplicado)</p>
          <p>• <b>Resultados:</b> a cada 15 min (palpites validados nas últimas 2h)</p>
        </div>
        <div className="pt-2 border-t border-border/50 space-y-2">
          <div>
            <Label className="text-xs font-medium">🧪 Enviar teste</Label>
            <p className="text-[10px] text-muted-foreground">
              Dispara 1 sinal premium fake (silencioso) pra validar AI Score,
              semáforo e botões inline com deep links.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={sendingTest}
              onClick={sendTestSignal}
            >
              {sendingTest ? "Enviando..." : "🧪 Texto"}
            </Button>
            <Button
              size="sm"
              disabled={sendingTestCard}
              onClick={sendTestCard}
            >
              {sendingTestCard ? "Renderizando..." : "🖼️ Card premium"}
            </Button>
          </div>
        </div>
      </Card>

      <Card className="p-4 space-y-4">
        <div>
          <h3 className="text-base font-semibold">Filtros dinâmicos</h3>
          <p className="text-xs text-muted-foreground">
            Ajuste threshold e categorias sem precisar redeploy. Aplicado imediatamente nos próximos disparos.
          </p>
        </div>

        {([
          { key: "daily_filters" as const, label: "🌅 Daily", cfg: dailyCfg, setCfg: setDailyCfg, probScale: "0–1" as const },
          { key: "live_filters" as const, label: "🔴 Live", cfg: liveCfg, setCfg: setLiveCfg, probScale: "0–100" as const },
        ]).map(({ key, label, cfg, setCfg, probScale }) => (
          <div key={key} className="rounded-md border p-3 space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">{label}</Label>
              <Badge variant="outline" className="text-[10px]">prob escala {probScale}</Badge>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-[10px] text-muted-foreground">Probabilidade mínima</Label>
                <Input
                  type="number"
                  step={probScale === "0–1" ? "0.01" : "1"}
                  min={0}
                  max={probScale === "0–1" ? 1 : 100}
                  value={cfg.min_probability}
                  onChange={(e) =>
                    setCfg({ ...cfg, min_probability: Number(e.target.value) })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[10px] text-muted-foreground">Máx. de picks</Label>
                <Input
                  type="number"
                  min={1}
                  max={20}
                  value={cfg.max_picks}
                  onChange={(e) =>
                    setCfg({ ...cfg, max_picks: Number(e.target.value) })
                  }
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-[10px] text-muted-foreground">Categorias permitidas</Label>
              <div className="grid grid-cols-2 gap-2">
                {ALL_CATEGORIES.map((cat) => (
                  <label
                    key={cat}
                    className="flex items-center gap-2 rounded-md border p-2 text-xs cursor-pointer"
                  >
                    <Checkbox
                      checked={cfg.allowed_categories.includes(cat)}
                      onCheckedChange={() => toggleCat(cfg, setCfg, cat)}
                    />
                    <span className="font-mono">{cat}</span>
                  </label>
                ))}
              </div>
            </div>

            <Button
              size="sm"
              className="w-full"
              disabled={savingCfg !== null}
              onClick={() => saveCfg(key, cfg)}
            >
              {savingCfg === (key === "daily_filters" ? "daily" : "live")
                ? "Salvando..."
                : `Salvar ${label}`}
            </Button>
          </div>
        ))}
      </Card>

      <Card className="p-4 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="text-base font-semibold">Broadcast Telegram</h3>
            <p className="text-xs text-muted-foreground">
              Canal: <span className="font-mono">@tipstermaxia</span>
            </p>
          </div>
          <Badge variant="secondary" className="text-xs">
            Conectado
          </Badge>
        </div>
      </Card>

      <Card className="p-4 space-y-3">
        <div>
          <h3 className="text-base font-semibold">Templates dinâmicos</h3>
          <p className="text-xs text-muted-foreground">
            Edite os layouts de cada tipo de mensagem. Use{" "}
            <code className="text-[10px]">{`{{placeholder}}`}</code> — o sistema
            substitui automaticamente nos disparos.
          </p>
        </div>

        <Tabs value={activeTpl} onValueChange={(v) => setActiveTpl(v as TemplateKey)}>
          <TabsList className="grid grid-cols-5 w-full h-auto">
            {(Object.keys(TEMPLATE_LABELS) as TemplateKey[]).map((k) => (
              <TabsTrigger key={k} value={k} className="text-[10px] px-1 py-1.5">
                {k}
              </TabsTrigger>
            ))}
          </TabsList>

          {(Object.keys(TEMPLATE_LABELS) as TemplateKey[]).map((k) => (
            <TabsContent key={k} value={k} className="space-y-3 mt-3">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-medium">{TEMPLATE_LABELS[k]}</Label>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-[10px] h-7"
                  onClick={() => resetTemplate(k)}
                >
                  ↺ Padrão
                </Button>
              </div>

              <Textarea
                value={templates[k]}
                onChange={(e) => setTemplates({ ...templates, [k]: e.target.value })}
                rows={10}
                className="font-mono text-[11px]"
              />

              <div className="rounded-md border border-border/60 p-2">
                <div className="text-[10px] text-muted-foreground mb-1">
                  Placeholders disponíveis:
                </div>
                <div className="flex flex-wrap gap-1">
                  {TEMPLATE_PLACEHOLDERS[k].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => {
                        setTemplates({
                          ...templates,
                          [k]: templates[k] + `{{${p}}}`,
                        });
                      }}
                      className="text-[10px] font-mono bg-muted hover:bg-muted/70 rounded px-1.5 py-0.5"
                    >
                      {`{{${p}}}`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-md border border-emerald-500/30 bg-emerald-500/5 p-3">
                <div className="text-[10px] text-emerald-400 font-medium mb-2">
                  Preview (com dados de exemplo)
                </div>
                <pre className="whitespace-pre-wrap text-[11px] leading-relaxed">
                  {tplPreview}
                </pre>
              </div>
            </TabsContent>
          ))}
        </Tabs>

        <Button
          className="w-full"
          disabled={savingTpl}
          onClick={saveTemplates}
        >
          {savingTpl ? "Salvando..." : "💾 Salvar todos os templates"}
        </Button>
      </Card>

      <Card className="p-4 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="text-base font-semibold">Setup do Canal</h3>
            <p className="text-xs text-muted-foreground">
              Foto, descrição, título e mensagem fixada via Bot API
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            disabled={setupBusy !== null}
            onClick={() => runChannelAction("getChatInfo")}
          >
            {setupBusy === "getChatInfo" ? "..." : "Verificar canal"}
          </Button>
        </div>

        <div className="space-y-1">
          <Label className="text-xs">Título do canal</Label>
          <Input
            value={channelTitle}
            onChange={(e) => setChannelTitle(e.target.value)}
            maxLength={128}
            placeholder="TipsterMax · AI Signals"
          />
          <div className="flex justify-end">
            <Button
              size="sm"
              variant="secondary"
              disabled={setupBusy !== null || !channelTitle.trim()}
              onClick={() =>
                runChannelAction("setTitle", { title: channelTitle.trim() })
              }
            >
              {setupBusy === "setTitle" ? "Aplicando..." : "Aplicar título"}
            </Button>
          </div>
        </div>

        <div className="space-y-1">
          <Label className="text-xs">Descrição (máx. 255 chars)</Label>
          <Textarea
            value={channelDescription}
            onChange={(e) => setChannelDescription(e.target.value)}
            rows={4}
            maxLength={255}
            className="text-xs"
          />
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-muted-foreground">
              {channelDescription.length}/255
            </span>
            <Button
              size="sm"
              variant="secondary"
              disabled={setupBusy !== null}
              onClick={() =>
                runChannelAction("setDescription", {
                  description: channelDescription,
                })
              }
            >
              {setupBusy === "setDescription" ? "Aplicando..." : "Aplicar descrição"}
            </Button>
          </div>
        </div>

        <div className="space-y-1">
          <Label className="text-xs">URL da foto do canal (JPG/PNG, quadrada)</Label>
          <Input
            value={channelPhotoUrl}
            onChange={(e) => setChannelPhotoUrl(e.target.value)}
            placeholder="https://.../logo-512.png"
          />
          <div className="flex justify-end">
            <Button
              size="sm"
              variant="secondary"
              disabled={setupBusy !== null || !channelPhotoUrl.trim()}
              onClick={() =>
                runChannelAction("setPhoto", {
                  photo_url: channelPhotoUrl.trim(),
                })
              }
            >
              {setupBusy === "setPhoto" ? "Aplicando..." : "Aplicar foto"}
            </Button>
          </div>
        </div>

        <div className="space-y-1">
          <Label className="text-xs">Mensagem fixada (HTML)</Label>
          <Textarea
            value={channelPinText}
            onChange={(e) => setChannelPinText(e.target.value)}
            rows={6}
            className="font-mono text-xs"
          />
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              variant="ghost"
              disabled={setupBusy !== null}
              onClick={() => runChannelAction("unpinAll")}
            >
              {setupBusy === "unpinAll" ? "..." : "Desafixar todas"}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={setupBusy !== null || !channelPinText.trim()}
              onClick={() =>
                runChannelAction("pinMessage", { pin_text: channelPinText })
              }
            >
              {setupBusy === "pinMessage" ? "Fixando..." : "Enviar e fixar"}
            </Button>
          </div>
        </div>

        <Button
          className="w-full"
          disabled={setupBusy !== null}
          onClick={() =>
            runChannelAction("applyAll", {
              title: channelTitle.trim() || undefined,
              description: channelDescription,
              photo_url: channelPhotoUrl.trim() || undefined,
              pin_text: channelPinText.trim() || undefined,
            })
          }
        >
          {setupBusy === "applyAll" ? "Aplicando tudo..." : "🚀 Aplicar tudo"}
        </Button>

        {setupResult && (
          <div
            className={`rounded-md border p-3 text-xs space-y-1 ${
              setupResult.ok
                ? "border-emerald-500/40 bg-emerald-500/5"
                : "border-destructive/40 bg-destructive/5"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-medium">
                {setupResult.ok ? "✅ Sucesso" : "❌ Erro"} ·{" "}
                <span className="font-mono">{setupResult.action}</span>
              </span>
              <span className="text-[10px] text-muted-foreground">
                {setupResult.at}
              </span>
            </div>
            <pre className="whitespace-pre-wrap break-all text-[10px] text-muted-foreground max-h-40 overflow-auto">
              {(setupResult as any).ok
                ? JSON.stringify(
                    (setupResult as any).data?.results ??
                      (setupResult as any).data,
                    null,
                    2,
                  )
                : (setupResult as any).message}
            </pre>
          </div>
        )}
      </Card>

      <Card className="p-4 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="text-base font-semibold">Broadcast Telegram</h3>
            <p className="text-xs text-muted-foreground">
              Canal: <span className="font-mono">@tipstermaxia</span>
            </p>
          </div>
          <Badge variant="secondary" className="text-xs">
            Conectado
          </Badge>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <Button
              key={p.id}
              variant="outline"
              size="sm"
              onClick={() => setText(p.text)}
            >
              {p.label}
            </Button>
          ))}
        </div>

        <div className="space-y-1">
          <Label className="text-xs">Mensagem (HTML permitido)</Label>
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={10}
            className="font-mono text-xs"
            placeholder="Digite sua mensagem... Tags HTML suportadas: <b>, <i>, <u>, <s>, <code>, <a href=''>"
          />
          <div className="flex justify-between text-[10px] text-muted-foreground">
            <span>HTML: &lt;b&gt;, &lt;i&gt;, &lt;a href=""&gt;</span>
            <span className={tooLong ? "text-destructive font-medium" : ""}>
              {charCount} / 4096
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="flex items-center justify-between gap-2 rounded-md border p-3">
            <div className="space-y-0.5">
              <Label className="text-xs font-medium">Modo silencioso</Label>
              <p className="text-[10px] text-muted-foreground">Não notifica os inscritos</p>
            </div>
            <Switch checked={silent} onCheckedChange={setSilent} />
          </div>
          <div className="flex items-center justify-between gap-2 rounded-md border p-3">
            <div className="space-y-0.5">
              <Label className="text-xs font-medium">Botão CTA</Label>
              <p className="text-[10px] text-muted-foreground">Abre link ao tocar</p>
            </div>
            <Switch checked={withButton} onCheckedChange={setWithButton} />
          </div>
        </div>

        {withButton && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <Input
              value={buttonText}
              onChange={(e) => setButtonText(e.target.value)}
              placeholder="Texto do botão"
            />
            <Input
              value={buttonUrl}
              onChange={(e) => setButtonUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>
        )}

        <Button onClick={sendNow} disabled={sending || tooLong} className="w-full">
          {sending ? "Enviando..." : "Enviar para o canal"}
        </Button>
      </Card>
    </div>
  );
}