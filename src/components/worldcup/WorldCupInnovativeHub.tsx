import { Link } from "react-router-dom";
import {
  WCSparklesIcon, 
  WCCapsuleIcon, 
  WCCardsIcon, 
  WCProphetIcon, 
  WCPulseIcon, 
  WCChainIcon, 
  WCMeetupsIcon,
  WCChevronRightIcon,
} from "@/components/icons/WorldCupIcons";

const FEATURES = [
  {
    id: "capsule",
    to: "/copa-2026/bolao/capsula",
    label: "Cápsula do Tempo",
    shortLabel: "Cápsula",
    icon: WCCapsuleIcon,
    color: "text-amber-400",
    bg: "bg-amber-500/10 border-amber-500/20",
    description: "Guarde previsões até a final",
  },
  {
    id: "cards",
    to: "/copa-2026/bolao/cards",
    label: "Cards Colecionáveis",
    shortLabel: "Cards",
    icon: WCCardsIcon,
    color: "text-purple-400",
    bg: "bg-purple-500/10 border-purple-500/20",
    description: "Colecione cards dos jogos",
  },
  {
    id: "prophet",
    to: "/copa-2026/bolao/profeta",
    label: "Ranking de Profeta",
    shortLabel: "Profeta",
    icon: WCProphetIcon,
    color: "text-cyan-400",
    bg: "bg-cyan-500/10 border-cyan-500/20",
    description: "Seu ranking de previsões",
  },
  {
    id: "pulse",
    to: "/copa-2026/bolao/pulse",
    label: "Fan Pulse",
    shortLabel: "Pulse",
    icon: WCPulseIcon,
    color: "text-green-400",
    bg: "bg-green-500/10 border-green-500/20",
    description: "Sentimento da torcida",
  },
  {
    id: "chain",
    to: "/copa-2026/bolao/chain",
    label: "Chain Bets",
    shortLabel: "Cadeia",
    icon: WCChainIcon,
    color: "text-orange-400",
    bg: "bg-orange-500/10 border-orange-500/20",
    description: "Apostas com multiplicador",
  },
  {
    id: "meetups",
    to: "/copa-2026/bolao/meetups",
    label: "Fan Meetups",
    shortLabel: "Meetups",
    icon: WCMeetupsIcon,
    color: "text-pink-400",
    bg: "bg-pink-500/10 border-pink-500/20",
    description: "Encontre outros torcedores",
  },
];

const WorldCupInnovativeHub = () => {
  return (
    <div className="space-y-4 w-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
          <WCSparklesIcon className="h-5 w-5 text-primary" size={20} />
        </div>
        <div>
          <h2 className="font-semibold text-foreground text-sm">Exclusivo Copa 2026</h2>
          <p className="text-[11px] text-muted-foreground">
            6 experiências únicas
          </p>
        </div>
      </div>

      {/* Feature grid - clean 2x3 */}
      <div className="grid grid-cols-2 gap-2.5">
        {FEATURES.map((feature) => (
          <Link
            key={feature.id}
            to={feature.to}
            aria-label={`Abrir ${feature.label}`}
            className={`relative p-3.5 rounded-xl border text-left transition-all ${feature.bg} hover:brightness-110 active:scale-[0.98]`}
          >
            <feature.icon className={`h-5 w-5 mb-2 ${feature.color}`} size={20} />
            <p className="text-sm font-medium text-foreground pr-5">{feature.shortLabel}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-1">
              {feature.description}
            </p>
            <WCChevronRightIcon
              className="absolute bottom-3 right-3 h-3.5 w-3.5 text-muted-foreground/60"
              size={14}
            />
          </Link>
        ))}
      </div>
    </div>
  );
};

export default WorldCupInnovativeHub;
