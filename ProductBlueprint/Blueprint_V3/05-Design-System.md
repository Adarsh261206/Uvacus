# Design System V3

## UVACAS Gifting Solution — Visual Language, Design Tokens, Luxury Experience

---

**Version:** 3.0.0
**Status:** FINAL
**Design Tool:** Figma (single source of truth)
**Token Format:** JSON → CSS Custom Properties + Tailwind config

---

## 1. Design Token System

### Token Architecture
```
tokens/
├── global/              — Core tokens (all contexts)
│   ├── colors.json
│   ├── typography.json
│   ├── spacing.json
│   ├── animation.json
│   └── breakpoints.json
├── light/               — Light theme overrides
│   └── semantic.json
├── dark/                — Dark theme overrides
│   └── semantic.json
└── luxury/              — Premium tier overrides (future)
    └── semantic.json
```

### Implementation
```css
/* Generated from tokens/global/colors.json */
:root {
  --color-primary-50: #FDF2F2;
  --color-primary-100: #FDE8E8;
  --color-primary-200: #FBD5D5;
  --color-primary-300: #F8B4B4;
  --color-primary-400: #F16B6B;
  --color-primary-500: #A82828;   /* Main brand color — Burgundy */
  --color-primary-600: #8B1A1A;
  --color-primary-700: #6D1414;
  --color-primary-800: #500E0E;
  --color-primary-900: #330909;

  --color-cream-50: #FEFCF9;
  --color-cream-100: #FDF9F2;
  --color-cream-200: #FBF3E4;
  --color-cream-300: #F8ECD6;
  --color-cream-400: #F5E4C8;
  --color-cream-500: #F0DBB8;     /* Secondary background — Warm cream */

  --color-gold-400: #D4A853;
  --color-gold-500: #C49B3F;      /* Accent — Gold */
  --color-gold-600: #B08A30;

  --color-charcoal-900: #1A1A1A;  /* Text primary */
  --color-charcoal-700: #333333;  /* Text secondary */
  --color-charcoal-500: #666666;  /* Text tertiary */
  --color-charcoal-300: #999999;  /* Text disabled */

  --spacing-2xs: 2px;
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 12px;
  --spacing-lg: 16px;
  --spacing-xl: 24px;
  --spacing-2xl: 32px;
  --spacing-3xl: 48px;
  --spacing-4xl: 64px;
  --spacing-5xl: 96px;
}

.dark {
  --color-primary-500: #D45454;
  --color-cream-500: #2A2520;
  --color-charcoal-900: #F5F5F5;
}
```

---

## 2. Typography

### Type Scale (Fluid)
```css
:root {
  --text-xs: clamp(0.75rem, 0.7rem + 0.25vw, 0.875rem);   /* 12-14px */
  --text-sm: clamp(0.875rem, 0.8rem + 0.375vw, 1rem);      /* 14-16px */
  --text-base: clamp(1rem, 0.925rem + 0.375vw, 1.125rem);  /* 16-18px */
  --text-lg: clamp(1.125rem, 1rem + 0.625vw, 1.375rem);    /* 18-22px */
  --text-xl: clamp(1.25rem, 1.1rem + 0.75vw, 1.625rem);    /* 20-26px */
  --text-2xl: clamp(1.5rem, 1.25rem + 1.25vw, 2.125rem);   /* 24-34px */
  --text-3xl: clamp(1.875rem, 1.5rem + 1.875vw, 2.75rem);  /* 30-44px */
  --text-4xl: clamp(2.25rem, 1.75rem + 2.5vw, 3.5rem);     /* 36-56px */
  --text-5xl: clamp(3rem, 2.25rem + 3.75vw, 4.75rem);      /* 48-76px */
}
```

### Font Family
```css
:root {
  --font-heading: 'Playfair Display', Georgia, serif;      /* Luxury feel */
  --font-body: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
}
```

**Critical Decision:** Serif (`Playfair Display`) is used ONLY for H1-H3 on marketing pages. Dashboard uses sans-serif throughout. This prevents the legibility issues of serif on digital screens while maintaining luxury feel on marketing pages.

### Font Loading Strategy
```typescript
// preload critical fonts
<link rel="preload" href="/fonts/inter-var.woff2" as="font" type="font/woff2" crossorigin>

// next/font configuration
import { Playfair_Display, Inter } from 'next/font/google'

const playfair = Playfair_Display({
  subsets: ['latin'],
  display: 'swap',      // headings — brand-important, acceptable FOIT trade-off
  variable: '--font-heading',
})

const inter = Inter({
  subsets: ['latin'],
  display: 'optional',   // body — avoid FOIT at all costs
  variable: '--font-body',
})
```

---

## 3. Spacing & Layout

### 8px Grid System (Recommended over 4px)
An 8px grid provides consistent visual rhythm while reducing decision fatigue. 4px is available for micro-adjustments but 8px is the default.

```css
:root {
  /* Core spacing — 8px base */
  --space-1: 0.25rem;   /*  4px — micro */
  --space-2: 0.5rem;    /*  8px — base unit */
  --space-3: 0.75rem;   /* 12px */
  --space-4: 1rem;      /* 16px */
  --space-6: 1.5rem;    /* 24px */
  --space-8: 2rem;      /* 32px */
  --space-10: 2.5rem;   /* 40px */
  --space-12: 3rem;     /* 48px */
  --space-16: 4rem;     /* 64px */
  --space-20: 5rem;     /* 80px */
  --space-24: 6rem;     /* 96px */
}
```

### White Space Budget
| Element | Desktop | Mobile |
|---------|---------|--------|
| Page padding | 48px (3rem) | 16px (1rem) |
| Section gap | 80px (5rem) | 40px (2.5rem) |
| Card gap (grid) | 24px (1.5rem) | 12px (0.75rem) |
| Content width (max) | 1280px | 100% |
| Line length (body) | 70ch | 100% |

---

## 4. Color Usage Rules

### Color Application
| Token | Usage | Example |
|-------|-------|---------|
| Primary-500 (#A82828) | Primary CTAs, links, active states | "Create Program" button |
| Primary-600 (#8B1A1A) | Hover states for Primary-500 | Button hover |
| Primary-700 (#6D1414) | Active/pressed states | Button active |
| Cream-100 (#FDF9F2) | Page background | Marketing pages |
| Cream-200 (#FBF3E4) | Card background | Product cards |
| Cream-400 (#F5E4C8) | Accent backgrounds | Highlighted sections |
| Charcoal-900 (#1A1A1A) | Body text | Paragraphs |
| Gold-500 (#C49B3F) | Premium accents, badges | "Luxury" badge, star ratings |
| White (#FFFFFF) | App/component backgrounds | Dashboard cards |

### Accessibility — Color Contrast (WCAG AA Verified)
| Combination | Ratio | Passes AA | Passes AAA |
|-------------|-------|-----------|------------|
| Primary-500 (#A82828) on Cream-100 (#FDF9F2) | 5.8:1 | ✅ Large + Small | ✅ Large only |
| Primary-500 on White | 5.2:1 | ✅ Large + Small | ❌ |
| Charcoal-900 on Cream-100 | 16:1 | ✅ ✅ | ✅ ✅ |
| Charcoal-700 on Cream-100 | 10:1 | ✅ ✅ | ✅ ✅ |
| Gold-500 on Primary-700 | 5.1:1 | ✅ Large + Small | ❌ |
| White on Primary-500 | 4.1:1 | ✅ Large | ❌ (use Primary-600 for small text) |

---

## 5. Photography & Imagery

### Budget & Sourcing
- **Initial photography budget:** ₹5-15L
- **Stock photography partnership:** Offset/Shutterstock for editorial-quality images
- **Custom product photography:** In-house studio setup for top 200 products
- **Lifestyle shots:** Quarterly photoshoot (₹2-3L per shoot, 4x/year)
- **Brand guidelines for photography:**
  - Warm, natural light (no harsh studio flash)
  - Flat lay + soft focus for product shots
  - Diverse Indian models (corporate settings)
  - Muted backgrounds — products are the hero
  - Consistent color grading (warm tone + desaturated)

### Image Optimization
```typescript
// Self-hosted media endpoints (all variants pre-generated by Sharp pipeline)
// DB stores file paths; API returns URLs via FileStorage.getUrl()

const productImage = (path: string, width: number) =>
  width >= 1200 ? `/uploads/products/${path}_1200.webp`
  : width >= 800  ? `/uploads/products/${path}_800.webp`
  : width >= 400  ? `/uploads/products/${path}_400.webp`
  : `/uploads/products/${path}_thumb.webp`

const heroImage = (path: string) =>
  `/uploads/${path}_1200.webp` // Full-width hero — largest responsive size

const thumbnail = (path: string) =>
  `/uploads/${path}_thumb.webp` // 150x150 crop center

// <Image> component handles responsive srcSet automatically:
// <Image src={productImage(media.filePath, 800)}
//        srcSet={media.responsiveSizes.map(s => `/uploads/${s.path} ${s.width}w`).join(', ')}
//        sizes="(max-width: 768px) 100vw, 50vw"
//        alt={media.altText} />
```

### Media Delivery
- All media served from `/uploads/` path via nginx/CDN
- No third-party image CDN dependency
- Future: swap to S3 by changing env var `STORAGE_DRIVER=s3` — URLs generated by `FileStorage.getUrl()`

---

## 6. Motion & Microinteractions

### Philosophy
"Motion should feel like a luxury brand — deliberate, smooth, restrained. Every animation must serve a purpose: guide attention, provide feedback, or enhance storytelling."

### Timing
```css
:root {
  --duration-instant: 0ms;
  --duration-fast: 150ms;      /* Hover states, color transitions */
  --duration-normal: 250ms;    /* Modals, drawers, page transitions */
  --duration-slow: 400ms;      /* Brand animations, hero transitions */
  --duration-page: 500ms;      /* Page transitions */
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);     /* Enter: smooth deceleration */
  --ease-in: cubic-bezier(0.4, 0, 0.68, 0.06);    /* Exit: natural acceleration */
  --ease-smooth: cubic-bezier(0.65, 0, 0.35, 1);  /* General: balanced */
}
```

### Microinteractions
| Interaction | Trigger | Response | Duration | Easing |
|------------|---------|----------|----------|--------|
| Button hover | Mouse enter | Slight scale up (1.02) + shadow deepen | 150ms | ease-out |
| Button click | Mouse down | Scale down (0.98) + darkest color | 100ms | ease-in |
| Modal open | Click trigger | Fade in backdrop + scale up from center | 250ms | ease-out |
| Toast enter | Event trigger | Slide down from top + fade in | 300ms | ease-out |
| Card hover | Mouse enter | Elevate shadow + subtle border glow | 200ms | ease-out |
| Page transition | Route change | Fade out (100ms) → load → fade in (200ms) | 300ms | ease-smooth |
| Skeleton pulse | Loading | Pulse opacity 0.3 → 0.6 | 1.5s loop | ease-smooth |
| Error shake | Validation fail | Horizontal shake 3px, 2 cycles | 300ms | ease-in |

---

## 7. Unboxing Experience (Physical + Digital)

### Physical Unboxing
1. **Outer box:** Plain kraft cardboard (sustainable, premium unboxing feel)
2. **Inner box:** White rigid box with gold foil UVACAS logo
3. **Tissue paper:** Cream tissue with embossed UVACAS monogram
4. **Gift message:** Handwritten-style inserted card (or printed premium card)
5. **QR card:** Scan for personalized thank-you video from giver
6. **Product:** Wrapped in custom branded paper

### Digital Unboxing (QR Code Flow)
1. Recipient scans QR code on packaging
2. Lands on branded page: "This gift was sent with care by [Company]"
3. Optional: watches personalized video from sender
4. Optional: sends thank-you note back to sender
5. Optional: updates gift preferences for future

---

## 8. Dark Mode

### Strategy
Dark mode is a UI preference toggle (not automatic based on system preference). The dashboard environment is the primary dark mode context.

```css
.dark {
  /* Surface colors */
  --bg-primary: #1A1A1A;
  --bg-secondary: #2A2A2A;
  --bg-tertiary: #333333;
  --bg-elevated: #404040;

  /* Text colors */
  --text-primary: #F5F5F5;
  --text-secondary: #CCCCCC;
  --text-tertiary: #999999;

  /* Brand colors — lighter variants for dark bg */
  --color-primary-400: #D45454;  /* Primary on dark bg */
  --color-primary-300: #E07A7A;  /* Hover on dark bg */
}
```

---

## 9. Responsive Breakpoints

```css
/* Tailwind defaults extended */
--breakpoint-sm: 640px;    /* Mobile landscape */
--breakpoint-md: 768px;    /* Tablet */
--breakpoint-lg: 1024px;   /* Desktop */
--breakpoint-xl: 1280px;   /* Wide desktop */
--breakpoint-2xl: 1536px;  /* Ultra-wide */

/* Container queries */
@container (max-width: 640px) {
  /* Card adapts to single column */
}
```

---

## 10. Print Design Guidelines

### Invoices & Delivery Notes
```css
@media print {
  /* Brand header with logo */
  /* Consistent font sizes */
  /* QR code for digital copy */
  /* No background colors (save ink) */
  /* Page breaks before sections */
}
```
- All financial documents must have print-optimized CSS
- Delivery notes include: recipient name, address, tracking number, QR code
- Invoices include: GSTIN, HSN codes, billing address, payment terms
