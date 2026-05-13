# TipsterMax Design System

## Brand Identity
- **Product**: Premium AI-powered sports analytics platform
- **Tone**: Intelligent, professional, trustworthy, premium
- **Feel**: Calm confidence, data-driven, never salesy

## Visual Principles

### 1. Typography
- **Headings**: Semi-bold (600), tight tracking (-0.02em)
- **Body**: Regular (400), relaxed line-height (1.5)
- **Metrics/Numbers**: Bold (700), tabular-nums
- **Small text**: 12-14px, muted-foreground

### 2. Color Usage
- **Primary (Green)**: CTAs, success states, key metrics
- **Muted**: Backgrounds, secondary elements
- **Accent**: Warnings, attention (use sparingly)
- **Destructive**: Errors only

### 3. Spacing
- **Cards**: p-4 (compact) or p-6 (standard)
- **Sections**: py-8 or py-12
- **Element gaps**: gap-2 (tight), gap-4 (normal), gap-6 (loose)

### 4. Icons (Lucide React)
- **Style**: Outline only, never filled
- **Edges**: Rounded (stroke-linecap: round)
- **Stroke**: 1.75 (default), 2 for small icons, 1.5 for large
- **Size**: h-4 w-4 (default), h-3.5 w-3.5 (compact), h-5 w-5 (emphasis)
- Icons support the interface, never dominate it
- No emoji, cartoon or filled icons

### 5. Borders & Shadows
- **Borders**: border-border/40 (subtle) or border-border (visible)
- **Radius**: rounded-lg (default), rounded-xl (cards)
- **Shadows**: Minimal - shadow-sm for subtle elevation

### 5. Hierarchy Rules
- One primary CTA per section
- Secondary actions use ghost/outline variants
- Lock icons for premium features (never aggressive)

## Component Patterns

### Cards
```
- border-border/40 (not /50)
- bg-card/80 (slight transparency)
- p-4 for compact, p-6 for standard
```

### Buttons
```
- Primary: bg-primary text-primary-foreground
- Secondary: variant="outline" or variant="ghost"
- Premium CTAs: Never use "Upgrade NOW" - prefer "Conhecer Premium"
```

### Premium Locks
```
- Small lock icon (h-3.5 w-3.5)
- Muted foreground color
- Text: "Premium" or "Disponível no Premium"
- No pressure language
```

### Stats/Metrics
```
- Use tabular-nums for numbers
- Bold for values
- text-xs or text-sm for labels
- Color: primary for positive, muted for neutral
```

## Conversion Flow Rules
1. Show value first, ask for upgrade second
2. Free tier visible but secondary
3. Premium previews use subtle blur (blur-[6px])
4. CTAs are calm: "Ver análises", "Conhecer Premium", "Desbloquear"
5. Trust elements: user counts, accuracy rates, "Sem compromisso"
