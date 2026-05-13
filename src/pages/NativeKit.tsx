import { useState } from "react";
import {
  Sparkles,
  Swords,
  Brain,
  Radio,
  BarChart3,
  Share2,
  Plus,
  Heart,
  Star,
  Trophy,
  Flame,
  Bookmark,
} from "lucide-react";
import {
  NativeBottomSheet,
  QuickActionsGrid,
  DualCTA,
  FloatingBadge,
  FloatingActionButton,
  FavoritesChipRow,
  RouteHeader,
} from "@/components/native";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

/**
 * Showcase dev — /native-kit
 * Não linkado na nav. Serve para QA visual dos primitivos nativos.
 */
const NativeKit = () => {
  const navigate = useNavigate();
  const [section, setSection] = useState<
    "header" | "grid" | "cta" | "badge" | "fab-chips" | "sheet"
  >("header");

  return (
    <div className="min-h-screen bg-background text-foreground pb-32">
      {/* Header origem → destino */}
      <RouteHeader
        from={{ label: "Flamengo", sublabel: "Casa" }}
        to={{ label: "Palmeiras", sublabel: "Visitante" }}
        separator={
          <span className="px-2 py-1 rounded-md bg-emerald-500/15 text-emerald-300 text-sm font-bold tabular-nums">
            1 - 0
          </span>
        }
        onBack={() => navigate(-1)}
        rightAction={
          <button
            type="button"
            className="h-9 w-9 inline-flex items-center justify-center rounded-full hover:bg-primary/10"
            aria-label="Compartilhar"
          >
            <Share2 className="h-4 w-4" />
          </button>
        }
      />

      <div className="px-4 py-5 space-y-8 max-w-md mx-auto">
        <header className="space-y-1">
          <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
            Design System • Onda Waze
          </p>
          <h1 className="text-2xl font-bold tracking-tight">Native Kit</h1>
          <p className="text-sm text-muted-foreground leading-snug">
            Primitivos reutilizáveis inspirados na linguagem nativa do Waze, com
            identidade TipsterMax preservada.
          </p>
        </header>

        {/* Navegação interna */}
        <FavoritesChipRow
          chips={[
            { id: "header", label: "Header", icon: <ChevronIcon />, active: section === "header", onClick: () => setSection("header") },
            { id: "grid", label: "Ações", icon: <Sparkles />, active: section === "grid", onClick: () => setSection("grid") },
            { id: "cta", label: "CTA Dual", icon: <Heart />, active: section === "cta", onClick: () => setSection("cta") },
            { id: "badge", label: "Badge", icon: <Flame />, active: section === "badge", onClick: () => setSection("badge") },
            { id: "fab-chips", label: "FAB+Chips", icon: <Plus />, active: section === "fab-chips", onClick: () => setSection("fab-chips") },
            { id: "sheet", label: "Sheet", icon: <Bookmark />, active: section === "sheet", onClick: () => setSection("sheet") },
          ]}
        />

        {section === "grid" && (
          <section className="space-y-3">
            <SectionTitle title="Grid de ações rápidas" subtitle="Estilo Waze 'O que você está vendo?'" />
            <div className="p-4 rounded-2xl bg-card border border-border/40">
              <QuickActionsGrid
                title="Atalhos"
                actions={[
                  { id: "1", label: "Novo palpite", icon: <Sparkles />, tone: "emerald", onClick: () => toast.success("Novo palpite") },
                  { id: "2", label: "Criar batalha", icon: <Swords />, tone: "rose", onClick: () => toast("Batalha") },
                  { id: "3", label: "IA Análise", icon: <Brain />, tone: "violet", premium: true, onClick: () => toast("IA Pro") },
                  { id: "4", label: "Ao vivo", icon: <Radio />, tone: "amber", badge: "3", onClick: () => toast("Live") },
                  { id: "5", label: "Stats", icon: <BarChart3 />, tone: "sky", onClick: () => toast("Stats") },
                  { id: "6", label: "Compartilhar", icon: <Share2 />, tone: "slate", onClick: () => toast("Share") },
                ]}
              />
            </div>
          </section>
        )}

        {section === "cta" && (
          <section className="space-y-3">
            <SectionTitle title="Dual CTA" subtitle="Botões split estilo Waze 'Sair depois / Ir agora'" />
            <div className="p-4 rounded-2xl bg-card border border-border/40">
              <DualCTA
                secondary={{ label: "Salvar palpite", icon: <Bookmark />, onClick: () => toast("Salvo") }}
                primary={{ label: "Apostar agora", icon: <Sparkles />, onClick: () => toast.success("Apostado!") }}
              />
            </div>
            <p className="text-xs text-muted-foreground px-1">
              Versão sticky aparece fixa no rodapé. Veja na seção "Sheet" o uso combinado.
            </p>
          </section>
        )}

        {section === "badge" && (
          <section className="space-y-3">
            <SectionTitle title="Floating Badge" subtitle="Métrica flutuante estilo Waze (1 km/h)" />
            <div className="p-4 rounded-2xl bg-card border border-border/40 min-h-[180px] relative overflow-hidden">
              <div className="text-xs text-muted-foreground">
                Badges fixos na tela (canto inferior). Olhe para os cantos →
              </div>
            </div>
            <FloatingBadge value="7" label="Streak" tone="amber" pulse position="bl" />
            <FloatingBadge value="R$1k" label="Saldo" tone="emerald" position="tr" offset={{ x: 16, y: 80 }} />
          </section>
        )}

        {section === "header" && (
          <section className="space-y-3">
            <SectionTitle title="Route Header" subtitle="Origem → Destino com separador customizável" />
            <div className="rounded-2xl bg-card border border-border/40 overflow-hidden">
              <RouteHeader
                from={{ label: "Manchester City" }}
                to={{ label: "Real Madrid" }}
                separator={<span className="text-[10px] uppercase tracking-wider font-bold text-amber-400">VS</span>}
                onBack={() => navigate(-1)}
                className="border-b-0"
              />
              <div className="p-4 text-xs text-muted-foreground">
                Header está no topo desta tela com placar 1-0. Acima vemos variante "VS".
              </div>
            </div>
          </section>
        )}

        {section === "fab-chips" && (
          <section className="space-y-3">
            <SectionTitle title="FAB + Chips" subtitle="Atalhos favoritos + ação flutuante" />
            <div className="p-4 rounded-2xl bg-card border border-border/40 space-y-3">
              <FavoritesChipRow
                chips={[
                  { id: "br", label: "Brasileirão", icon: <Trophy />, active: true },
                  { id: "pl", label: "Premier League", icon: <Star /> },
                  { id: "cl", label: "Champions", icon: <Trophy /> },
                  { id: "la", label: "La Liga", icon: <Star /> },
                  { id: "fav", label: "Favoritos", icon: <Heart /> },
                ]}
              />
              <p className="text-xs text-muted-foreground">
                FAB "Novo palpite" aparece no canto inferior direito desta tela.
              </p>
            </div>
            <FloatingActionButton
              icon={<Plus strokeWidth={2.5} />}
              ariaLabel="Novo palpite"
              label="Palpite"
              onClick={() => toast.success("Novo palpite!")}
            />
          </section>
        )}

        {section === "sheet" && (
          <SheetDemo />
        )}
      </div>
    </div>
  );
};

const SheetDemo = () => {
  const [open, setOpen] = useState(false);
  return (
    <section className="space-y-3">
      <SectionTitle title="Bottom Sheet" subtitle="3 snap points arrastáveis (18% / 55% / 92%)" />
      <div className="p-4 rounded-2xl bg-card border border-border/40 space-y-3">
        <p className="text-sm text-muted-foreground">
          Arraste a barrinha do sheet para alternar entre os snaps. Atalho: tap na barrinha
          cicla para o próximo snap.
        </p>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="w-full h-11 rounded-xl bg-emerald-500 text-white font-semibold"
        >
          {open ? "Fechar sheet" : "Abrir sheet"}
        </button>
      </div>

      {open && (
        <NativeBottomSheet
          open={open}
          snapPoints={[18, 55, 92]}
          defaultSnap={1}
          title="Flamengo × Palmeiras"
          subtitle="Brasileirão • 21h30"
          dismissible
          onClose={() => setOpen(false)}
        >
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-3 gap-2">
              {["1", "X", "2"].map((m, i) => (
                <button
                  key={m}
                  type="button"
                  className="h-16 rounded-2xl bg-muted/60 border border-border/40 flex flex-col items-center justify-center"
                >
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {m === "1" ? "Casa" : m === "X" ? "Empate" : "Fora"}
                  </span>
                  <span className="text-lg font-bold tabular-nums">
                    {[2.1, 3.4, 3.2][i]}
                  </span>
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-semibold">Estatísticas recentes</h4>
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 rounded-xl bg-muted/40 border border-border/30"
                >
                  <span className="text-sm">Indicador {i + 1}</span>
                  <span className="text-sm font-semibold tabular-nums">
                    {(Math.random() * 100).toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4">
            <DualCTA
              secondary={{ label: "Salvar", onClick: () => {} }}
              primary={{ label: "Confirmar palpite", icon: <Sparkles />, onClick: () => {} }}
            />
          </div>
        </NativeBottomSheet>
      )}
    </section>
  );
};

const SectionTitle = ({ title, subtitle }: { title: string; subtitle: string }) => (
  <div className="px-1">
    <h2 className="text-base font-semibold tracking-tight">{title}</h2>
    <p className="text-xs text-muted-foreground">{subtitle}</p>
  </div>
);

const ChevronIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 6l6 6-6 6" />
  </svg>
);

export default NativeKit;