import { useEffect, useState, useMemo } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { useWorldCupMode } from "@/contexts/WorldCupModeContext";
import {
  WorldCupCinematicHero,
  WorldCupPulse,
  WorldCupStatsCards,
  WorldCupBolaoPreview,
  WorldCupPredictionModal,
  WorldCupChampionPicker,
  WorldCupLeaderboardPreview,
  WorldCupOnboarding,
  NarrativeCacheHud,
} from "@/components/worldcup";
import { useWorldCupMatches, useWorldCupUserPredictions } from "@/hooks/useWorldCup";
import { useAuth } from "@/hooks/useAuth";
import { BreakingNews } from "@/components/BreakingNews";
import {
  WCMapIcon,
  WCChevronRightIcon,
  WCSparklesIcon,
} from "@/components/icons/WorldCupIcons";
import {
  WCILiveIcon,
  WCITacticalRadarIcon,
  WCIProbabilityIcon,
  WCIFeedIcon,
  WCITeamsIcon,
  WCIPulseIcon,
} from "@/components/icons/WorldCupIntelligenceIcons";

const INTEL_ICONS = {
  live: WCILiveIcon,
  radar: WCITacticalRadarIcon,
  prob: WCIProbabilityIcon,
  feed: WCIFeedIcon,
  teams: WCITeamsIcon,
  pulse: WCIPulseIcon,
} as const;

const IntelTile = ({
  to, label, desc, iconKey,
}: { to: string; label: string; desc: string; iconKey: keyof typeof INTEL_ICONS }) => {
  const Icon = INTEL_ICONS[iconKey];
  return (
    <Link
      to={to}
      className="group relative overflow-hidden rounded-2xl border border-border/50 bg-gradient-to-br from-card/80 via-card/50 to-background/60 p-3 backdrop-blur transition hover:border-primary/40 active:scale-[0.98]"
    >
      <div className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <div className="min-w-0">
          <div className="text-[12px] font-semibold leading-tight text-foreground">{label}</div>
          <div className="truncate text-[10px] text-muted-foreground">{desc}</div>
        </div>
      </div>
    </Link>
  );
};

/**
 * Home do Modo Copa 2026.
 * Header unificado é responsabilidade de <WorldCupDesktopTopNav /> (responsivo).
 * Esta página só renderiza o conteúdo abaixo do header global.
 */
const WorldCup2026 = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isTraveler } = useWorldCupMode();
  const { data: matches } = useWorldCupMatches("groups");
  const { data: userPredictions } = useWorldCupUserPredictions();

  const [searchParams] = useSearchParams();
  const activeView = searchParams.get("tab") || "copa";

  // Backward-compat: tabs antigas do hub do visitante → nova rota dedicada
  useEffect(() => {
    if (activeView === "mapa") navigate("/copa-2026/viajante?cat=transport", { replace: true });
    if (activeView === "docs") navigate("/copa-2026/viajante?cat=safety", { replace: true });
    if (activeView === "tools") navigate("/copa-2026/viajante", { replace: true });
  }, [activeView, navigate]);

  const [selectedMatch, setSelectedMatch] = useState<any>(null);
  const [showPredictionModal, setShowPredictionModal] = useState(false);
  const [showChampionPicker, setShowChampionPicker] = useState(false);

  const userPredictionIds = useMemo(
    () => new Set(userPredictions?.map((p) => p.match_id) || []),
    [userPredictions],
  );

  return (
    <div className="min-h-screen bg-background w-full max-w-full overflow-x-hidden">
      <WorldCupOnboarding onComplete={() => {}} />

      <div className="max-w-lg md:max-w-6xl mx-auto px-4 md:px-8 pb-24 md:pb-8 w-full overflow-hidden">
        {/* COPA — main view */}
        {activeView === "copa" && (
          <div className="space-y-4 md:space-y-6 pt-4 md:pt-6">
            <WorldCupCinematicHero />
            <WorldCupPulse />

            {/* Intelligence Hub — novas seções premium */}
            <div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3">
              <IntelTile to="/copa-2026/live" label="Live Center" desc="Momentum em tempo real" iconKey="live" />
              <IntelTile to="/copa-2026/radar" label="AI Radar" desc="Alertas táticos" iconKey="radar" />
              <IntelTile to="/copa-2026/simulator" label="Simulator" desc="Probabilidade de título" iconKey="prob" />
              <IntelTile to="/copa-2026/feed" label="World Feed" desc="Insights globais" iconKey="feed" />
              <IntelTile to="/copa-2026/selecoes" label="Seleções" desc="Análise por país" iconKey="teams" />
              <IntelTile to="/copa-2026/jogos" label="Jogos" desc="Calendário & predições" iconKey="pulse" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              <WorldCupStatsCards />
              <WorldCupBolaoPreview onSelectChampion={() => setShowChampionPicker(true)} />
            </div>

            {/* CTA Bolão & Experiências (não duplica top nav: agrega sub-experiências) */}
            <Link
              to="/copa-2026/bolao"
              className="block p-4 rounded-xl border border-primary/25 bg-primary/[0.04] hover:bg-primary/[0.07] transition-all active:scale-[0.99]"
            >
              <div className="flex items-center gap-3">
                <WCSparklesIcon className="h-6 w-6 text-primary" size={24} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground">Bolão & Experiências</p>
                  <p className="text-[11px] text-muted-foreground">
                    Cápsula do Tempo · Cards · Profeta · Pulse · Chain · Meetups
                  </p>
                </div>
                <WCChevronRightIcon className="h-4 w-4 text-muted-foreground" size={16} />
              </div>
            </Link>

            {/* CTA Hub do Visitante — só modo viajante */}
            {isTraveler && (
              <Link
                to="/copa-2026/viajante"
                className="block p-4 rounded-xl border border-border/50 bg-card/40 hover:bg-card/70 transition-all active:scale-[0.99]"
              >
                <div className="flex items-center gap-3">
                  <WCMapIcon className="h-6 w-6 text-foreground/70" size={24} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground">Hub do Visitante</p>
                    <p className="text-[11px] text-muted-foreground">
                      22 ferramentas para a viagem: visto, ingressos, mapa, frases, gorjeta…
                    </p>
                  </div>
                  <WCChevronRightIcon className="h-4 w-4 text-muted-foreground" size={16} />
                </div>
              </Link>
            )}
          </div>
        )}

        {/* SOCIAL */}
        {!isTraveler && activeView === "social" && (
          <div className="space-y-4 md:space-y-6 pt-4 md:pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              <WorldCupLeaderboardPreview />
              <Link
                to="/copa-2026/badges"
                className="p-4 rounded-xl border border-border/40 bg-card/40 hover:bg-card/60 transition-all flex items-center justify-between"
              >
                <div>
                  <p className="text-sm font-semibold text-foreground">Badges da Copa</p>
                  <p className="text-[11px] text-muted-foreground">Ver conquistas →</p>
                </div>
                <WCChevronRightIcon className="h-4 w-4 text-muted-foreground" size={16} />
              </Link>
            </div>
            {user && (
              <Link
                to="/copa-2026/perfil-previsoes"
                className="block p-4 rounded-xl border border-border/40 bg-card/40 hover:bg-card/60 transition-all"
              >
                <p className="text-sm font-semibold text-foreground">Meu perfil de previsões</p>
                <p className="text-[11px] text-muted-foreground">Veja seu desempenho na Copa →</p>
              </Link>
            )}
            <div>
              <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                Notícias da Copa
              </h2>
              <BreakingNews limit={10} />
            </div>
          </div>
        )}

        {/* NEWS */}
        {!isTraveler && activeView === "news" && (
          <div className="space-y-4 md:space-y-6 pt-4 md:pt-6">
            <BreakingNews limit={15} />
          </div>
        )}
      </div>

      <WorldCupPredictionModal
        match={selectedMatch}
        open={showPredictionModal}
        onOpenChange={setShowPredictionModal}
      />
      <WorldCupChampionPicker open={showChampionPicker} onOpenChange={setShowChampionPicker} />
      <NarrativeCacheHud />
    </div>
  );
};

export default WorldCup2026;
