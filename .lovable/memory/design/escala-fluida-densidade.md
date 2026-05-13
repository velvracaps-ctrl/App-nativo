---
name: escala-fluida-densidade
description: Sistema fluido (clamp) que recalibra TODA a tipografia e densidade por breakpoint — root-size adapta de 13.5px (320px) a 16px (1280px), evitando texto grande demais em telas pequenas
type: design
---
## Recalibração responsiva global

### Root font-size fluido (index.css → html)
```css
font-size: clamp(13.5px, 0.78rem + 0.35vw, 16px);
```
Isso faz **toda** escala Tailwind (xs..5xl) mudar suavemente:
- 320px → ~13.5px
- 390px (iPhone padrão) → ~14.5px
- 768px (tablet) → ~15.5px
- 1280px+ (desktop) → 16px

### Breakpoint extra `xs` (tailwind.config.ts)
- `xs: 380px` — usado para destravar 1 passo a mais entre iPhone SE e iPhone padrão.

### Headings recalibrados
- h1: `text-base xs:text-lg sm:text-xl md:text-2xl lg:text-3xl`
- h2: `text-sm xs:text-base sm:text-lg md:text-xl lg:text-2xl`
- h3: `text-xs xs:text-sm sm:text-base md:text-lg lg:text-xl`
- h4: `text-xs sm:text-sm md:text-base lg:text-lg`
- h5/h6: ficam em xs/sm (auxiliares).
- `text-wrap: balance` aplicado a todos os headings.

### Spacing utilities adaptativos
- `.section-gap` → `py-2.5 xs:py-3 sm:py-4 md:py-6 lg:py-8`
- `.content-gap` → `space-y-2.5 xs:space-y-3 sm:space-y-4 md:space-y-5 lg:space-y-6`

### Tokens de densidade opcional (CSS vars)
- `.density-compact` → `--d-gap: 0.5rem; --d-pad: 0.625rem` (mobile) ; sobe a 0.625/0.75 em md+
- `.density-comfy` → `--d-gap: 0.75rem; --d-pad: 0.875rem` (mobile) ; sobe a 1/1rem em md+

### Regra
Nada de `text-4xl`/`text-5xl` no mobile sem checar layout — o clamp já reduz; usar headings via tags semânticas para herdar a escala.
