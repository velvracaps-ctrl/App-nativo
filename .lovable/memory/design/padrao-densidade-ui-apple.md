---
name: padrao-densidade-ui-apple
description: Padrões globais de densidade (line-height, letter-spacing, padding) para UI compacta estilo Apple — aplicado via tokens em tailwind.config.ts, index.css e primitivos shadcn (Button/Card/Input/Badge/Textarea)
type: design
---
Densidade global "Apple-compact" aplicada em camada central — NUNCA editar componentes individuais para mudar tamanho/padding base; ajustar tokens.

## Tokens de tipografia (tailwind.config.ts → fontSize)
Cada token traz [size, lineHeight, letterSpacing, fontWeight]:
- xs   11px / 1.35 / 0       / 400
- sm   13px / 1.35 / -0.006  / 400
- base 15px / 1.4  / -0.012  / 400
- lg   17px / 1.25 / -0.02   / 600
- xl   19px / 1.2  / -0.024  / 600
- 2xl  22px / 1.15 / -0.026  / 600
- 3xl  26px / 1.1  / -0.03   / 700
- 4xl  30px / 1.05 / -0.032  / 700
- 5xl  38px / 1.0  / -0.034  / 700

## Headings (index.css)
- letter-spacing: -0.024em ; line-height: 1.15
- h1: text-base→2xl ; h2: text-sm→xl ; h3: text-xs→lg ; h4: text-xs→base
- p/span/li: line-height 1.4

## Primitivos shadcn (alturas/paddings)
- Button: default h-9 px-3.5 ; sm h-8 px-2.5 ; lg h-11 px-6 ; icon h-8 w-8 ; gap-1.5 ; tracking-tight leading-none
- Input: h-9 px-3 py-1.5 text-sm leading-none
- Textarea: min-h-72 leading-snug
- Card: header/content/footer p-4 (antes p-5) ; CardTitle text-base ; CardDescription text-xs leading-snug
- Badge: px-2 py-0.5 text-[11px] leading-none tracking-tight

## Spacing utilities
- .section-gap: py-3 sm:py-4 md:py-6 lg:py-8
- .content-gap: space-y-3 sm:space-y-4 md:space-y-5 lg:space-y-6

## Regra
Quando um banner/card/lista parecer "espaçado demais", revisar se está usando tokens; só usar padding ad-hoc quando a hierarquia visual exigir.
