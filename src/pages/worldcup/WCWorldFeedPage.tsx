import { motion } from "framer-motion";
import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { useWorldFeed, type FeedItem } from "@/hooks/worldcup/useWorldFeed";
import {
  WCIFeedIcon,
  WCIAICoreIcon,
  WCITacticalRadarIcon,
  WCIProbabilityIcon,
  WCIHighlightsIcon,
  WCIGlobalIcon,
  WCIMomentumIcon,
} from "@/components/icons/WorldCupIntelligenceIcons";
import { cn } from "@/lib/utils";

const ICONS: Record<string, any> = {
  aicore: WCIAICoreIcon,
  tactical: WCITacticalRadarIcon,
  probability: WCIProbabilityIcon,
  highlights: WCIHighlightsIcon,
  global: WCIGlobalIcon,
  momentum: WCIMomentumIcon,
};

const ACCENT_BG = {
  primary: "from-primary/30 via-primary/10 to-transparent",
  amber: "from-amber-500/30 via-amber-500/10 to-transparent",
  rose: "from-rose-500/30 via-rose-500/10 to-transparent",
  sky: "from-sky-500/30 via-sky-500/10 to-transparent",
  violet: "from-violet-500/30 via-violet-500/10 to-transparent",
} as const;

const ACCENT_TEXT = {
  primary: "text-primary",
  amber: "text-amber-300",
  rose: "text-rose-300",
  sky: "text-sky-300",
  violet: "text-violet-300",
} as const;

const FeedCard = ({ item, i }: { item: FeedItem; i: number }) => {
  const Icon = ICONS[item.iconKey] ?? WCIFeedIcon;
  return (
    <motion.article
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, delay: i * 0.04 }}
      className={cn(
        "relative overflow-hidden rounded-3xl border border-border/60 bg-card/70 p-4 backdrop-blur",
        "shadow-[0_10px_40px_-20px_rgba(0,0,0,0.6)]",
      )}
    >
      <div className={cn("pointer-events-none absolute inset-0 bg-gradient-to-br opacity-90", ACCENT_BG[item.accent])} />
      <div className="relative">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-background/50 backdrop-blur">
            <Icon className={cn("h-5 w-5", ACCENT_TEXT[item.accent])} />
          </div>
          <div className="flex flex-col">
            <span className={cn("text-[10px] font-semibold uppercase tracking-wider", ACCENT_TEXT[item.accent])}>{item.kind.replace("_", " ")}</span>
            <span className="text-[10px] text-muted-foreground">{item.meta}</span>
          </div>
        </div>

        <h3 className="mt-3 text-base font-semibold leading-tight text-foreground">{item.title}</h3>
        <p className="mt-1 text-[12px] leading-snug text-muted-foreground">{item.body}</p>

        <div className="mt-3 flex items-center gap-2 text-[10px] uppercase tracking-wider">
          <button className="rounded-full border border-border/60 bg-background/40 px-2 py-1 text-foreground hover:bg-background/60">Salvar</button>
          <button className="rounded-full border border-border/60 bg-background/40 px-2 py-1 text-foreground hover:bg-background/60">Compartilhar</button>
          <span className="ml-auto text-muted-foreground">Tap p/ expandir</span>
        </div>
      </div>
    </motion.article>
  );
};

const WCWorldFeedPage = () => {
  const { items } = useWorldFeed();
  return (
    <WorldCupPageShell title="World Feed" subtitle="Insights, táticas e tendências globais">
      <div className="mb-3 rounded-2xl border border-border/60 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-3">
        <div className="flex items-center gap-2">
          <WCIFeedIcon className="h-5 w-5 text-primary" />
          <p className="text-[12px] text-foreground">
            Conteúdo curado por <span className="font-semibold text-primary">TipsterMax Intelligence</span> — atualizado em tempo real.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {items.map((it, i) => <FeedCard key={it.id} item={it} i={i} />)}
      </div>
    </WorldCupPageShell>
  );
};

export default WCWorldFeedPage;
