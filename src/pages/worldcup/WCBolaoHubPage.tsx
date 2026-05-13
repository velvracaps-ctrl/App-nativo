import { useNavigate } from "react-router-dom";
import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import {
  WCSparklesIcon,
  WCCapsuleIcon,
  WCCardsIcon,
  WCProphetIcon,
  WCPulseIcon,
  WCChainIcon,
  WCMeetupsIcon,
} from "@/components/icons/WorldCupIcons";

const FEATURES = [
  { id: "capsula", label: "Cápsula do Tempo", description: "Guarde previsões até a final", icon: WCCapsuleIcon, color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
  { id: "cards",   label: "Cards Colecionáveis", description: "Colecione cards dos jogos",  icon: WCCardsIcon,   color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20" },
  { id: "profeta", label: "Ranking de Profeta", description: "Seu ranking de previsões",  icon: WCProphetIcon, color: "text-cyan-400",   bg: "bg-cyan-500/10 border-cyan-500/20" },
  { id: "pulse",   label: "Fan Pulse",          description: "Sentimento da torcida",      icon: WCPulseIcon,   color: "text-green-400",  bg: "bg-green-500/10 border-green-500/20" },
  { id: "chain",   label: "Chain Bets",         description: "Apostas com multiplicador",  icon: WCChainIcon,   color: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/20" },
  { id: "meetups", label: "Fan Meetups",        description: "Encontre outros torcedores", icon: WCMeetupsIcon, color: "text-pink-400",   bg: "bg-pink-500/10 border-pink-500/20" },
];

const WCBolaoHubPage = () => {
  const navigate = useNavigate();
  return (
    <WorldCupPageShell title="Exclusivo Copa" subtitle="6 experiências únicas da Copa 2026">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
          <WCSparklesIcon className="h-5 w-5 text-primary" size={20} />
        </div>
        <p className="text-[11px] text-muted-foreground">Toque em qualquer card para abrir</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
        {FEATURES.map((f) => (
          <button
            key={f.id}
            onClick={() => navigate(`/copa-2026/bolao/${f.id}`)}
            className={`${f.bg} p-3.5 rounded-xl border text-left transition-all hover:scale-[1.01] active:scale-[0.98]`}
          >
            <f.icon className={`h-5 w-5 mb-2 ${f.color}`} size={20} />
            <p className="text-sm font-medium text-foreground">{f.label}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-2">{f.description}</p>
          </button>
        ))}
      </div>
    </WorldCupPageShell>
  );
};

export default WCBolaoHubPage;
