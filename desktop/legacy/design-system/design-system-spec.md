# KASAM360 Design System — Liquid Glass / Apple HIG Specification v2.0

> **Output:** Frontend developer-ready design specification
> **Reference:** AGENTS.md §4 (Liquid Glass / Apple HIG)
> **Status:** Professional liquid-glass refinement of existing design system

---

## 1. COLOR PALETTE

### 1.1 Design Principles

| Rule | Implementation |
|---|---|
| **No generic AI blue** | Use Apple brand `#0A84FF` (dark) / `#007AFF` (light) |
| **No pure black #000** | Use `--bg-base: #0B0C0E` (dark) / `#FAFAFA` (light) |
| **No pure white #FFF** | Surfaces use slight warm tint: `#FFFFFF`, `#F5F5F7` |
| **No neon/desaturated** | Apple system colors only |
| **Dark + Light compatible** | Every component supports both modes |

### 1.2 Dark Mode Tokens (`--color-*`, `--bg-*`)

```css
/* ── Surface ── */
--bg-base:         #0B0C0E;
--bg-surface:      #16171A;
--bg-elevated:     #1F2024;
--bg-overlay:      #000000;

/* ── Border ── */
--border:          #26272B;
--border-strong:   #34353A;
--border-subtle:   #1A1B1E;

/* ── Text ── */
--text-primary:    #F5F5F7;
--text-secondary:  rgba(245, 245, 247, 0.64);
--text-tertiary:   rgba(245, 245, 247, 0.40);
--text-quaternary: rgba(245, 245, 247, 0.24);

/* ── Brand ── */
--brand:           #0A84FF;
--brand-hover:     #409CFF;
--brand-offset:    #0066CC;
--brand-ink:       #FFFFFF;

/* ── Semantic ── */
--success:         #30D158;
--warning:         #FF9F0A;
--danger:          #FF453A;
--info:            #64D2FF;
--purple:          #BF5AF2;
--pink:            #FF375F;
--yellow:          #FFD60A;

/* ── Glass ── */
--glass-thin:      rgba(255, 255, 255, 0.03);
--glass-regular:   rgba(255, 255, 255, 0.05);
--glass-thick:     rgba(255, 255, 255, 0.08);
--glass-heavy:     rgba(22, 23, 26, 0.68);
--glass-ultra:     rgba(31, 32, 36, 0.85);
```

### 1.3 Light Mode Tokens

```css
/* ── Surface ── */
--bg-base:         #FAFAFA;
--bg-surface:      #FFFFFF;
--bg-elevated:     #F5F5F7;
--bg-overlay:      #FFFFFF;

/* ── Border ── */
--border:          #E5E5EA;
--border-strong:   #D1D1D6;
--border-subtle:   #E8E8ED;

/* ── Text ── */
--text-primary:    #0A0B0F;
--text-secondary:  rgba(10, 11, 15, 0.64);
--text-tertiary:   rgba(10, 11, 15, 0.40);
--text-quaternary: rgba(10, 11, 15, 0.24);

/* ── Brand ── */
--brand:           #007AFF;
--brand-hover:     #0066CC;
--brand-offset:    #0055AA;
--brand-ink:       #FFFFFF;

/* ── Semantic ── */
--success:         #34C759;
--warning:         #FF9500;
--danger:          #FF3B30;
--info:            #32ADE6;
--purple:          #AF52DE;
--pink:            #FF2D55;
--yellow:          #FFCC00;

/* ── Glass ── */
---

## 3. TYPOGRAPHY

### 3.1 Font Stack

```css
/* System font stack (Apple HIG default) */
--font-sans: 'SF Pro Display', 'Inter Tight', 'Helvetica Neue', system-ui, -apple-system, sans-serif;

/* Fallback (Vite config: geist + @fontsource) */
font-family: 'Geist Variable', 'SF Pro Display', 'Inter Tight', sans-serif;
```

### 3.2 Type Scale

| Token | Size | Weight | Tracking | Leading | Usage |
|---|---|---|---|---|---|
| `title-1` | 28px | 600 | -0.02em | 1.15 | Page titles, hero headings |
| `title-2` | 22px | 600 | -0.01em | 1.2 | Section titles, screen headers |
| `headline` | 17px | 600 | -0.02em | 1.25 | Card titles, list items |
| `body` | 17px | 400 | -0.01em | 1.4 | Primary text, descriptions |
| `callout` | 16px | 400 | 0 | 1.35 | Supporting text, tooltips |
| `subheadline` | 15px | 400 | 0 | 1.35 | Secondary labels, meta |
| `footnote` | 13px | 400 | 0 | 1.35 | Fine print, notes |
| `caption-1` | 12px | 400 | 0 | 1.33 | Field labels, privacy hints |
| `caption-2` | 11px | 500 | 0.01em | 1.35 | Icons labels, breadcrumbs |

### 3.3 Typography Rules

| Rule | Implementation |
|---|---|
| **No font-weight 700** | Only 400, 500, 600 allowed |
| **Headline uppercase** | Only for `title-1`, `title-2` (large screens) |
| **tabular-nums** | All numeric values: `font-variant-numeric: tabular-nums` |
| **Letter-spacing** | Tight for titles (tracking -0.02), normal for body |
| **Line-height** | Respect per-type-scale; don't override |
| **Text truncation** | Use `line-clamp-2` or CSS `display: -webkit-box` |

### 3.4 Usage by Screen Tier

| Screen Tier | Primary Font | Secondary |
|---|---|---|
| Tier 1 (Dashboard) | title-1, title-2, headline | body, callout |
| Tier 2 (Forms) | headline, body, callout | subheadline, footnote |
| Tier 3 (Tables) | subheadline, caption-1, caption-2 | footnote |

---

## 4. SPACING SCALE (8px Base)

### 4.1 Spacing Tokens

```css
/* ── 4px ── */
--space-1: 4px;
--space-2: 8px;
--space-3: 12px;
--space-4: 16px;
--space-5: 20px;
--space-6: 24px;
--space-7: 28px;
--space-8: 32px;
--space-9: 36px;
--space-10: 40px;
--space-11: 44px;
--space-12: 48px;
--space-16: 64px;
--space-20: 80px;
--space-24: 96px;
```

### 4.2 Spacing Rules

| Rule | Implementation |
|---|---|
| **8px base grid** | All spacing is multiples of 4px |
| **Min 16px whitespace** | Every component has ≥16px padding on all sides |
| **No tight gaps** | Use 4px gaps only for icon-label pairs |
| **Consistent hierarchy** | Tier 1: 40px+ between sections |
| **Responsive scaling** | Tier 2+ screens scale by 1.5× |

### 4.3 Component Spacing Map

| Component | Padding | Gap |
|---|---|---|
| Card | `space-4` (16px) all sides | `space-3` (12px) between children |
| Modal | `space-6` (24px) all sides | `space-4` (16px) between fields |
| Button | `px-4` (16px) + `py-2` (8px) | — |
| Input | `px-4` (16px) all sides | `gap-1.5` (6px) between elements |
| Sidebar | `px-5` (20px) items | `py-3` (12px) between nav items |

--glass-thin:      rgba(255, 255, 255, 0.40);
--glass-regular:   rgba(255, 255, 255, 0.60);
--glass-thick:     rgba(255, 255, 255, 0.75);
--glass-heavy:     rgba(255, 255, 255, 0.85);
--glass-ultra:     rgba(255, 255, 255, 0.92);
```

### 1.4 Brand Marks & Usage

| Mark | Hex | Usage |
|---|---|---|
| Primary | `#0A84FF` (dark) / `#007AFF` (light) | Buttons, links, active states |
| Hover | `#409CFF` (dark) / `#0066CC` (light) | Hover states on brand elements |
| Offset | `#0066CC` (dark) / `#0055AA` (light) | Gradient start for AppleButton |
| Ink | `#FFFFFF` | Text on brand backgrounds |
| Success | `#30D158` / `#34C759` | Confirmations |
| Warning | `#FF9F0A` / `#FF9500` | Warnings, caution |
| Danger | `#FF453A` / `#FF3B30` | Errors, destructive actions |
| Info | `#64D2FF` / `#32ADE6` | Informational messages |

---

## 2. GLASS LAYERS (5-Tier System)

### 2.1 Design Philosophy

> "Every element floats in air. Layered transparency creates depth without heavy borders."
> — Apple HIG 2026 + KASAM360

### 2.2 Tier Definitions

| Tier | Context | Opacity | Use Case |
|---|---|---|---|
| **A — Thin** | Below-the-fold, ambient | 3% | Sidebar cards, low-priority |
| **B — Regular** | Default surface | 5% | Primary cards, inputs, modal bodies |
| **C — Thick** | Elevated content | 8% | Modal overlays, floating panels |
| **D — Heavy** | Full-bleed glass | 68% | Split panels, wizard sections |
| **E — Ultra** | Tier C fallback | 85% | `prefers-reduced-transparency` |

### 2.3 Dark Mode Glass Values

```css
--glass-thin:    rgba(255, 255, 255, 0.03);
--glass-regular: rgba(255, 255, 255, 0.05);
--glass-thick:   rgba(255, 255, 255, 0.08);
--glass-heavy:   rgba(22, 23, 26, 0.68);
--glass-ultra:   rgba(31, 32, 36, 0.85);
```

### 2.4 Light Mode Glass Values

```css
--glass-thin:    rgba(255, 255, 255, 0.40);
--glass-regular: rgba(255, 255, 255, 0.60);
--glass-thick:   rgba(255, 255, 255, 0.75);
--glass-heavy:   rgba(255, 255, 255, 0.85);
--glass-ultra:   rgba(255, 255, 255, 0.92);
```

### 2.5 Glass Physics (Mandatory `GlassSurface`)

```css
backdrop-filter: blur(40px) saturate(180%);
-webkit-backdrop-filter: blur(40px) saturate(180%);

border: 1px solid var(--border);
border-top-color: rgba(255, 255, 255, 0.14);

box-shadow:
  inset 0 1px 0 0 rgba(255, 255, 255, 0.10),
  inset 0 -1px 0 0 rgba(0, 0, 0, 0.20),
  0 20px 60px -10px rgba(0, 0, 0, 0.45),
  0 0 0 1px rgba(0, 0, 0, 0.35);
```

### 2.6 Tier A/B/C Fallback Strategy

| Tier | When | Implementation |
|---|---|---|
| **A — CSS Glass** | Always (default) | `backdrop-filter` + inner shadow |
| **B — SVG Refraction** | Chromium ONLY, fixed size, budget ≤3 | `feDisplacementMap` + specular rim |
| **C — Opaque** | `prefers-reduced-transparency`, WebKitGTK | Warm opaque surface (no blur) |

**Constraints:**
- Max 3 Tier B elements per screen
- Tier B disabled during scroll/animations
- WebKitGTK (Tauri Linux): SVG filters unsupported → Tier A only
- `IntersectionObserver` caches Tier B on-screen



## 3. TYPOGRAPHY

### 3.1 Font Stack

```css
/* System font stack (Apple HIG default) */
--font-sans: 'SF Pro Display', 'Inter Tight', 'Helvetica Neue', system-ui, -apple-system, sans-serif;

/* Fallback (Vite config: geist + @fontsource) */
font-family: 'Geist Variable', 'SF Pro Display', 'Inter Tight', sans-serif;
```

### 3.2 Type Scale

| Token | Size | Weight | Tracking | Leading | Usage |
|---|---|---|---|---|---|
| `title-1` | 28px | 600 | -0.02em | 1.15 | Page titles, hero headings |
| `title-2` | 22px | 600 | -0.01em | 1.2 | Section titles, screen headers |
| `headline` | 17px | 600 | -0.02em | 1.25 | Card titles, list items |
| `body` | 17px | 400 | -0.01em | 1.4 | Primary text, descriptions |
| `callout` | 16px | 400 | 0 | 1.35 | Supporting text, tooltips |
| `subheadline` | 15px | 400 | 0 | 1.35 | Secondary labels, meta |
| `footnote` | 13px | 400 | 0 | 1.35 | Fine print, notes |
| `caption-1` | 12px | 400 | 0 | 1.33 | Field labels, privacy hints |
| `caption-2` | 11px | 500 | 0.01em | 1.35 | Icons labels, breadcrumbs |

### 3.3 Typography Rules

| Rule | Implementation |
|---|---|
| **No font-weight 700** | Only 400, 500, 600 allowed |
| **Headline uppercase** | Only for `title-1`, `title-2` (large screens) |
| **tabular-nums** | All numeric values: `font-variant-numeric: tabular-nums` |
| **Letter-spacing** | Tight for titles (tracking -0.02), normal for body |
| **Line-height** | Respect per-type-scale; don't override |
| **Text truncation** | Use `line-clamp-2` or CSS `display: -webkit-box` |


### 4. SPACING SCALE (8px Base)

### 4.1 Spacing Tokens

```css
/* ── 4px ── */
--space-1: 4px;
--space-2: 8px;
--space-3: 12px;
--space-4: 16px;
--space-5: 20px;
--space-6: 24px;
--space-7: 28px;
--space-8: 32px;
--space-9: 36px;
--space-10: 40px;
--space-11: 44px;
--space-12: 48px;
--space-16: 64px;
--space-20: 80px;
--space-24: 96px;
```

### 4.2 Spacing Rules

| Rule | Implementation |
|---|---|
| **8px base grid** | All spacing is multiples of 4px |
| **Min 16px whitespace** | Every component has ≥16px padding on all sides |
| **No tight gaps** | Use 4px gaps only for icon-label pairs |
| **Consistent hierarchy** | Tier 1: 40px+ between sections |
| **Responsive scaling** | Tier 2+ screens scale by 1.5× |

### 4.3 Component Spacing Map

| Component | Padding | Gap |
|---|---|---|
| Card | `space-4` (16px) all sides | `space-3` (12px) between children |
| Modal | `space-6` (24px) all sides | `space-4` (16px) between fields |
| Button | `px-4` (16px) + `py-2` (8px) | — |
| Input | `px-4` (16px) all sides | `gap-1.5` (6px) between elements |
| Sidebar | `px-5` (20px) items | `py-3` (12px) between nav items |

### 3.4 Usage by Screen Tier

| Screen Tier | Primary Font | Secondary |
|---|---|---|
| Tier 1 (Dashboard) | title-1, title-2, headline | body, callout |
| Tier 2 (Forms) | headline, body, callout | subheadline, footnote |

### 5. COMPONENT SPECIFICATIONS

### 5.1 AppleButton

#### 5.1.1 Variants

| Variant | Background | Border | Text | Hover |
|---|---|---|---|---|
| `primary` | `linear-gradient(to bottom, var(--brand), var(--brand-offset))` | none | `var(--brand-ink)` | `from var(--brand-hover), to var(--brand)/85` |
| `ghost` | `transparent` | `1px solid var(--border)` | `var(--text-secondary)` | `var(--glass-regular)`, `text var(--text-primary)` |
| `secondary` | `var(--glass-regular)` | `1px solid var(--border)` | `var(--text-primary)` | `var(--glass-thick)` |

#### 5.1.2 Sizes

| Size | Height | Padding | Font | Border Radius |
|---|---|---|---|---|
| `sm` | 36px | `px-3.5` (14px) | 14px | 12px (lg) |
| `md` | 44px | `px-5` (20px) | 17px | 16px (xl) |
| `lg` | 52px | `px-6` (24px) | 19px | 24px (2xl) |

#### 5.1.3 States

| State | Visual |
|---|---|
| Default | Base styles |
| Hover | Scale 1.02, brightness +10% |
| Active | Scale 0.97, transition 100ms |
| Disabled | `opacity-40`, `cursor-not-allowed` |
| Loading | Spinner icon, text "Yükleniyor", disabled |

#### 5.1.4 Accessibility

- Focus ring: `2px solid var(--brand)`, offset 2px, `outline-none` on base
- Minimum hit target: 36×36px (sm), 44×44px (md), 52×52px (lg)
- `aria-busy` for loading state
- `type="button"` default (never `submit` unless explicitly in a form)

| Tier 3 (Tables) | subheadline, caption-1, caption-2 | footnote
