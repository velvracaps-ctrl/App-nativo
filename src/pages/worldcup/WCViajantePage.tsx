import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import {
  WCCalendarIcon,
  WCShieldIcon,
  WCCurrencyIcon,
  WCMapIcon,
  WCGlobeIcon,
  WCChevronRightIcon,
  TravelerIcon,
} from "@/components/icons/WorldCupIcons";
import { Star, Search, X } from "lucide-react";
import { useFavoriteTools } from "@/hooks/worldcup/useFavoriteTools";

type CategoryId = "gameday" | "safety" | "food" | "transport" | "general";

interface Tool {
  slug: string;
  title: string;
  description: string;
  category: CategoryId;
  keywords?: string[];
}

const TOOLS: Tool[] = [
  // Gameday
  { slug: "pais",             title: "País",                description: "Configure seu país-base",       category: "gameday",   keywords: ["base","origem","brasil"] },
  { slug: "offline",          title: "Modo Offline",        description: "Dados essenciais sem rede",     category: "gameday",   keywords: ["sem internet","cache"] },
  { slug: "checklist",        title: "Checklist do Jogo",   description: "Não esqueça nada antes do jogo", category: "gameday",  keywords: ["lista","preparar"] },
  { slug: "ingressos",        title: "Meus Ingressos",      description: "Gerencie suas entradas",         category: "gameday",  keywords: ["ticket","entrada","bilhete"] },
  { slug: "bilhete-digital",  title: "Bilhete Digital",     description: "QR-code do ingresso",            category: "gameday",  keywords: ["qrcode","qr","ticket","ingresso"] },
  { slug: "bolsa",            title: "Verificador de Bolsa", description: "Política Clear Bag do estádio", category: "gameday",  keywords: ["clear bag","mochila","bagagem"] },
  // Safety
  { slug: "documentos",       title: "Cofre de Documentos", description: "Passaporte, visto, seguro",      category: "safety",   keywords: ["passaporte","rg","seguro viagem"] },
  { slug: "visa",             title: "Visto & Fronteira",   description: "Requisitos e dicas de entrada",  category: "safety",   keywords: ["visto","esta","b1","b2","imigração"] },
  { slug: "sos",              title: "SOS Emergência",      description: "Polícia, ambulância, embaixada", category: "safety",   keywords: ["911","emergencia","socorro","consulado"] },
  { slug: "fan-map",          title: "Mapa de Torcedores",  description: "Zonas seguras e fan-zones",      category: "safety",   keywords: ["fanzone","mapa","fan zone"] },
  // Food
  { slug: "dividir-conta",    title: "Dividir a Conta",     description: "Racha entre amigos",             category: "food",     keywords: ["racha","split","conta"] },
  { slug: "menu",             title: "Menu Lens",           description: "Traduza cardápios instantâneo",  category: "food",     keywords: ["cardapio","tradutor","camera"] },
  { slug: "alergias",         title: "Alerta de Alergias",  description: "Avise restrições no idioma local", category: "food", keywords: ["intolerancia","gluten","lactose"] },
  { slug: "gorjeta",          title: "Gorjeta",             description: "Quanto deixar em cada país",     category: "food",     keywords: ["tip","tipping","garcom"] },
  { slug: "moeda",            title: "Conversor de Moeda",  description: "Câmbio em tempo real",           category: "food",     keywords: ["cambio","dolar","peso","real","cad","usd"] },
  // Transport
  { slug: "transporte-status", title: "Status do Transporte", description: "Metrô, ônibus e voos",         category: "transport", keywords: ["metro","onibus","voo","aeroporto","trem"] },
  { slug: "tribo",            title: "Encontre sua Tribo",  description: "Outros torcedores por perto",    category: "transport", keywords: ["torcedor","amigos","encontro"] },
  { slug: "estadio",          title: "Transporte ao Estádio", description: "Como chegar antes do jogo",    category: "transport", keywords: ["chegar","uber","metro","estadio"] },
  // General
  { slug: "meu-time",         title: "Meu Time",            description: "Acompanhe seu favorito",         category: "general",   keywords: ["time","selecao","favorito"] },
  { slug: "timezone",         title: "Fuso Horário",        description: "Converta horários dos jogos",    category: "general",   keywords: ["fuso","horario","time zone"] },
  { slug: "cidades",          title: "Guia das Cidades",    description: "Sedes EUA, Canadá e México",     category: "general",   keywords: ["sedes","cidades","host"] },
  { slug: "frases",           title: "Frases Úteis",        description: "Português ⇄ inglês/espanhol",    category: "general",   keywords: ["traduzir","ingles","espanhol","frases"] },
];

const CATEGORIES: { id: CategoryId; title: string; icon: any; color: string; bg: string }[] = [
  { id: "gameday",   title: "Dia do Jogo",            icon: WCCalendarIcon, color: "text-amber-400",   bg: "bg-amber-500/10 border-amber-500/20"  },
  { id: "safety",    title: "Segurança & Documentos", icon: WCShieldIcon,   color: "text-red-400",     bg: "bg-red-500/10 border-red-500/20"      },
  { id: "food",      title: "Alimentação & Dinheiro", icon: WCCurrencyIcon, color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
  { id: "transport", title: "Transporte & Social",    icon: WCMapIcon,      color: "text-blue-400",    bg: "bg-blue-500/10 border-blue-500/20"    },
  { id: "general",   title: "Informações Gerais",     icon: WCGlobeIcon,    color: "text-purple-400",  bg: "bg-purple-500/10 border-purple-500/20" },
];

const WCViajantePage = () => {
  const [params] = useSearchParams();
  const filterParam = params.get("cat") as CategoryId | null;
  const [activeFilter, setActiveFilter] = useState<CategoryId | null>(filterParam);
  const [query, setQuery] = useState("");
  const { favorites, isFavorite, toggleFavorite } = useFavoriteTools();

  const visibleCategories = useMemo(
    () => (activeFilter ? CATEGORIES.filter((c) => c.id === activeFilter) : CATEGORIES),
    [activeFilter],
  );

  const favoriteTools = useMemo(
    () => TOOLS.filter((t) => favorites.includes(t.slug)),
    [favorites],
  );
  const categoryMap = useMemo(
    () => Object.fromEntries(CATEGORIES.map((c) => [c.id, c])),
    [],
  );

  const normalize = (s: string) =>
    s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const q = normalize(query.trim());
  const searchResults = useMemo(() => {
    if (!q) return [] as Tool[];
    return TOOLS.filter((t) => {
      const hay = normalize(
        [t.title, t.description, t.slug, ...(t.keywords ?? [])].join(" "),
      );
      return hay.includes(q);
    });
  }, [q]);
  const searching = q.length > 0;

  return (
    <WorldCupPageShell
      title="Hub do Visitante"
      subtitle={`${TOOLS.length} ferramentas para a Copa 2026`}
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
          <TravelerIcon className="h-5 w-5 text-primary" size={20} />
        </div>
        <p className="text-[11px] text-muted-foreground">
          Toque na estrela para favoritar e sincronizar entre dispositivos
        </p>
      </div>

      {/* Busca global */}
      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70 pointer-events-none" />
        <input
          type="search"
          inputMode="search"
          placeholder="Buscar ferramenta (ex.: visto, SOS, ingressos)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full h-10 pl-9 pr-9 rounded-xl bg-muted/40 border border-border/40 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary/40 focus:bg-muted/60 transition"
        />
        {query && (
          <button
            type="button"
            aria-label="Limpar busca"
            onClick={() => setQuery("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-background/60"
          >
            <X className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        )}
      </div>

      {/* Filtros por categoria (oculto durante busca) */}
      {!searching && (
      <div className="flex gap-2 overflow-x-auto pb-3 -mx-1 px-1 scrollbar-hide" style={{ minHeight: 44 }}>
        <button
          onClick={() => setActiveFilter(null)}
          className={`px-3 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
            activeFilter === null
              ? "bg-primary/15 text-primary border border-primary/30"
              : "bg-muted/40 text-muted-foreground border border-border/30"
          }`}
        >
          Tudo
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setActiveFilter(activeFilter === c.id ? null : c.id)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
              activeFilter === c.id
                ? "bg-primary/15 text-primary border border-primary/30"
                : "bg-muted/40 text-muted-foreground border border-border/30"
            }`}
          >
            <c.icon className={`h-3.5 w-3.5 ${c.color}`} size={14} />
            {c.title}
          </button>
        ))}
      </div>
      )}

      {/* Atalhos do top nav removidos para evitar duplicação com o WorldCupDesktopTopNav. */}

      {/* Resultados da busca */}
      {searching && (
        <section className="mb-2">
          <div className="flex items-center gap-2 mb-2.5 px-1">
            <Search className="h-4 w-4 text-primary" />
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Resultados
            </h2>
            <span className="text-[10px] text-muted-foreground/60">
              ({searchResults.length})
            </span>
          </div>
          {searchResults.length === 0 ? (
            <div className="p-6 text-center rounded-xl border border-dashed border-border/40 bg-muted/20">
              <p className="text-sm text-muted-foreground">
                Nenhuma ferramenta encontrada para "{query}"
              </p>
              <p className="text-[11px] text-muted-foreground/70 mt-1">
                Tente outro termo, como "visto", "metrô" ou "câmbio".
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
              {searchResults.map((tool) => {
                const cat = categoryMap[tool.category] as (typeof CATEGORIES)[number];
                const fav = isFavorite(tool.slug);
                return (
                  <div
                    key={`search-${tool.slug}`}
                    className={`${cat.bg} p-3.5 rounded-xl border relative transition-all hover:scale-[1.01] active:scale-[0.98]`}
                  >
                    <Link to={`/copa-2026/viajante/${tool.slug}`} className="block text-left">
                      <cat.icon className={`h-5 w-5 mb-2 ${cat.color}`} size={20} />
                      <p className="text-sm font-medium text-foreground pr-6">
                        {tool.title}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-2">
                        {tool.description}
                      </p>
                    </Link>
                    <button
                      type="button"
                      aria-label={fav ? "Remover dos favoritos" : "Adicionar aos favoritos"}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleFavorite(tool.slug);
                      }}
                      className="absolute top-2.5 right-2.5 p-1.5 rounded-full hover:bg-background/40 active:scale-90 transition"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          fav ? "text-amber-400 fill-amber-400" : "text-muted-foreground/60"
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Favoritos */}
      {!searching && !activeFilter && favoriteTools.length > 0 && (
        <section className="mb-5">
          <div className="flex items-center gap-2 mb-2.5 px-1">
            <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Meus Favoritos
            </h2>
            <span className="text-[10px] text-muted-foreground/60">
              ({favoriteTools.length})
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
            {favoriteTools.map((tool) => {
              const cat = categoryMap[tool.category] as (typeof CATEGORIES)[number];
              return (
                <div
                  key={`fav-${tool.slug}`}
                  className={`${cat.bg} p-3.5 rounded-xl border relative`}
                >
                  <Link to={`/copa-2026/viajante/${tool.slug}`} className="block">
                    <cat.icon className={`h-5 w-5 mb-2 ${cat.color}`} size={20} />
                    <p className="text-sm font-medium text-foreground pr-6">
                      {tool.title}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-2">
                      {tool.description}
                    </p>
                  </Link>
                  <button
                    type="button"
                    aria-label="Remover dos favoritos"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleFavorite(tool.slug);
                    }}
                    className="absolute top-2.5 right-2.5 p-1.5 rounded-full hover:bg-background/40 active:scale-90 transition"
                  >
                    <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {!searching && (
      <div className="space-y-5">
        {visibleCategories.map((cat) => {
          const items = TOOLS.filter((t) => t.category === cat.id);
          return (
            <section key={cat.id}>
              <div className="flex items-center gap-2 mb-2.5 px-1">
                <cat.icon className={`h-4 w-4 ${cat.color}`} size={16} />
                <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {cat.title}
                </h2>
                <span className="text-[10px] text-muted-foreground/60">({items.length})</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
                {items.map((tool) => {
                  const fav = isFavorite(tool.slug);
                  return (
                    <div
                      key={tool.slug}
                      className={`${cat.bg} p-3.5 rounded-xl border relative transition-all hover:scale-[1.01] active:scale-[0.98]`}
                    >
                      <Link to={`/copa-2026/viajante/${tool.slug}`} className="block text-left">
                        <cat.icon className={`h-5 w-5 mb-2 ${cat.color}`} size={20} />
                        <p className="text-sm font-medium text-foreground pr-6">
                          {tool.title}
                        </p>
                        <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-2">
                          {tool.description}
                        </p>
                        <WCChevronRightIcon
                          className="absolute bottom-3 right-3 h-3.5 w-3.5 text-muted-foreground/60"
                          size={14}
                        />
                      </Link>
                      <button
                        type="button"
                        aria-label={fav ? "Remover dos favoritos" : "Adicionar aos favoritos"}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleFavorite(tool.slug);
                        }}
                        className="absolute top-2.5 right-2.5 p-1.5 rounded-full hover:bg-background/40 active:scale-90 transition"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            fav
                              ? "text-amber-400 fill-amber-400"
                              : "text-muted-foreground/60"
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
      )}
    </WorldCupPageShell>
  );
};

export default WCViajantePage;
