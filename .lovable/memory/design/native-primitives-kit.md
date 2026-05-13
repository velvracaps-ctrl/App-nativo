---
name: native-primitives-kit
description: Kit de 5 primitivos nativos inspirados em Waze (BottomSheet, QuickActionsGrid, DualCTA, FloatingBadge, FAB+ChipRow, RouteHeader) em src/components/native, com showcase em /native-kit
type: design
---

## Native Primitives Kit

Localização: `src/components/native/` (barrel em `index.ts`).
Showcase dev: `/native-kit` (rota não linkada na nav).

### Regra mestra
"Waze-like sem ser Waze": replicamos **padrões de interação** (sheet arrastável, grid de ações grandes, CTA dual, badge flutuante, FAB, chips horizontais, header origem→destino), mas mantemos a identidade TipsterMax (dark `#0E1117`, emerald `#10B981`, iconografia monoline).

### Componentes

| Componente | Quando usar |
|---|---|
| `NativeBottomSheet` | Detalhe de partida, filtros, painel de odds. snapPoints em vh, gestos com framer-motion, hápticos automáticos. |
| `QuickActionsGrid` | Hub de ações: home, dashboard, MatchDetail. 2–4 colunas, tons: emerald/amber/rose/sky/violet/orange/slate, suporte a badge premium. |
| `DualCTA` | Sempre que houver ação primária + secundária equivalentes (Salvar / Apostar). Modo `sticky` fixa no rodapé com backdrop blur. |
| `FloatingBadge` | Métrica ao vivo flutuante: streak, saldo virtual, partidas live agora. Pulse opcional. |
| `FloatingActionButton` | Ação principal contextual: Novo palpite, Criar batalha. Sempre acima da bottom nav via safe-area. |
| `FavoritesChipRow` | Chips horizontais scrolláveis: ligas favoritas, filtros rápidos. scroll-snap-x ativo por padrão. |
| `RouteHeader` | Header "Time A → Time B" com separador customizável (placar, VS, minuto). |

### Padrões obrigatórios
- Sempre usar `useHaptics()` para feedback tátil. No web vira no-op.
- Sempre respeitar `env(safe-area-inset-*)` em elementos fixed/sticky.
- Animações via framer-motion com `{ type: 'spring', stiffness: 320, damping: 32 }` (uniforme).
- Cores tonais (`emerald`, `amber`, etc) via mapas internos `TONE_*`. Tokens semânticos (`bg-card`, `text-foreground`) para tudo o resto. Zero `text-white`/`bg-black`.
- Tipografia consome tokens existentes (`metric-*`, `team-name`, `card-stat-*`).

### Próxima onda (não aplicada ainda)
- MatchDetail: `RouteHeader` + `NativeBottomSheet` + `DualCTA sticky`.
- Index home: `FloatingActionButton` + `FavoritesChipRow` + `FloatingBadge` (streak).
- Premium/Stats: `QuickActionsGrid` no topo.