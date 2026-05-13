---
name: escala-tipografia-jogos-cards
description: Escala responsiva dedicada para títulos, body e métricas em telas de jogos/cards — tokens --metric-* + utilities .metric-{xs..2xl}, .team-name, .league-label, .card-stat-{value,label}
type: design
---
## Tokens (src/styles/density-tokens.css)
- `--metric-xs..2xl`: tamanhos numéricos (placar, odds, KPIs) com breakpoints xs/sm/md/lg.
- `--team-name`, `--league-label`, `--card-stat-value`, `--card-stat-label`: tipografia de match cards.
- Cada var é recalibrada por breakpoint (mobile-first), evitando "saltos" como text-2xl em mobile.

## Utilities globais
- `.metric-xs|sm|md|lg|xl|2xl` — números: bold, tabular, slashed-zero, tracking -0.018em, line-height tight.
- `.team-name` — nome de time em card (font 600, leading 1.2).
- `.league-label` — chip/liga uppercase (tracking +0.04em).
- `.card-stat-value` / `.card-stat-label` — par valor/legenda padrão de KPI cards.

## Regra
- Nunca hardcodar `text-2xl font-bold` para placar/odds. Usar `.metric-lg`/`.metric-xl`.
- Nunca hardcodar `text-[10px]` para labels de stat. Usar `.card-stat-label`.
- Nomes de time = `.team-name` (não `text-sm font-semibold`).
- Mudar densidade do app inteiro = editar apenas `density-tokens.css`.
