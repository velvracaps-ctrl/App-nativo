---
name: tokens-densidade-centralizados
description: Único arquivo (src/styles/density-tokens.css) que centraliza TODAS as alturas, paddings, gaps e tamanhos tipográficos via CSS variables com overrides por breakpoint
type: design
---
## Arquivo único de tokens
**`src/styles/density-tokens.css`** — importado pelo `src/index.css` logo após `@tailwind utilities`.

### Categorias de tokens (em :root)
- **Tipografia**: `--fs-xs..5xl`, `--lh-xs..5xl`, `--tr-tight/tighter/snug/normal`
- **Alturas de controles**: `--h-xs/sm/md/lg/xl`
- **Paddings**: `--pad-x-xs..xl`, `--pad-y-xs..xl`
- **Card**: `--card-pad`, `--card-gap`
- **Ritmo**: `--gap-xs..xl`, `--section-py`, `--content-gap`
- **Radius**: `--r-sm/md/lg/xl`

### Overrides por breakpoint (no próprio arquivo, sem @layer)
- 380px (xs), 640px (sm), 768px (md), 1024px (lg)
- TODOS os tokens podem ser sobrescritos por breakpoint num único lugar.

### Variantes de densidade local
- `.density-compact` / `.density-comfy` redefinem `--card-pad`, `--h-md`, etc.

### Como os componentes consomem
- **Tailwind fontSize** (`tailwind.config.ts`) referencia diretamente as vars:
  `text-base` = `font-size: var(--fs-base); line-height: var(--lh-base); ...`
- **Button**: `h-control-md`, `[padding-inline:var(--pad-x-md)]`
- **Input/Textarea**: `h-control-md`, `[padding-inline:var(--pad-x-md)]`, `[padding-block:var(--pad-y-md)]`
- **Card**: `pad-card` (= `padding: var(--card-pad)`)
- **Badge**: `[padding-inline:var(--pad-x-sm)]`, `text-token-xs`
- **Section/Content**: `.section-gap` e `.content-gap` agora puxam de `--section-py`/`--content-gap`

### Utilitários expostos
`text-token-{xs..3xl}`, `h-control-{sm..xl}`, `pad-card`, `pad-card-x`, `pad-card-y`, `section-gap`, `content-gap`.

### Regra
NUNCA hardcodear `h-10`, `p-5`, `text-[15px]`, etc. em primitivos shadcn ou layouts globais. Editar apenas `src/styles/density-tokens.css` para mudar a densidade do app inteiro.
