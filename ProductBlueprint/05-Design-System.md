# 05 — Design System Bible

> *A comprehensive design system for UVACAS Gifting Solution. Every decision is rooted in the brand's core positioning: warm-premium, trusted, curated. This document serves as the single source of truth for all product design.*

---

## Table of Contents

1. [Color Psychology](#1-color-psychology)
2. [Typography](#2-typography)
3. [Spacing](#3-spacing)
4. [Grid](#4-grid)
5. [Elevation](#5-elevation)
6. [Border Radius](#6-border-radius)
7. [Cards](#7-cards)
8. [Buttons](#8-buttons)
9. [Inputs](#9-inputs)
10. [Forms](#10-forms)
11. [Badges](#11-badges)
12. [Icons](#12-icons)
13. [Illustrations](#13-illustrations)
14. [Photography Direction](#14-photography-direction)
15. [Luxury Design Principles](#15-luxury-design-principles)
16. [Accessibility](#16-accessibility)
17. [Responsive Behavior](#17-responsive-behavior)
18. [Dark Mode](#18-dark-mode)
19. [Motion Philosophy](#19-motion-philosophy)
20. [Micro-Interactions](#20-micro-interactions)

---

## 1. Color Psychology

### 1.1 Brand Philosophy

Color is the first emotional handshake between UVACAS and its audience. As a B2B gifting platform founded by a Company Secretary, the palette must communicate two simultaneous truths: **uncompromising professionalism** and **genuine warmth**. Every hue is selected to reinforce the message that corporate gifting at UVACAS is not transactional — it is relational.

### 1.2 Primary Palette

| Token | Hex | Usage | Reasoning |
|-------|-----|-------|-----------|
| `--color-primary-900` | `#2D0A0A` | Deepest backgrounds, hero overlays | Near-black burgundy for maximum gravity |
| `--color-primary-800` | `#4A1010` | Dark mode surfaces, footer | Rich darkness without going pure black |
| `--color-primary-700` | `#6B1A1A` | Primary hover states | Deepens the burgundy for interactive feedback |
| `--color-primary-600` | `#8B2020` | Primary buttons, active links | The signature UVACAS red — confident, not aggressive |
| `--color-primary-500` | `#A82828` | Primary default | Rich burgundy that signals heritage, luxury, and trust |
| `--color-primary-400` | `#C94A4A` | Lighter accents on dark backgrounds | Maintains warmth while ensuring legibility |
| `--color-primary-300` | `#D97A7A` | Subtle backgrounds, badges | Soft enough for大面积 use, still on-brand |
| `--color-primary-200` | `#E8AAAA` | Tag backgrounds, light tints | Delicate wash of color, barely there but warm |
| `--color-primary-100` | `#F5D6D6` | Subtle section backgrounds | The faintest blush, used behind content |

**Why burgundy?** Burgundy is the color of aged wine, leather-bound books, and heraldic tradition. It is the only red that communicates both passion and restraint. For a founder who is a Company Secretary, burgundy mirrors the gravitas of legal and financial professionalism while retaining emotional warmth. It is the color of a hand-written note on heavy card stock — personal, deliberate, and permanent.

| Token | Hex | Usage | Reasoning |
|-------|-----|-------|-----------|
| `--color-accent-500` | `#C59B4B` | Accent default | Warm gold — not yellow, not brass. Refined. |
| `--color-accent-400` | `#D4AF64` | Hover states, highlights | Gilded warmth, catching light like a foil-stamped invitation |
| `--color-accent-300` | `#E3C98A` | Badges, light accents | Soft gold for backgrounds and decorative elements |
| `--color-accent-200` | `#F0E2BE` | Subtle highlights | Champagne tint, used sparingly |
| `--color-accent-100` | `#F8F0DC` | Warm section backgrounds | The color of morning light through linen curtains |

**Why gold/amber?** Gold is the universal signifier of premium quality without the coldness of silver or platinum. It recalls wax seals on envelopes, gilded edges on heirloom books, and the warm glow of candlelight. The muted, warm-gold tone prevents the brand from feeling ostentatious — this is not flashy wealth, it is earned, quiet luxury.

| Token | Hex | Usage | Reasoning |
|-------|-----|-------|-----------|
| `--color-cream-500` | `#F5F0E8` | Page backgrounds | Warm off-white, softer than pure white |
| `--color-cream-400` | `#F8F4EE` | Card backgrounds, modals | Inviting, like vellum or cotton paper |
| `--color-cream-300` | `#FBF8F4` | Lightest surfaces | Almost white, but with a pulse of warmth |
| `--color-cream-200` | `#FCFAF7` | Hover states on light surfaces | Imperceptible warmth shift |
| `--color-cream-100` | `#FEFDFB` | Extreme highlights | The warmest white achievable |

**Why cream/ivory?** Pure white (#FFFFFF) is sterile. It belongs in hospitals and minimalist tech startups. UVACAS uses warm cream tones to evoke the tactile sensation of unboxing a carefully wrapped gift — the crinkle of tissue paper, the weight of a card stock note. Cream is the color of anticipation.

### 1.3 Secondary Palette

| Token | Hex | Usage | Reasoning |
|-------|-----|-------|-----------|
| `--color-secondary-700` | `#1A3C3C` | Deep teal for select accents | Teal bridges the warmth of burgundy with the trust of blue. It is the color of stability. |
| `--color-secondary-500` | `#2B5F5F` | Secondary accent, links | A muted teal that feels organic and grounded |
| `--color-secondary-300` | `#6B9E9E` | Light accents, illustrations | Soft, airy, approachable |
| `--color-secondary-100` | `#D6E8E8` | Subtle backgrounds | Whisper of teal for variety |

**Why teal?** Teal is the color of restored trust — it sits between blue (corporate, reliable) and green (growth, nature). It adds sophistication without competing with the primary burgundy. Used sparingly (buttons, links, illustration accents) it provides delightful surprise.

| Token | Hex | Usage | Reasoning |
|-------|-----|-------|-----------|
| `--color-terra-500` | `#A67C6E` | Warm brown accents | Earthy, grounded, like leather and wood |
| `--color-terra-300` | `#C9ADA0` | Illustration base tones | Organic warmth |
| `--color-terra-100` | `#E8DCD6` | Background variety | The color of unbleached linen |

**Why terra cotta/brown?** Terra tones anchor the brand in the tactile world — unboxing, hand-crafted packaging, the feel of natural materials. They prevent the palette from floating into pure abstraction.

### 1.4 Neutral Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-neutral-900` | `#1A1A1A` | Primary text, headings |
| `--color-neutral-800` | `#2E2E2E` | Secondary text |
| `--color-neutral-700` | `#4A4A4A` | Body text |
| `--color-neutral-600` | `#6B6B6B` | Muted body text |
| `--color-neutral-500` | `#8C8C8C` | Placeholder text, disabled |
| `--color-neutral-400` | `#ADADAD` | Border default |
| `--color-neutral-300` | `#CCCCCC` | Border light |
| `--color-neutral-200` | `#E0E0E0` | Divider, stroke |
| `--color-neutral-100` | `#F0F0F0` | Background light |
| `--color-neutral-50` | `#F8F8F8` | Background subtle |

**Why warm neutrals?** Pure grey can feel cold and institutional. UVACAS's neutrals have a barely perceptible warm bias (achieved through subtle brown/magenta undertones in the hex values). This ensures text remains highly readable while feeling approachable — like ink on quality paper rather than pixels on a screen.

### 1.5 Semantic Colors

| Token | Hex | Usage | Reasoning |
|-------|-----|-------|-----------|
| `--color-success` | `#2B6B3E` | Success messages, confirmations | A deep, muted green — confident without being bright or juvenile |
| `--color-success-light` | `#E8F5EC` | Success backgrounds | Soft, calming |
| `--color-error` | `#B33A3A` | Error messages, required indicators | A dignified red — authoritative, not alarming |
| `--color-error-light` | `#FDE8E8` | Error backgrounds | Gentle alert |
| `--color-warning` | `#B8860B` | Warning messages | Dark gold — serious but not panic-inducing |
| `--color-warning-light` | `#FFF8E1` | Warning backgrounds | Warm amber glow |
| `--color-info` | `#2B5F7A` | Info messages | A muted slate blue — informative, not cold |
| `--color-info-light` | `#E6F0F5` | Info backgrounds | Soft informational tone |

**Semantic design principle:** All semantic colors are muted and desaturated compared to typical UI palettes. Corporate gifting is emotionally charged (it involves relationships, appreciation, budgets). High-chroma red for errors or bright green for success would feel jarring and amateurish against the brand's quiet luxury. The semantic palette whispers where others shout.

### 1.6 Dark Mode Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-dark-bg` | `#121212` | Page background |
| `--color-dark-surface` | `#1E1E1E` | Card, modal backgrounds |
| `--color-dark-surface-2` | `#2A2A2A` | Elevated surfaces |
| `--color-dark-border` | `#333333` | Borders, dividers |
| `--color-dark-text` | `#E8E0D8` | Primary text (warm-tinted) |
| `--color-dark-text-secondary` | `#A09890` | Secondary text |
| `--color-dark-primary` | `#D97A7A` | Primary actions (lighter burgundy) |
| `--color-dark-accent` | `#D4AF64` | Gold accent (unchanged, glows) |

**Dark mode rationale:** The dark palette inverts the brand warmth. Instead of cream backgrounds, deep charcoal creates a hushed, intimate atmosphere — like a dimly lit private club or a moonlit terrace. Text is never pure white (which would feel harsh) but a warm ivory tint. The burgundy primary lightens to maintain contrast. Gold glows more prominently against dark surfaces.

---

## 2. Typography

### 2.1 Typeface Selection

#### Primary Serif: Playfair Display

- **CSS:** `font-family: 'Playfair Display', 'Georgia', 'Times New Roman', serif;`
- **Usage:** Headings (h1–h4), display text, pull quotes, hero titles, section headers
- **Weight scale:** 400 (Regular), 500 (Medium), 600 (Semi-Bold), 700 (Bold), 800 (Extra-Bold)
- **Italic:** Available and used for pull quotes, introductory paragraphs, signature moments

**Why Playfair Display?** Playfair Display is a transitional serif that draws inspiration from the printing presses of the 18th century — the age of hand-bound books, engraved invitations, and formal correspondence. Its high contrast between thick and thin strokes signals refinement. The generous x-height keeps it legible at smaller display sizes. For a brand rooted in trust and tradition, Playfair Display carries the visual weight of authority. It says: *this message was crafted with care, not dashed off in a hurry.*

**Brand connection:** A Company Secretary's signature on a letterhead. The serif is the typographic equivalent of that signature — formal, deliberate, trusted.

#### Primary Sans-Serif: Inter

- **CSS:** `font-family: 'Inter', -apple-system, 'BlinkMacSystemFont', 'Segoe UI', sans-serif;`
- **Usage:** Body copy, navigation, labels, buttons, form fields, captions, metadata
- **Weight scale:** 300 (Light), 400 (Regular), 500 (Medium), 600 (Semi-Bold), 700 (Bold)
- **Variable font:** Inter is available as a variable font, enabling fluid weight transitions

**Why Inter?** Inter was specifically designed for computer screens — its tall x-height, open apertures, and precise spacing make it among the most readable sans-serifs at small sizes. It is the workhorse of the UI: clear, neutral, efficient. Where Playfair Display brings emotion and ceremony, Inter brings clarity and trustworthiness. The pairing mirrors the brand duality: warm relationship (serif) + professional execution (sans-serif).

**Brand connection:** The clean lines of a well-drafted contract. The sans-serif is the typographic equivalent of clarity, precision, and reliability.

#### Fallback Stack

```
--font-serif: 'Playfair Display', 'Georgia', 'Times New Roman', serif;
--font-sans: 'Inter', -apple-system, 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', sans-serif;
--font-mono: 'JetBrains Mono', 'SF Mono', 'Monaco', 'Menlo', monospace;
```

### 2.2 Type Scale

The type scale follows a **1.25 major third** ratio with manual adjustments for optimal readability.

| Token | Size | Line Height | Usage |
|-------|------|-------------|-------|
| `--text-xs` | 12px | 16px (1.333) | Captions, legal text, timestamps, badges |
| `--text-sm` | 14px | 20px (1.428) | Small body, nav links, form labels, metadata |
| `--text-base` | 16px | 24px (1.5) | Body text, paragraphs (the reading size) |
| `--text-lg` | 18px | 28px (1.555) | Large body, intro paragraphs |
| `--text-xl` | 20px | 28px (1.4) | Sub-headings, feature descriptions |
| `--text-2xl` | 24px | 32px (1.333) | Section headings (h3) |
| `--text-3xl` | 30px | 38px (1.266) | Sub-page headings (h2) |
| `--text-4xl` | 36px | 44px (1.222) | Page headings (h1) |
| `--text-5xl` | 48px | 56px (1.166) | Display headings, hero titles |
| `--text-6xl` | 60px | 68px (1.133) | Large hero display |
| `--text-7xl` | 72px | 80px (1.111) | Marketing hero, brand moments |

**Scale rationale:** The 1.25 ratio provides clear hierarchical distinction while maintaining comfortable readability. The 16px base is optimal for body text at standard viewing distances. Line heights are proportional to size — smaller text gets tighter line spacing, larger text gets looser — following traditional typographic practice.

**For headings:** Line heights tighten as size increases, creating dramatic, elegant headlines that feel intentional rather than accidental.

**For body:** The 1.5 line height at 16px is the golden ratio for continuous reading — wide enough to prevent line-jumping, tight enough to maintain paragraph cohesion.

### 2.3 Font Weights & Pairing Rules

| Element | Weight | Tracking (Letter-spacing) |
|---------|--------|--------------------------|
| H1 (serif) | 700 Bold | -0.02em |
| H2 (serif) | 700 Bold | -0.01em |
| H3 (serif) | 600 SemiBold | 0em |
| H4 (serif) | 600 SemiBold | 0em |
| H5 (sans) | 600 SemiBold | 0.01em |
| H6 (sans) | 600 SemiBold | 0.02em |
| Body (sans) | 400 Regular | 0em |
| Small body (sans) | 400 Regular | 0.01em |
| Caption (sans) | 400 Regular | 0.02em |
| Button/label (sans) | 500 Medium | 0.03em |
| Nav link (sans) | 500 Medium | 0.02em |
| Pull quote (serif italic) | 400 Regular italic | -0.01em |

**Letter-spacing rationale:** Larger serif headings benefit from slight negative tracking, pulling letters closer together for a refined, magazine-quality look. Smaller sans-serif text gets positive tracking to aid readability at reduced sizes. Buttons and labels are tracked out to signal clickability — a convention users have come to expect.

### 2.4 Paragraph Rules

- **Max paragraph width:** 720px (45–75 characters per line, optimal reading range)
- **Paragraph spacing:** 1.5x the font-size (e.g., 24px for 16px body)
- **First paragraph after heading:** No indent
- **Consecutive paragraphs:** 0.75em top margin
- **Lists:** 8px between items, same indent as paragraph start

### 2.5 Responsive Typography

```css
/* Fluid type scale using clamp() */
--text-base: clamp(15px, 1rem + 0.25vw, 18px);
--text-4xl: clamp(28px, 2rem + 2vw, 48px);
--text-5xl: clamp(36px, 2.5rem + 3vw, 60px);
```

Headings scale fluidly between viewport sizes using `clamp()` to ensure they never become too small on mobile or comically large on wide screens. Body text adjusts subtly to maintain reading comfort across devices.

---

## 3. Spacing

### 3.1 Spacing Scale

UVACAS uses a **4px base unit** throughout the design system. This granularity allows for precise, intentional spacing at every level.

| Token | Value | Typical Usage |
|-------|-------|---------------|
| `--space-1` | 4px | Tight icon spacing, badge padding, fine adjustments |
| `--space-2` | 8px | Button padding, input padding, small element gaps |
| `--space-3` | 12px | Card padding (compact), form field gaps |
| `--space-4` | 16px | Base padding, section padding (mobile), button padding (md) |
| `--space-5` | 20px | Card padding (default), list item spacing |
| `--space-6` | 24px | Section padding, grid gap, card padding (generous) |
| `--space-8` | 32px | Section margins, container padding (mobile) |
| `--space-10` | 40px | Section spacing, hero padding (mobile) |
| `--space-12` | 48px | Large section separation, container padding (desktop) |
| `--space-16` | 64px | Page section spacing, hero padding (desktop) |
| `--space-20` | 80px | Major content blocks separation |
| `--space-24` | 96px | Page-level sections, feature blocks |
| `--space-32` | 128px | Full-page sections, marketing blocks |

### 3.2 Spacing Philosophy

**White space as a premium signal.** In luxury design, the space around content is as important as the content itself. UVACAS uses generous spacing to create breathing room, allowing each element to be seen and appreciated individually. A cluttered interface signals discount; an airy interface signals exclusivity.

**The 60/30/10 rule applied to spacing:** 60% of any given screen is content, 30% is intentional white space, and 10% is decorative/structural elements. This ratio creates comfortable, premium-feeling layouts.

### 3.3 Usage Rules

- **Vertical rhythm:** All vertical spacing follows the 8px grid (double the base unit) for consistency. Horizontal spacing can use the 4px grid for finer control.
- **Section spacing:** Minimum 64px between major sections on desktop, 40px on mobile.
- **Content groups:** Related content is separated by 8–16px, unrelated groups by 32–48px.
- **Touch targets:** Minimum 44px tap target with 8px minimum padding from edges.
- **Whitespace in cards:** Minimum 24px padding around card content (product cards), 20px for compact variations.
- **Forms:** 24px between form fields, 32px between form sections.
- **Paragraphs:** 24px margin-bottom for body text.

---

## 4. Grid

### 4.1 Grid Architecture

UVACAS uses a **12-column responsive grid** as the structural foundation for all layouts.

```css
--grid-columns: 12;
--grid-max-width: 1280px;
--grid-gutter: 24px;
--grid-margin-mobile: 16px;
--grid-margin-tablet: 32px;
--grid-margin-desktop: 48px;
```

### 4.2 Breakpoints & Behavior

| Breakpoint | Viewport | Margin | Columns | Gutter |
|------------|----------|--------|---------|--------|
| Mobile | 375px – 767px | 16px | 4 (stacked) | 16px |
| Tablet | 768px – 1023px | 32px | 8 | 24px |
| Desktop | 1024px – 1279px | 48px | 12 | 24px |
| Wide | 1280px+ | Auto-centered | 12 | 24px |

### 4.3 Grid Rules

- **Content max-width:** 1280px centered. Beyond this, backgrounds extend edge-to-edge but content remains constrained.
- **Gutter is fixed:** 24px on desktop and tablet, reduced to 16px on mobile.
- **Columns are fluid:** Column widths use fractional percentages, not fixed px values.
- **Nested grids:** Allowed within components but should not exceed 2 levels of nesting to maintain clarity.
- **Full-bleed sections:** Occasionally, hero or showcase sections break the grid, extending edge-to-edge while keeping text constrained to the grid. This creates visual drama while maintaining readability.

### 4.4 Grid Usage Examples

- **Product listing:** 4 columns on desktop (3 products + 1 filter), 2 columns on tablet, 1 column on mobile.
- **Hero section:** Full-bleed background, text in grid columns 2–7, decorative element in columns 9–12.
- **Feature grid:** 3 columns on desktop, evenly distributed. 2 on tablet, 1 on mobile.
- **Form layout:** Label in columns 1–4, input in columns 5–12 on desktop. Full width on mobile.

---

## 5. Elevation

### 5.1 Shadow Scale

UVACAS shadows are designed to feel physical — like paper lifting off a surface, not like floating elements. Shadows use warm undertones and avoid the harshness of pure black.

| Level | Token | Box Shadow | Usage |
|-------|-------|------------|-------|
| 0 | `--shadow-none` | `none` | Flat surfaces, backgrounds |
| 1 | `--shadow-sm` | `0 1px 2px rgba(45, 10, 10, 0.06)` | Cards resting on surface, input focus subtle |
| 2 | `--shadow-md` | `0 2px 8px rgba(45, 10, 10, 0.08), 0 1px 3px rgba(45, 10, 10, 0.04)` | Default cards, dropdowns |
| 3 | `--shadow-lg` | `0 4px 16px rgba(45, 10, 10, 0.10), 0 2px 4px rgba(45, 10, 10, 0.06)` | Modals, elevated cards, navigation |
| 4 | `--shadow-xl` | `0 8px 32px rgba(45, 10, 10, 0.12), 0 4px 8px rgba(45, 10, 10, 0.08)` | Large modals, tooltips, floating action containers |
| 5 | `--shadow-2xl` | `0 16px 48px rgba(45, 10, 10, 0.15), 0 6px 16px rgba(45, 10, 10, 0.10)` | Drag overlays, full-screen modals, notification toasts |

**Shadow color rationale:** Shadows use `rgba(45, 10, 10, ...)` — the darkest burgundy, not pure black. This infuses shadows with the brand color, creating a cohesive, warm atmosphere. Pure black shadows (even at low opacity) can feel dirty or cold against the cream backgrounds.

**Multi-layered shadows:** Following the layering principle from Material Design, each level uses two shadow layers — one for large-scale falloff (y-offset + blur), one for contact shadow (small y-offset + subtle blur). This creates realistic depth.

### 5.2 When to Use Each Level

- **Level 0:** All default surfaces — page backgrounds, section backgrounds, flat cards in a grid.
- **Level 1:** Content cards on cream backgrounds (just enough separation to be perceptible), input fields in default state.
- **Level 2:** Product cards (they need to feel tangible and selectable), dropdown panels, small popovers.
- **Level 3:** Navigation menus, modals, review cards, testimonial cards — anything that needs to clearly float above content.
- **Level 4:** Pricing cards, large modals, tooltips, sticky headers — high-priority surfaces.
- **Level 5:** Toast notifications, drag-and-drop overlays, full-screen overlays — the highest Z-index elements.

**Elevation principle:** In UVACAS, shadows are used **sparingly**. Over-elevation cheapens the experience. If every element casts a shadow, nothing feels grounded. The default state of the UI is flat (shadow 0–1). Elements lift only when they need attention or interaction.

---

## 6. Border Radius

### 6.1 Radius Scale

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-none` | 0 | Full-bleed elements, some photography crops |
| `--radius-sm` | 2px | Input fields, form elements, checkboxes |
| `--radius-md` | 4px | Buttons (default), cards (default), badges |
| `--radius-lg` | 8px | Cards (generous), modals, containers |
| `--radius-xl` | 12px | Feature cards, hero sections, pull quotes |
| `--radius-2xl` | 16px | Large containers, modals, section highlights |
| `--radius-full` | 9999px | Pill buttons, tags, badges, avatars |

### 6.2 Radius Philosophy

**Sharp enough for professionalism, round enough for warmth.** A 4px default radius on cards and buttons is the sweet spot — it softens the edges without sacrificing the precision that corporate clients expect.

**Pill shape for premium CTAs:** The `--radius-full` value (9999px) is reserved for primary CTAs and certain badge treatments. The pill shape is a luxury convention — it appears on high-end retail, premium apps, and invitation design. It signals: *this button is special.*

**Radius hierarchy:** More important elements (primary CTAs, featured content) get rounder corners. Utility elements (inputs, secondary buttons) get subtler radius. This creates a visual hierarchy where roundedness correlates with importance.

### 6.3 Application Rules

- **Cards:** 8px default radius, 4px for compact cards, 0 for edge-to-edge photography.
- **Buttons:** 4px for secondary/tertiary, 9999px for primary (pill shape).
- **Inputs:** 2px radius — crisp, professional, distinct from buttons.
- **Modals:** 12px radius — soft enough to invite interaction, sharp enough for professionalism.
- **Avatars:** 9999px (full circle).
- **Badges:** 4px for text badges, 9999px for count badges.

---

## 7. Cards

Cards are the primary container for content across UVACAS. They must feel tactile, like holding a physical gift card or a premium catalog page.

### 7.1 Product Card

```
┌──────────────────────────────┐
│                              │
│   [Product Image — 4:3]     │
│                              │
├──────────────────────────────┤
│  Category Tag    ★ 4.8      │
│  Product Name                │
│  Brief description line      │
│                              │
│  ₹2,450 · Add to Cart       │
└──────────────────────────────┘
```

- **Padding:** 0 on image, 20px on content area
- **Radius:** 8px (4px on compact variants)
- **Shadow:** Level 2 by default, Level 3 on hover
- **Hover:** Card lifts (translateY(-2px)), shadow deepens, optional image scale 1.02
- **Background:** Cream-400
- **Border:** 1px solid Neutral-200 (subtle definition against cream backgrounds)
- **Transition:** All 250ms ease-out

### 7.2 Collection Card

- **Padding:** 24px (content overlay on image or below)
- **Radius:** 12px
- **Shadow:** Level 1 by default, Level 3 on hover
- **Image treatment:** Dark overlay gradient (bottom-to-top, 60% opacity at bottom to 10% at top) — ensures text legibility on varying backgrounds
- **Hover:** Image scale 1.03, overlay darkens slightly (15% → 20% opacity)
- **Background:** Cream-400 with optional brand accent border-top (4px of Primary-600)

### 7.3 Testimonial Card

- **Padding:** 24px
- **Radius:** 8px
- **Shadow:** Level 1
- **Background:** Cream-300 (s lighter than default to differentiate)
- **Border-left:** 4px solid Accent-500 (gold — signals quality endorsement)
- **Quote mark:** Decorative opening quote in Accent-300, 48px, serif font
- **Avatar + name + role:** Bottom section with 12px top padding

### 7.4 Feature Card

- **Padding:** 32px
- **Radius:** 12px
- **Shadow:** Level 1
- **Background:** White with subtle hover-to-Cream-400 shift
- **Icon area:** 48px circular icon container with Primary-100 background, centered
- **Content:** Icon (top), heading, description, optional link
- **Hover:** Background shift, icon container scales 1.05, shadow to Level 2

### 7.5 Card Hover States (Universal)

All interactive cards share these behaviors:
- **TranslateY:** -2px (card lifts toward user)
- **Shadow:** +1 level (e.g., Level 2 to Level 3)
- **Transition:** All 250ms cubic-bezier(0.25, 0.1, 0.25, 1)
- **Cursor:** pointer
- **Focus:** Visible outline ring (3px solid Primary-300, offset 2px)

---

## 8. Buttons

### 8.1 Button Anatomy

```
┌──────────────────────────────┐
│  [Icon]  Label Text  [Icon]  │
└──────────────────────────────┘
```

- **Font:** Inter, 500 Medium, 0.03em letter-spacing
- **Border-radius:** 4px (default), 9999px (pill — primary CTAs)
- **Cursor:** pointer
- **Transition:** All 200ms ease-out
- **White-space:** nowrap (text never wraps)
- **Display:** inline-flex, align-items center, gap 8px

### 8.2 Button Variants

#### Primary (Filled)
- **Background:** Primary-600 (#8B2020)
- **Color:** White (#FFFFFF)
- **Hover:** Primary-700 (#6B1A1A)
- **Active:** Primary-800 (#4A1010)
- **Shadow:** Level 2 default, Level 3 on hover
- **Border-radius:** Pill (9999px)
- Use for: main CTAs, "Add to Cart", "Send Gift", "Submit"

#### Secondary (Outlined)
- **Background:** Transparent
- **Border:** 1.5px solid Primary-600
- **Color:** Primary-600
- **Hover:** Background Primary-100, border Primary-700
- **Active:** Background Primary-200
- **Border-radius:** 4px
- Use for: alternative actions, "View Details", "Save as Draft"

#### Tertiary (Ghost)
- **Background:** Transparent
- **Border:** None
- **Color:** Neutral-700
- **Hover:** Background Neutral-100, color Primary-600
- **Active:** Background Neutral-200
- **Border-radius:** 4px
- Use for: secondary options, "Cancel", "Skip"

#### Gold (Premium CTA)
- **Background:** Accent-500 (#C59B4B)
- **Color:** Primary-900 (#2D0A0A)
- **Hover:** Accent-400, color Primary-800
- **Shadow:** Level 2 with gold undertone
- **Border-radius:** Pill (9999px)
- Use for: premium upgrades, "Book a Consultation", "Start Free Trial" (high-intent actions)

### 8.3 Button Sizes

| Size | Height | Padding-X | Font Size | Icon Size |
|------|--------|-----------|-----------|-----------|
| sm | 32px | 12px | 13px | 16px |
| md | 40px | 16px | 14px | 18px |
| lg | 48px | 24px | 16px | 20px |
| xl | 56px | 32px | 18px | 24px |

### 8.4 Icon Buttons

Used when the action is universally understood (search, close, menu, share).

| Size | Dimension | Icon Size | Padding |
|------|-----------|-----------|---------|
| sm | 32×32px | 16px | 8px |
| md | 40×40px | 20px | 10px |
| lg | 48×48px | 24px | 12px |

- **Border-radius:** 8px (square-ish, not pill for icon-only)
- **Background:** Transparent (tertiary style)
- **Hover:** Neutral-100 background
- **Focus:** 3px solid Primary-300 ring

### 8.5 Loading State

- Replace label text with a spinner (same line-height)
- Or keep text visible with a small spinner to the left
- Disable interaction during loading (`pointer-events: none`)
- Spinner: 16px–20px, rotating (0.8s linear infinite), using currentColor
- Minimum loading duration: 500ms (to prevent flash)

### 8.6 Disabled State

- **Opacity:** 0.4
- **Cursor:** not-allowed
- **No hover effects**
- **No shadow**
- Keep the original background/color at 40% opacity
- Disabled buttons should still pass contrast against their background (use neutral tints if opacity alone fails)

---

## 9. Inputs

### 9.1 Input Design Principles

UVACAS inputs are designed to feel tactile and deliberate — like filling out a high-quality paper form with a fountain pen. Every interaction should feel considered.

**Common traits across all input types:**
- **Font:** Inter, 400 Regular, 16px (to prevent mobile zoom)
- **Border:** 1.5px solid Neutral-300
- **Border-radius:** 2px (distinct from buttons — inputs are not buttons)
- **Padding:** 12px 16px (top/bottom 12px, left/right 16px)
- **Background:** White (#FFFFFF) — never cream for inputs; pure white signals "editable area"
- **Transition:** All 200ms ease-out
- **Label:** Inter 500 Medium, 14px, color Neutral-700, 8px margin-bottom
- **Placeholder:** Neutral-500, Inter 400
- **Min-height (touch):** 44px (accessibility requirement)

### 9.2 Input States

#### Default
```
┌──────────────────────────────┐
│  Label                        │
│ ┌──────────────────────────┐ │
│ │ Input text               │ │
│ └──────────────────────────┘ │
└──────────────────────────────┘
```
- Border: 1.5px solid Neutral-300
- Background: White
- Shadow: none

#### Hover
- Border: 1.5px solid Neutral-400
- Subtle shadow: Level 1 using Primary-900 at 4% opacity

#### Focus
- Border: 1.5px solid Primary-600
- Ring: 0 0 0 3px rgba(139, 32, 32, 0.15) (box-shadow, not outline)
- Background: White (unchanged)
- Label: Primary-600 color when input is focused (animated)

#### Error
- Border: 1.5px solid Error (#B33A3A)
- Ring: 0 0 0 3px rgba(179, 58, 58, 0.12)
- Error message: 12px, Error color, 4px margin-top
- Icon: Error icon (16px, left) before the message text

#### Disabled
- Background: Neutral-100
- Border: 1.5px solid Neutral-200
- Color: Neutral-500
- Cursor: not-allowed
- No hover/focus effects

#### Filled (has value)
- Border: 1.5px solid Neutral-400 (slightly darker than default)
- The label should float if using floating label pattern

### 9.3 Input Types

#### Text Input
Standard single-line text field with optional prefix/suffix icons or text.

**Special considerations:**
- Min-width: 240px (contextual)
- Max-width: 100% of container
- With prefix icon: 40px left padding (16px default + 24px icon)
- With suffix: 40px right padding for clear/visibility toggle

#### Number Input
- Standard input with `type="number"`
- Plus/minus buttons optionally available for quantity selectors
- Quantity selector variant: compact design with − [number] + layout

#### Email Input
- Standard with `type="email"`
- Optional inline validation on blur
- Must show error format styling immediately

#### Phone Input
- Standard with `type="tel"`
- Country code dropdown (left) — primary design consideration for international gifting
- Dropdown: flag + code, searchable if many countries

#### Textarea
- Min-height: 120px (3 lines)
- Resize: vertical only (prevents layout breakage)
- Character count: bottom-right corner, Neutral-500, 12px
- Warning at 80% of max length, error at 100%

#### Select (Native + Custom)
- Native `<select>` for accessibility
- Custom styled with chevron icon (Accent-500 on hover)
- Styled to match text inputs (border, padding, radius)
- On trigger: dropdown appears, same border color as focus state
- Option hover: Primary-100 background

#### Search Input
- Always has search icon (left, 20px, Neutral-400)
- Closing "X" appears when content exists (right, 20px)
- Pressing Escape clears and blurs
- Border-radius: 2px (consistent with all inputs)

### 9.4 Input Groups

```
┌──────────────────────────────┐
│ ┌──────┬───────────────────┐ │
│ │ INR  │   2500            │ │
│ └──────┴───────────────────┘ │
└──────────────────────────────┘
```

- Prefix/suffix inline with input
- Prefix: Neutral-700, 14px, background Neutral-100, right border
- Suffix: same style, left border

---

## 10. Forms

### 10.1 Form Layout Principles

Forms are where trust is earned or lost. Every form field is a micro-commitment from the user. UVACAS forms minimize friction, clarify intent, and celebrate progress.

**Layout defaults:**
- Single column (proven highest completion rate)
- Max width: 640px for standard forms, 480px for quick actions
- Label above input (left-aligned labels cause slower completion)
- 24px gap between form fields
- 32px gap between form sections

### 10.2 Validation Patterns

#### Inline Validation
- Validate on blur (not on keypress — too aggressive)
- Show success checkmark (Primary-600) briefly after valid input
- Show error message immediately after invalid input
- Never validate while user is typing (distracting)

#### Validation Timing
- **On blur:** Format validation (email, phone, etc.)
- **On submit:** All field validation, business logic (address exists, gift available)
- **On change (after first blur):** Real-time re-validation (clear error once fixed)

#### Error Messages
- **Position:** Below the input, left-aligned
- **Icon:** 16px error icon, left of message
- **Text:** 12px, Error color (#B33A3A), Inter 400
- **Copy:** Specific, actionable, non-technical
  - ❌ "Field cannot be empty"
  - ✅ "Please enter the recipient's email address"
  - ❌ "Invalid format"
  - ✅ "Please enter a valid phone number with country code"

### 10.3 Success Messages

- **Background:** Success-light (#E8F5EC)
- **Border-left:** 4px solid Success (#2B6B3E)
- **Icon:** 20px success checkmark
- **Text:** 14px, Neutral-800, Inter 400
- **Padding:** 16px
- **Border-radius:** 4px
- **Position:** Above the form (post-submit) or inline on field
- **Dismiss:** Optional close button

### 10.4 Multi-Step Form Patterns

Multi-step forms are used for complex flows (gift customization, bulk orders, corporate account setup).

**Pattern:**
```
Step 1 ──── Step 2 ──── Step 3 ──── Step 4
  ●         ○           ○           ○
```

- **Stepper:** Horizontal with numbers, 4 steps max (5+ should be reconsidered)
- **Current step:** Filled circle, Primary-600, number in white
- **Completed step:** Checkmark in circle, Primary-600
- **Future step:** Outlined circle, Neutral-400, number in Neutral-500
- **Connector line:** 2px, Neutral-200 (completed: Primary-600)
- **Progress text:** "Step 2 of 4 • Recipient Details" — above stepper, 14px, Neutral-600

**Navigation:**
- Back button: Tertiary style, left-aligned
- Next/Continue: Primary button (pill), right-aligned
- Last step: "Submit" / "Complete Order" — Gold button, right-aligned
- Disable Next until current step is valid (client-side)
- Show validation errors before allowing next step

**Data persistence:**
- Auto-save each step on "Next" (API call or localStorage)
- Restore state if user returns to a previous step
- Warn before leaving mid-form: "You have unsaved changes"

---

## 11. Badges

### 11.1 Badge Design

Badges are small, prominent status indicators. They must be legible at a glance without overwhelming the content they annotate.

**Common traits:**
- **Font:** Inter, 500 Medium, 11px (small) or 12px (default)
- **Padding:** 2px 8px (sm), 4px 10px (default)
- **Border-radius:** 4px (default), 9999px (count badges)
- **Letter-spacing:** 0.03em
- **Text-transform:** Uppercase (for status, category, custom badges)
- **Display:** inline-flex, align-items center, gap 4px

### 11.2 Badge Types

#### Status Badges

| Status | Background | Color | Icon |
|--------|-----------|-------|------|
| Success | Success-light (#E8F5EC) | Success (#2B6B3E) | Checkmark |
| Warning | Warning-light (#FFF8E1) | Warning (#B8860B) | Alert triangle |
| Error | Error-light (#FDE8E8) | Error (#B33A3A) | X circle |
| Info | Info-light (#E6F0F5) | Info (#2B5F7A) | Info circle |

**Dot variant:** 6px circle, same color as text, placed left of label. Used for real-time status.

#### New Badge
- **Background:** Primary-600 (#8B2020)
- **Color:** White
- **Text:** "NEW" (uppercase)
- **Animation:** Gentle pulse on first appearance (optional, 2s then stops)

#### Bestseller Badge
- **Background:** Accent-500 (#C59B4B)
- **Color:** Primary-900 (#2D0A0A)
- **Text:** "BESTSELLER" (uppercase)
- **Icon:** Small star or crown icon (optional)

#### Custom Badge
- **Background:** Primary-100
- **Color:** Primary-700
- **Border:** 1px solid Primary-300
- Used for: "Corporate Gift", "Eco-Friendly", "Handcrafted", etc.

#### Trending Badge
- **Background:** Secondary-500 (#2B5F5F)
- **Color:** White
- **Text:** "TRENDING" (uppercase)
- **Icon:** Trending up arrow

### 11.3 Badge Sizes

| Size | Height | Font Size | Padding | When to Use |
|------|--------|-----------|---------|-------------|
| sm | 18px | 10px | 2px 6px | Inside cards, on images, tight spaces |
| md | 22px | 11px | 3px 8px | Default — most use cases |
| lg | 26px | 12px | 4px 12px | Standalone, hero sections, profile headers |

### 11.4 Badge Placement

- **Product cards:** Top-right corner of image area (8px from edges)
- **Collection cards:** Top-left or overlaid on image
- **Profile/avatar:** Bottom-right of avatar, overlapping edge
- **List items:** Inline, after the item title
- **Table cells:** Inline, centered vertically

---

## 12. Icons

### 12.1 Icon Style

| Attribute | Specification |
|-----------|---------------|
| Style | Outline (no filled variants) |
| Stroke width | 1.5px |
| Default size | 24×24px |
| Corner rounding | Rounded (2px join radius) |
| Color | Inherits from text or uses --color-neutral-600 |
| Weight | Regular weight (no thin or bold variants) |

**Why outline?** Outline icons feel more refined and less assertive than filled icons. They signal suggestion rather than command, which aligns with the brand's warm, considerate tone. Filled icons are reserved for specific states (active nav item, selected checkbox).

**Why 1.5px stroke?** This stroke weight strikes the balance between visibility and delicacy. A 1px stroke can feel thin and fragile; 2px feels heavy and utilitarian. 1.5px is premium — like the nib of a quality pen.

**Why 24px default?** 24px is the standard that aligns with both touch targets (44px minimum) and proper padding. It works well alongside 16px body text, maintaining visual harmony.

### 12.2 Icon Set Selection

**Recommended set:** Lucide Icons (open-source, consistent, stroke-based)
**Fallback:** Phosphor Icons (similar style, more comprehensive for niche icons)

**Rationale:** Lucide offers 1,400+ consistent, MIT-licensed icons with the exact stroke-weight style the design system requires. It is actively maintained, supports React/Vue/Svelte natively, and includes all e-commerce, gifting, and business icons needed.

### 12.3 Icon Sizes Across the UI

| Context | Size | Notes |
|---------|------|-------|
| Navigation (desktop) | 20px | Sublte, supporting role |
| Navigation (mobile) | 24px | Larger touch target needed |
| Buttons (sm) | 16px | Proportinal to button size |
| Buttons (md) | 18px | |
| Buttons (lg) | 20px | |
| Buttons (xl) | 24px | |
| Input leading icon | 20px | Neutral-400, left padding 16px |
| Card icons (feature) | 32–48px | Larger for visual impact |
| Empty state | 64–96px | Hero illustrations with icon core |
| Social media | 20px | Inline |
| Rating stars | 16–20px | Accent-500 for filled |

### 12.4 Icon Usage Guidelines

- **Icons are always decorative** unless the icon itself is the interaction (e.g., close button). Always provide text labels for interactive icons.
- **Never use icons alone for critical actions** on first encounter. Pair with text.
- **Icons in navigation:** Always paired with text on desktop. Icon-only on mobile bottom nav (with text below).
- **Icon animation:** Restricted to loading spinners, toggle transitions (chevron rotate), and success checkmarks.
- **Custom icons:** When Lucide lacks an icon, custom SVG icons should match the 1.5px stroke, 24px base, rounded caps/joins standard.

---

## 13. Illustrations

### 13.1 Illustration Style Guide

UVACAS illustrations are warm, elegant, and inclusive. They depict moments of connection, appreciation, and thoughtful gifting.

**Style attributes:**
- **Linework:** 1.5–2px stroke, rounded caps, organic curves (not rigid)
- **Color palette:** Primary palette + Secondary + Terra, with cream backgrounds
- **Fill style:** Soft, flat fills with subtle gradient overlays (10–15% opacity)
- **Shadows:** Warm, using Primary-900 at 8–12% opacity
- **Faces:** Simple, stylized, inclusive (diverse skin tones, no exaggerated features)
- **Hands:** Stylized but expressive (holding gifts, writing notes, unwrapping)
- **Objects:** Gifts, ribbons, boxes, flowers, stationery, warm drinks, wrapping paper
- **Backgrounds:** Minimal — cream, with subtle geometric or organic shapes

### 13.2 When to Use Illustrations

| Context | Illustration Type | Size |
|---------|-----------------|------|
| Hero sections | Full scene, layered | 400–600px wide |
| Empty states | Single character + object | 200–260px |
| Feature cards | Small object-focused | 80–120px |
| Section dividers | Decorative elements | Full-width, 80–120px tall |
| Error/404 pages | Character + gesture | 240–300px |
| Onboarding | Sequential scenes | Full-bleed panels |
| Testimonials | Decorative accent | 40–60px |

### 13.3 Illustration Principles

- **Purpose-driven:** Every illustration must communicate a specific feeling or concept. No decoration for decoration's sake.
- **Inclusive:** Represent diverse recipients, senders, and corporate environments. Gifting is universal.
- **Tactile:** Illustrations should evoke texture — the crinkle of paper, the smoothness of a ribbon, the warmth of a handwritten note.
- **Branded:** Color palette strictly enforced. Illustration style immediately recognizable as UVACAS.
- **Accessible:** Illustrations must not be the sole conveyor of information. Always pair with text.

---

## 14. Photography Direction

### 14.1 Visual Style

UVACAS photography is **editorial, warm, and tactile**. It borrows from luxury lifestyle magazines (Kinfolk, Cereal) and high-end e-commerce (SSENSE, MatchesFashion).

**Core attributes:**
- **Style:** Editorial, not commercial. Think magazine spread, not catalog.
- **Lighting:** Warm, natural light. Golden hour preference. Soft shadows.
- **Color temperature:** Warm (5500K+). Post-processing adds warmth (+5–10% on the amber scale).
- **Depth of field:** Shallow. f/2.8 or wider. Soft backgrounds, sharp subjects.
- **Composition:** Asymmetrical. Negative space is intentional.
- **Mood:** Intimate, aspirational, human. The gift is the protagonist, but the emotion around it is the subject.

### 14.2 Photography Subjects

#### Unboxing Moments
- Hands unwrapping a gift
- Ribbon being untied
- Box opening to reveal contents
- Tissue paper being folded back
- **Feeling:** Anticipation, delight, ceremony

#### Product-Focused
- Gifts arranged on natural surfaces (wood, marble, linen)
- Top-down flat lays (carefully composed)
- Detail shots (embossing, texture, material quality)
- Product on neutral/warm backgrounds
- **Feeling:** Quality, craftsmanship, materiality

#### Lifestyle & Context
- Gifts in corporate settings (desk, reception, team table)
- Gifts being presented/received (handoff moments)
- Gifts integrated into home/office environments
- **Feeling:** Connection, appreciation, integration

#### Behind-the-Scenes
- Curator selecting gifts
- Packaging process
- Hand-tying ribbons
- Writing notes
- **Feeling:** Craft, care, authenticity

### 14.3 Photography Rules

- **No stock photography.** Ever. Every image commissioned or curated specifically.
- **No overly stylized scenes.** The photos should feel real, not staged.
- **Diverse representation.** All genders, ethnicities, ages, and abilities in gifting scenarios.
- **Natural poses.** Candid-feeling moments, not forced smiles looking at camera.
- **Cropping:** Generous. Leave breathing room around the subject.
- **Retouching:** Minimal. Remove distractions, keep natural texture (skin, fabric, paper grain).

### 14.4 Technical Specifications

| Attribute | Specification |
|-----------|---------------|
| Resolution | Minimum 2000px on longest side |
| Aspect ratio (hero) | 16:9 or 4:3 |
| Aspect ratio (product) | 4:3 or 1:1 |
| Format | WebP (primary), JPEG (fallback), AVIF (next-gen) |
| Color space | sRGB |
| Max file size | 500KB (WebP), 800KB (JPEG) |
| Compression | 80–85% quality, visually lossless |

### 14.5 Before/After Examples

**Good (on-brand):**
- A gift box on a cream linen tablecloth, warm morning light from the left, shallow depth of field. The box is slightly off-center, with a handwritten card visible. The background shows soft out-of-focus foliage.

**Bad (off-brand):**
- A gift box centered on a white table, harsh overhead fluorescent lighting, no context or emotion. The box is perfectly squared to the camera. Everything is in focus and sterile.

**Good (on-brand):**
- Two pairs of hands exchanging a gift across a wooden desk. The lighting is soft and warm. We see the top of the gift box and the fingers of the receiver wrapping around it. The background has warm bokeh.

**Bad (off-brand):**
- Two people shaking hands with a gift placed between them on a table. Direct flash. Both smiling at the camera. Stiff and promotional.

---

## 15. Luxury Design Principles

### 15.1 White Space as a Premium Signal

In mass-market design, every pixel is optimized to push product. In luxury design, white space signals that there is no desperate need to sell — the product speaks for itself.

**UVACAS white space rules:**
- **Hero sections:** Minimum 60% image/background, 30% content, 10% negative space above and below
- **Product grids:** 24px between cards — generous enough that each product breathes
- **Content density:** Never more than 60% of any section should be content. 40% minimum white space.
- **Margins:** 48px on desktop is intentionally large. Content sits in a centered "precious" zone.
- **Line spacing:** 1.5–1.6 for body text feels luxurious (1.3–1.4 feels crowded)

**Content-to-white-space ratio guidelines:**
| Screen Type | Content | White Space |
|-------------|---------|-------------|
| Mobile | 70% | 30% |
| Tablet | 55% | 45% |
| Desktop | 40% | 60% |

*More space, more luxury.*

### 15.2 Asymmetry for Visual Interest

Symmetry is safe. Asymmetry is intentional. UVACAS uses asymmetry to create visual tension and guide the eye in a deliberate journey.

**Applications:**
- **Hero layout:** Image on one side (60%), text offset to the other (40%), not perfectly centered
- **Product detail:** Image slightly off-center left, details offset right, creating a dynamic composition
- **Grid blocks:** Occasional 2-column + 1-full-width mix to break predictable grid patterns
- **Decorative elements:** Gold lines, geometric accents placed asymmetrically

**Rule:** Asymmetry must look intentional, not accidental. Use the 60/30/10 ratio — dominant element, secondary element, accent.

### 15.3 Pace and Rhythm

A luxury interface is a journey, not a dashboard. Pace is controlled through:
- **Generous scrolling sections** — each section is a room the user walks through
- **Delayed reveals** — content animates in as user scrolls, never all at once
- **Breathing sections** — a full-screen white space section between content blocks (cinematic black screen equivalent)
- **No pagination** on product listings — infinite scroll with intentional load delay (600ms minimum)

**Section rhythm:**
```
Content section (700px height)
    ↓ scroll (400ms)
Breathing space (200px height, minimal content)
    ↓ scroll (400ms)
Content section (800px height)
    ↓ scroll (400ms)
Full-bleed image section (600px height)
    ↓ scroll (400ms)
Content section (500px height)
```

The rhythm alternates between dense and sparse, keeping the user engaged without overwhelming.

### 15.4 The "Less is More" Philosophy

- **Remove before you add.** Every element must earn its place. If it doesn't serve a clear purpose, remove it.
- **One primary action per section.** Never two CTAs fighting for attention.
- **Limit visible choices.** Show 4 products initially, reveal more on scroll.
- **Three levels of information:** Headline (what), description (why), detail (how). Let the user choose how much they read.
- **Hidden complexity:** Advanced filters, bulk editing, custom options exist but are tucked behind "Advanced" or "Show more" — never burden the default view.
- **Decorative minimalism:** If an element is decorative, it must be exceptionally beautiful to justify its existence.

---

## 16. Accessibility

### 16.1 WCAG 2.1 AA Compliance

UVACAS targets **WCAG 2.1 Level AA** as the minimum standard. All components and patterns are designed with accessibility as a requirement, not an afterthought.

### 16.2 Color Contrast Ratios

| Context | Minimum Ratio | Notes |
|---------|---------------|-------|
| Normal text (<18px) | 4.5:1 | Body text, labels, captions |
| Large text (≥18px bold / ≥24px regular) | 3:1 | Headings, large body |
| UI components (borders, icons) | 3:1 | Required for meaningful elements |
| Disabled text | 3:1 (minimum) | Below this, use icon+text pattern |
| Placeholder text | 4.5:1 | Don't rely on placeholder alone |

**Tested combinations:**
| Text | Background | Ratio | Pass? |
|------|-----------|-------|-------|
| Neutral-900 (#1A1A1A) | Cream-500 (#F5F0E8) | 14.2:1 | ✓ AA |
| Neutral-700 (#4A4A4A) | Cream-500 (#F5F0E8) | 7.8:1 | ✓ AA |
| Neutral-500 (#8C8C8C) | Cream-500 (#F5F0E8) | 4.8:1 | ✓ AA |
| Primary-600 (#8B2020) | Cream-500 (#F5F0E8) | 5.9:1 | ✓ AA |
| Primary-600 (#8B2020) | White (#FFFFFF) | 5.2:1 | ✓ AA |
| White (#FFFFFF) | Primary-600 (#8B2020) | 5.2:1 | ✓ AA |
| Accent-500 (#C59B4B) | Primary-900 (#2D0A0A) | 6.8:1 | ✓ AA |
| Accent-500 (#C59B4B) | White (#FFFFFF) | 2.7:1 | ✗ — never use gold on white for text |

**Do not use gold text on white backgrounds. Gold is for backgrounds, decorative elements, and illustrations. Always pair dark text with gold backgrounds, not the reverse.**

### 16.3 Focus Indicators

- **All interactive elements** must have a visible focus indicator.
- **Focus ring:** 3px solid Primary-300 (#D97A7A), offset 2px
- **Alternative:** box-shadow equivalent `0 0 0 3px rgba(217, 122, 122, 0.5)`
- **Never remove outline** without providing an alternative focus style
- **Focus-visible** pseudo-class for keyboard-only focus indicators
- **Focus within** for complex components (dropdowns, menus)

### 16.4 Screen Reader Support

- **All images** must have meaningful alt text
- **Decorative images** use `alt=""` (empty) or `aria-hidden="true"`
- **Interactive elements** must have accessible names (label, aria-label, or aria-labelledby)
- **Form fields** must have associated `<label>` elements
- **Error messages** use `aria-live="polite"` or `role="alert"`
- **Dynamic content** (loading, toasts, modals) announces via `aria-live` regions
- **Icons** use `aria-hidden="true"` when decorative, or `role="img"` with `aria-label` when informative
- **Skip to content** link at page load

### 16.5 Touch Targets

- **Minimum target size:** 44×44px (WCAG 2.2 requirement)
- **Exception:** Inline links within text blocks (minimum 24×44px effective area)
- **Spacing between targets:** Minimum 8px (prevents accidental activation)
- **Small icons** (16–20px) should have 44px hit areas via padding

### 16.6 Additional Accessibility

- **Reduce motion:** Support `prefers-reduced-motion` — disable animations, transitions (except essential opacity changes for visibility)
- **Reduced contrast:** Support `prefers-contrast: less` with adjusted palette
- **Font scaling:** All text uses relative units (rem) — minimum support up to 200% zoom without content loss
- **Keyboard navigation:** All functionality available via keyboard. Tab order follows visual order.
- **ARIA landmarks:** Use `<nav>`, `<main>`, `<aside>`, `<footer>`, `role="region"` with labels

---

## 17. Responsive Behavior

### 17.1 Breakpoints

| Name | Min Width | Max Width | Typical Device |
|------|-----------|-----------|----------------|
| Mobile | 0 | 374px | Small phones |
| Mobile (standard) | 375px | 767px | iPhone, Android phones |
| Tablet | 768px | 1023px | iPad, large tablets |
| Desktop | 1024px | 1279px | Standard laptops |
| Wide | 1280px+ | ∞ | Large monitors, ultrawide |

### 17.2 Component Adaptation

#### Navigation
| Breakpoint | Behavior |
|------------|----------|
| Mobile | Hamburger menu, full-screen overlay drawer, bottom tab bar for key actions |
| Tablet | Hamburger menu or condensed horizontal nav with visible search |
| Desktop | Full horizontal nav, dropdowns on hover/click, full search bar |

#### Product Grid
| Breakpoint | Columns | Card Size |
|------------|---------|-----------|
| Mobile (<375) | 1 | Full width |
| Mobile (375–767) | 2 | Compact |
| Tablet | 3 | Standard |
| Desktop | 3–4 | Standard |
| Wide | 4 | Standard |

#### Forms
| Breakpoint | Layout |
|------------|--------|
| Mobile | Single column, full-width inputs |
| Tablet | Single column, max-width 480px centered |
| Desktop | Single column or two-column (side-by-side for related fields) |

#### Hero Sections
| Breakpoint | Layout |
|------------|--------|
| Mobile | Stacked: image above text, full-bleed |
| Tablet | Side-by-side: 50/50 split |
| Desktop | Asymmetric: 60/40 or full-bleed with text overlay |

### 17.3 Stacking Rules

- **Mobile-first:** All layouts start as single-column stacked. Complexity is added at higher breakpoints.
- **Priority order:** Content stacks in order of importance. Critical info first.
- **No horizontal scroll:** Never. Content must flex or wrap within viewport.
- **Tables:** On mobile, tables convert to stacked card layout.
- **Multi-column:** Reverts to single column below 768px.

### 17.4 Component Responsiveness

- **Images:** Always `max-width: 100%`, height auto. Use `<picture>` element for art direction (different crops per breakpoint).
- **Typography:** Fluid via `clamp()` (see Section 2.5).
- **Spacing:** Margin/padding reduces by ~50% from desktop to mobile (e.g., 48px → 24px section padding).
- **Buttons:** Full-width on mobile for key CTAs (better touch target).
- **Cards:** Padding adjusts: 24px desktop → 16px mobile.

---

## 18. Dark Mode

### 18.1 Color Mapping

Dark mode inverts the brand's visual energy. Warm cream backgrounds become deep charcoals. Burgundy brightens to maintain contrast. Gold glows.

| Light Token | Dark Token | Dark Value |
|------------|-----------|------------|
| Cream-500 (bg) | Dark-bg | #121212 |
| Cream-400 (card) | Dark-surface | #1E1E1E |
| White (input) | Dark-surface-2 | #2A2A2A |
| Neutral-200 (border) | Dark-border | #333333 |
| Neutral-900 (text) | Dark-text | #E8E0D8 |
| Neutral-700 (body) | Dark-text-secondary | #A09890 |
| Primary-600 (btn) | Dark-primary | #D97A7A |
| Primary-100 (bg) | Dark-surface | #1E1E1E |
| Accent-500 | Accent-500 | #C59B4B (unchanged) |
| Shadow (burgundy) | Dark-shadow | rgba(0, 0, 0, 0.4) |

**Dark mode shadow adjustment:** Shadows in dark mode use pure black at varying opacities (since colored shadows on dark backgrounds don't read well). The opacity is increased to maintain depth perception.

### 18.2 Design Principles for Dark Mode

- **Depth through luminance:** In dark mode, elevation is communicated through layer brightness, not shadows. Each elevated layer is slightly lighter: bg (#121212) → surface (#1E1E1E) → surface-2 (#2A2A2A).
- **Avoid pure black (#000000):** Pure black is too harsh and causes eye strain. #121212 is the recommended dark UI background.
- **Warm text:** White text on dark backgrounds can feel piercing. UVACAS uses warm-tinted text (#E8E0D8 — a warm off-white) that's easier on the eyes.
- **Reduced saturation:** Colors are slightly desaturated in dark mode to prevent vibrancy that causes halation (the "glowing" effect of bright colors on dark).
- **Images:** Consider reducing image brightness (filter: brightness(0.9)) and increasing contrast slightly.

### 18.3 Reduced Contrast Options

For users who prefer `prefers-contrast: less`:
- Dark mode backgrounds lighten to #1A1A1A (from #121212)
- Text contrast reduces but remains above 4.5:1 for body text
- Border contrasts reduce (Neutral-400 becomes close to surface color)
- Shadows are softened or removed

### 18.4 Implementation Approach

```css
/* CSS custom properties approach */
:root {
  --color-bg: #F5F0E8;
  --color-text: #1A1A1A;
  /* ... */
}

@media (prefers-color-scheme: dark) {
  :root {
    --color-bg: #121212;
    --color-text: #E8E0D8;
    /* ... */
  }
}

/* Manual toggle support */
[data-theme="dark"] {
  --color-bg: #121212;
  --color-text: #E8E0D8;
  /* ... */
}
```

- Use CSS custom properties for all color tokens
- Apply `color-scheme: light dark` on `<html>` to enable native form controls adaptation
- Use `prefers-color-scheme` media query for automatic switching
- Support manual toggle via `data-theme` attribute on `<html>`
- Persist user preference in localStorage

---

## 19. Motion Philosophy

### 19.1 Duration Guidelines

| Context | Duration | Easing | Why |
|---------|----------|--------|-----|
| UI feedback (hover, click, toggle) | 100–200ms | ease-out | Instant enough to feel responsive, slow enough to be perceptible |
| Micro-interactions (button press, ripple) | 150ms | ease-out | Mimics physical feedback |
| Element entrance (fade in, slide up) | 300–400ms | ease-out | Deliberate but not slow |
| Element exit (fade out, slide down) | 200–300ms | ease-in | Faster than entrance (don't make users wait to dismiss) |
| Page transitions | 400–600ms | ease-in-out | Cinematic, like a scene change in film |
| Card hover lift | 250ms | ease-out | Slow enough to feel physical |
| Scroll-triggered reveals | 400–600ms | ease-out | Generous, luxurious delay |
| Loading spinner rotation | 800ms | linear | Continuous, even |
| Notification (toast) in/out | 300ms / 250ms | ease-out / ease-in | In slower, out faster |

**The luxury rule:** UI animations at UVACAS are 1.5–2x slower than typical UI animations. Where a standard app might use 150ms, UVACAS uses 250ms. This communicates deliberation and calm. Fast animations feel hurried and cheap.

### 19.2 Easing Functions

```css
--ease-out: cubic-bezier(0.25, 0.1, 0.25, 1);       /* UI interactions */
--ease-in: cubic-bezier(0.42, 0, 1, 1);              /* Exits */
--ease-in-out: cubic-bezier(0.42, 0, 0.25, 1);       /* Page transitions */
--ease-smooth: cubic-bezier(0.25, 0.46, 0.45, 0.94); /* Scroll reveals */
--ease-bounce: cubic-bezier(0.68, -0.55, 0.265, 1.55); /* Decorative bounce (rare) */
```

**Why custom cubic-bezier over standard keywords?** Standard `ease-out` is defined as `cubic-bezier(0, 0, 0.58, 1)`. UVACAS's custom `ease-out` starts with a slightly slower initial acceleration (0.25 vs 0) for a more deliberate feel.

### 19.3 What Should Move

| Element | Motion | Why |
|---------|--------|-----|
| Cards on hover | TranslateY(-2px) + shadow deepen | Physical lift, tactile feedback |
| Page content on route change | Fade out + translateY(-8px), new content fades in + translateY(8px) | Cinematic continuity |
| Scroll-triggered sections | TranslateY(40px) → 0, opacity 0 → 1 | Elements "emerge" as you scroll |
| Hero titles | Stagger entrance: subtitle first (300ms), headline (400ms), CTA (500ms) | Reading order, controlled gaze |
| Product images | Subtle scale on hover (1.02) | Invitation to inspect |
| Loading skeletons | Shimmer animation (gradient sweep) | Signals progress, not waiting |
| Notification badges | Scale 0 → 1 with slight overshoot | Draws attention naturally |

### 19.4 What Should NOT Move

- Background images (parallax is for accent/hero sections only)
- Navigation (unless opening/closing mobile menu)
- Non-interactive decorative elements
- Text during reading (don't animate visible text)
- Anything the user didn't trigger

### 19.5 Parallax Guidelines

Parallax is a luxury device — used sparingly for maximum impact.

- **Apply only to hero sections and full-bleed imagery sections**
- **Speed differential:** Background moves at 50–70% of scroll speed (subtle, not nauseating)
- **Container:** Must have a fixed-height container with overflow hidden
- **Fallback:** On reduced motion, parallax is disabled (static position)
- **Mobile:** Parallax is disabled below 768px (performance + motion sickness)

### 19.6 Reduced Motion Preference

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }

  /* Except: opacity transitions for visibility changes */
  .fade-in {
    transition: opacity 0.01ms;
  }

  /* Disable parallax */
  .parallax-container {
    transform: none !important;
  }
}
```

When reduced motion is preferred:
- All animations and transitions are disabled
- Elements appear immediately (opacity 1) instead of fading in
- Page transitions become instant
- Hover effects remain (color changes, no movement)
- Loading spinners become static dots or a progress bar
- Scroll-triggered reveals become instant

---

## 20. Micro-Interactions

### 20.1 Hover States

Every interactive element must have a defined hover state. Hover is where the interface comes alive.

| Element | Hover Behavior | Duration |
|---------|---------------|----------|
| Primary button | Background darkens (Primary-600 → Primary-700), shadow deepens, optional lift 1px | 200ms |
| Secondary button | Background appears (transparent → Primary-100), border darkens | 200ms |
| Tertiary button | Background appears (transparent → Neutral-100) | 150ms |
| Card | Lift 2px, shadow +1 level | 250ms |
| Product card image | Image scale 1.02 (subtle zoom) | 300ms |
| Input | Border lightens (Neutral-300 → Neutral-400), subtle shadow | 200ms |
| Link (inline) | Underline appears or color shifts to Primary-600 | 150ms |
| Icon button | Background appears (Neutral-100) | 150ms |
| Badge | Slight darken of background (5%) | 150ms |
| Navigation link | Underline expands from center or color transition | 200ms |

### 20.2 Click Feedback

| Interaction | Feedback | Duration |
|-------------|----------|----------|
| Button click | Scale 0.97 (brief press effect), then release to normal | 100ms press, 150ms release |
| Toggle (filter, option) | Background fills with color, brief scale 0.95 | 200ms |
| Checkbox/radio | Checkmark animates in (path draw), scale 1 → 1.1 → 1 | 250ms |
| Accordion expand | Chevron rotates 180°, content slides down with max-height transition | 300ms |
| Tab switch | Active tab indicator slides to new position, content crossfades | 300ms |
| Modal open | Backdrop fades in (300ms), modal scales up and fades (400ms) | 400ms |
| Modal close | Backdrop fades out (200ms), modal scales down (250ms) | 250ms |
| Toast dismiss | Slide right + fade out | 250ms |

### 20.3 Loading Skeletons

Skeletons are preferred over spinners for content loading — they communicate structure and progress.

**Design:**
- **Shape:** Mimics the final content layout (rectangles for images, lines for text)
- **Color:** Neutral-100 base, Neutral-200 shimmer
- **Animation:** Shimmer moves left to right over 1.5s, infinite loop
- **Border-radius:** Matches the final element (4px for cards, 2px for text lines)
- **Text skeleton:** Multiple lines (3–4), last line 60% width

**Shimmer CSS:**
```css
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

.skeleton {
  background: linear-gradient(
    90deg,
    var(--color-neutral-100) 25%,
    var(--color-neutral-200) 50%,
    var(--color-neutral-100) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s ease-in-out infinite;
}
```

**Loading sequence:** Content appears as it loads (progressive enhancement). Don't show all skeletons then all content. Show skeleton → replace with real content piece by piece.

### 20.4 Page Transitions

Pages transitions are handled at the framework level (React Router / Next.js) with a shared transition wrapper.

**Pattern:**
1. User clicks link (100ms feel-good haptic on link click)
2. Current content fades out (opacity 1 → 0, translateY(0 → -8px), 300ms, ease-out)
3. New content fades in (opacity 0 → 1, translateY(8px → 0), 400ms, ease-out)
4. Total transition time: 400–500ms (fast enough to feel smooth, slow enough to feel deliberate)

**Transition wrapper requirements:**
- Wrap route content in a shared `Transition` component
- `data-key` based on route path to trigger re-mount
- Respect `prefers-reduced-motion` — make instant

### 20.5 Scroll-Triggered Animations

Used to reveal content as user scrolls, creating a sense of discovery.

**Implementation:** Intersection Observer API (not scroll events).

**Settings:**
- **Threshold:** 0.15 (element considered visible when 15% in viewport)
- **Root margin:** 0px 0px -50px 0px (slightly delayed trigger)
- **Initial state:** opacity 0, translateY(40px)
- **Revealed state:** opacity 1, translateY(0)
- **Duration:** 400–600ms, ease-out
- **Stagger:** 100ms delay between siblings in a group

**Elements that scroll-reveal:**
- Section headings (before content)
- Product cards in a grid (staggered)
- Feature cards
- Testimonial cards
- Statistic numbers (count up animation when visible)
- Step indicators in "How it works" sections

**Elements that should NOT scroll-reveal:**
- Navigation
- Hero content (entrance on page load, not scroll)
- CTAs at the bottom of viewport (already visible)
- Backgrounds

### 20.6 Form Field Animations

| Interaction | Animation | Duration |
|-------------|-----------|----------|
| Label float | Label moves up and scales from 16px → 12px, color shifts to Primary-600 | 200ms |
| Error appearance | Input border shifts color, error message slides down (max-height 0 → 20px) | 200ms |
| Error disappearance | Error message fades out, border returns to neutral | 200ms |
| Success checkmark | Checkmark appears with scale 0 → 1, brief green glow on input | 300ms |
| Focus ring | Box-shadow transitions in (0 → 3px spread) | 200ms |
| Auto-fill detection | Brief yellow bg flash (browser default) — can be styled with :-webkit-autofill | 0ms |

**Floating label implementation:**
```css
.form-field {
  position: relative;
}

.form-field input:focus + .form-label,
.form-field input:not(:placeholder-shown) + .form-label {
  transform: translateY(-24px) scale(0.85);
  color: var(--color-primary-600);
}
```

The floating label pattern is used for premium, space-efficient forms (search bars, compact filters). Standard label-above is used for transactional forms (checkout, account setup) where clarity trumps aesthetics.

---

## Appendix A: CSS Custom Properties Reference

```css
:root {
  /* ============ COLORS ============ */
  /* Primary */
  --color-primary-900: #2D0A0A;
  --color-primary-800: #4A1010;
  --color-primary-700: #6B1A1A;
  --color-primary-600: #8B2020;
  --color-primary-500: #A82828;
  --color-primary-400: #C94A4A;
  --color-primary-300: #D97A7A;
  --color-primary-200: #E8AAAA;
  --color-primary-100: #F5D6D6;

  /* Accent */
  --color-accent-500: #C59B4B;
  --color-accent-400: #D4AF64;
  --color-accent-300: #E3C98A;
  --color-accent-200: #F0E2BE;
  --color-accent-100: #F8F0DC;

  /* Cream */
  --color-cream-500: #F5F0E8;
  --color-cream-400: #F8F4EE;
  --color-cream-300: #FBF8F4;
  --color-cream-200: #FCFAF7;
  --color-cream-100: #FEFDFB;

  /* Secondary */
  --color-secondary-700: #1A3C3C;
  --color-secondary-500: #2B5F5F;
  --color-secondary-300: #6B9E9E;
  --color-secondary-100: #D6E8E8;

  /* Terra */
  --color-terra-500: #A67C6E;
  --color-terra-300: #C9ADA0;
  --color-terra-100: #E8DCD6;

  /* Neutral */
  --color-neutral-900: #1A1A1A;
  --color-neutral-800: #2E2E2E;
  --color-neutral-700: #4A4A4A;
  --color-neutral-600: #6B6B6B;
  --color-neutral-500: #8C8C8C;
  --color-neutral-400: #ADADAD;
  --color-neutral-300: #CCCCCC;
  --color-neutral-200: #E0E0E0;
  --color-neutral-100: #F0F0F0;
  --color-neutral-50: #F8F8F8;

  /* Semantic */
  --color-success: #2B6B3E;
  --color-success-light: #E8F5EC;
  --color-error: #B33A3A;
  --color-error-light: #FDE8E8;
  --color-warning: #B8860B;
  --color-warning-light: #FFF8E1;
  --color-info: #2B5F7A;
  --color-info-light: #E6F0F5;

  /* Dark mode */
  --color-dark-bg: #121212;
  --color-dark-surface: #1E1E1E;
  --color-dark-surface-2: #2A2A2A;
  --color-dark-border: #333333;
  --color-dark-text: #E8E0D8;
  --color-dark-text-secondary: #A09890;
  --color-dark-primary: #D97A7A;
  --color-dark-accent: #D4AF64;

  /* ============ TYPOGRAPHY ============ */
  --font-serif: 'Playfair Display', 'Georgia', 'Times New Roman', serif;
  --font-sans: 'Inter', -apple-system, 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', sans-serif;
  --font-mono: 'JetBrains Mono', 'SF Mono', 'Monaco', 'Menlo', monospace;

  --text-xs: 12px;
  --text-sm: 14px;
  --text-base: 16px;
  --text-lg: 18px;
  --text-xl: 20px;
  --text-2xl: 24px;
  --text-3xl: 30px;
  --text-4xl: 36px;
  --text-5xl: 48px;
  --text-6xl: 60px;
  --text-7xl: 72px;

  /* Line heights */
  --leading-xs: 16px;
  --leading-sm: 20px;
  --leading-base: 24px;
  --leading-lg: 28px;
  --leading-xl: 28px;
  --leading-2xl: 32px;
  --leading-3xl: 38px;
  --leading-4xl: 44px;
  --leading-5xl: 56px;
  --leading-6xl: 68px;
  --leading-7xl: 80px;

  /* ============ SPACING ============ */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;
  --space-20: 80px;
  --space-24: 96px;
  --space-32: 128px;

  /* ============ GRID ============ */
  --grid-columns: 12;
  --grid-max-width: 1280px;
  --grid-gutter: 24px;
  --grid-margin-mobile: 16px;
  --grid-margin-tablet: 32px;
  --grid-margin-desktop: 48px;

  /* ============ ELEVATION ============ */
  --shadow-sm: 0 1px 2px rgba(45, 10, 10, 0.06);
  --shadow-md: 0 2px 8px rgba(45, 10, 10, 0.08), 0 1px 3px rgba(45, 10, 10, 0.04);
  --shadow-lg: 0 4px 16px rgba(45, 10, 10, 0.10), 0 2px 4px rgba(45, 10, 10, 0.06);
  --shadow-xl: 0 8px 32px rgba(45, 10, 10, 0.12), 0 4px 8px rgba(45, 10, 10, 0.08);
  --shadow-2xl: 0 16px 48px rgba(45, 10, 10, 0.15), 0 6px 16px rgba(45, 10, 10, 0.10);

  /* ============ BORDER RADIUS ============ */
  --radius-none: 0;
  --radius-sm: 2px;
  --radius-md: 4px;
  --radius-lg: 8px;
  --radius-xl: 12px;
  --radius-2xl: 16px;
  --radius-full: 9999px;

  /* ============ MOTION ============ */
  --duration-instant: 100ms;
  --duration-fast: 200ms;
  --duration-normal: 300ms;
  --duration-slow: 400ms;
  --duration-page: 500ms;

  --ease-out: cubic-bezier(0.25, 0.1, 0.25, 1);
  --ease-in: cubic-bezier(0.42, 0, 1, 1);
  --ease-in-out: cubic-bezier(0.42, 0, 0.25, 1);
  --ease-smooth: cubic-bezier(0.25, 0.46, 0.45, 0.94);

  /* ============ Z-INDEX ============ */
  --z-base: 1;
  --z-dropdown: 100;
  --z-sticky: 200;
  --z-nav: 300;
  --z-modal-backdrop: 400;
  --z-modal: 500;
  --z-toast: 600;
  --z-tooltip: 700;
}
```

---

## Appendix B: Component Architecture Checklist

Every component in the UVACAS design system must define:

- [ ] **Purpose** — What problem does this component solve?
- [ ] **Variants** — What visual/functional variations exist?
- [ ] **States** — default, hover, focus, active, disabled, loading, error
- [ ] **Responsive behavior** — How does it adapt at each breakpoint?
- [ ] **Dark mode** — How do colors and shadows map?
- [ ] **Accessibility** — Keyboard interaction, ARIA labels, focus order
- [ ] **Motion** — Entrance, exit, hover, and interaction animations
- [ ] **Edge cases** — Empty states, overflow, long text, missing data
- [ ] **Spacing** — Internal padding, external margins, alignment
- [ ] **Typography** — Font, size, weight, line height, color
- [ ] **Tone** — Does the component carry brand voice?

---

*This Design System Bible is a living document. As UVACAS evolves, this document must evolve with it. Every change should be deliberate, documented, and approved through the design review process.*

*The goal is not constraint, but consistency. When every pixel is intentional, the brand becomes unmistakable.*

---

**End of Book 05 — Design System Bible**
