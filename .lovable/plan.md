## Auditoria do Modo Copa 2026 — Gaps vs Super Prompt

### O que JÁ existe
| # | Seção do prompt | Rota atual | Status |
|---|---|---|---|
| 1 | Home Copa | `/copa-2026` | ✅ Cinemático (Hero, Pulse, Stats, Bolão, Hub) |
| 4 | Matches | `/copa-2026/jogos` | ✅ |
| 6 | Battle Cup (parcial) | `/copa-2026/bolao/*` | 🟡 Existe Bolão, falta "challenge de amigos" e XP global |
| 9 | Rankings | `/copa-2026/ranking` | ✅ |
| 11 | My Team (parcial) | `/copa-2026/viajante/meu-time` | 🟡 Só viajante |
| – | Lab IA | `/copa-2026/lab` | ✅ |
| – | Viajante (24 ferramentas) | `/copa-2026/viajante/*` | ✅ |
| – | Sistema de ícones | `WorldCupIntelligenceIcons.tsx` | ✅ (24 novos ícones já criados) |

### O que está FALTANDO (alto impacto)
| # | Seção | Justificativa |
|---|---|---|
| 2 | **Live Center** | Coração do app durante jogos — momentum, pressão, leitura tática |
| 3 | **AI Radar** | Engine de alertas inteligentes; combina stats + emoção + táticas |
| 5 | **Simulator** | Feature viral: simular toda a Copa, bracket dinâmico |
| 7 | **World Feed** | Feed estilo Reels com insights/clips/táticas |
| 8 | **Countries** | Páginas imersivas por seleção (análise, momentum, jogadores) |
| 10 | **News Hub** | Headlines geradas por IA + cards compartilháveis |
| 12 | **Premium Live** | Sala VIP de conversão |

---

## Plano — Fase 1 (esta entrega)

Entregar **5 das 7 seções faltantes** com qualidade visual final e estrutura modular pronta para receber dados reais. As outras (News Hub, Premium Live) ficam para Fase 2 por dependerem de edge functions IA dedicadas que justificam iteração própria.

### Novas rotas
```
/copa-2026/live           → WCLiveCenterPage
/copa-2026/radar          → WCAIRadarPage
/copa-2026/simulator      → WCSimulatorPage
/copa-2026/feed           → WCWorldFeedPage
/copa-2026/selecoes       → WCCountriesPage          (índice)
/copa-2026/selecoes/:code → WCCountryDetailPage      (página por seleção)
```

### Componentes novos (`src/components/worldcup/`)
- `live/PressureTimeline.tsx` — Timeline horizontal com gradiente vermelho/azul, linha animada de pressão por minuto.
- `live/MomentumGauge.tsx` — Medidor radial 0–100 com glow primary.
- `live/TacticalAlertCard.tsx` — Card com chip de tipo (offensive/defensive/emotional) + frase IA.
- `radar/RadarSweep.tsx` — Círculo concêntrico com sweep CSS animado + blips dos alertas.
- `radar/AlertFeedItem.tsx` — Item com ícone Intelligence + delta % + timestamp.
- `simulator/BracketView.tsx` — Bracket visual responsivo (oitavas → final).
- `simulator/SimulationCTA.tsx` — Botões "Simular tudo", "Caminho do meu time", "IA vs Eu".
- `simulator/ChampionProbabilityBar.tsx` — Barras horizontais top-8 prováveis campeões.
- `feed/WorldFeedCard.tsx` — Card vertical 9:16 estilo Reels (insight/stat/tactical).
- `countries/CountryHeroCard.tsx` — Banner com bandeira + atmosfera (gradient by mood).
- `countries/CountryMetricRow.tsx` — Linha com label + valor + delta.

### Visual DNA (unificado, sem quebrar nada existente)
- Reaproveita **`WorldCupIntelligenceIcons`** já criados.
- Tokens já presentes em `index.css` (`--primary`, `--card`, `--border`).
- Profundidade: `bg-gradient-to-br from-card/80 via-card/40 to-background/60` + `backdrop-blur-md`.
- Halo do estado live: `shadow-[0_0_24px_-6px_hsl(var(--primary)/0.45)]`.
- Animações com **framer-motion** já instalado (fade-in + scale-in stagger).
- Tipografia conforme memórias (`--metric-*`, escala Apple já vigente).
- **Zero hardcoded color** — tudo via tokens.

### Wiring de navegação
1. **`WorldCupDesktopTopNav`**: trocar lista `homeItems` por taxonomia nova de 6 chips visíveis:
   `Live` · `Radar` · `Jogos` · `Simulador` · `Feed` · `Seleções`.
   "Bolão / Ranking / Badges / Perfil" passam para menu "Mais" (sheet inferior em mobile, dropdown em desktop).
2. **`WorldCupBottomNavigation`**: já tem 5 slots. Atualizar para: `Home` · `Live` · `Radar` (center destaque) · `Feed` · `Seleções`. Bolão/Ranking ficam acessíveis pelo nav superior + pela home.
3. Cards da `HomeCopa` continuam navegando direto para suas rotas (já feito).

### Data layer (mock-first, hookable)
Cada página consome um hook em `src/hooks/worldcup/`:
- `useLiveCenter()` — retorna `{ matches, momentum, alerts }` com mock estático bem realista.
- `useAIRadar()` — `{ alerts: [{icon, title, delta, severity, ts}] }`.
- `useSimulator()` — `{ bracket, championProbabilities, runSimulation() }`.
- `useWorldFeed()` — `{ items: [{type, title, body, accent}] }`.
- `useCountries()` — `{ teams: [...] }` com base nas 48 seleções da Copa 2026.

Hooks ficam prontos para serem trocados por chamadas a edge functions sem mexer nas páginas. **Nenhuma chamada IA nesta fase** — entregamos a arquitetura visual e a estrutura de dados; a integração com Lovable AI fica para a Fase 2 (News Hub + Premium Live), onde IA é o core, não decoração.

### O que NÃO muda
- Branding, cores, contextos (`WorldCupModeContext`, `MascotContext`), subscription gating, Supabase schema, prediction system existente. Zero migration nesta fase.

---

## Fase 2 (próxima iteração, após validação visual)
- `News Hub` com edge function `wc-news-generator` (Gemini 3 Flash).
- `Premium Live` com gating de subscription + heatmaps premium.
- Integração real de live data via API-Football para alimentar Live Center e AI Radar.
- "Battle Cup challenges" (convite a amigos via deeplink + XP).

---

## Critérios de qualidade
- Cada nova página: header com back, hero específico, 2–4 seções modulares, footer com CTA contextual.
- Responsivo a partir de 360px; sem overflow-x.
- Stagger animation no mount (≤200ms total).
- Lighthouse perf não regride (lazy load por rota já garantido pelo App.tsx).

---

**Aprova essa Fase 1?** Posso começar a implementar imediatamente após o OK.
