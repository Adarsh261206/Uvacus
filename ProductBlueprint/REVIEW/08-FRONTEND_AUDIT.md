# FRONTEND ARCHITECTURE AUDIT — Principal Engineer Review

## UVACAS Gifting Solution — Frontend Implementation Assessment

---

**Reviewer:** Principal Frontend Engineer
**Date:** 2026-07-05
**Stack Under Review:** Next.js 15 App Router, React 19, TypeScript Strict, Tailwind CSS v4, Radix UI, Zustand, TanStack Query v5, next-intl, React Hook Form + Zod
**Document Reference:** Book 08 — Frontend Architecture (v1.0.0)

---

## Executive Summary

**Overall Score: 5.8/10 — CONDITIONAL PASS WITH SIGNIFICANT RESERVATIONS**

The Frontend Architecture document (Book 08) is structurally organized and demonstrates awareness of modern React patterns. However, it reads like an aspirational style guide rather than a production-ready architecture specification. Several fundamental decisions are either contradictory, unimplementable as written, or missing critical details that will surface as blockers during development.

The document scores well on **intent** (correct technology choices, good understanding of Server Components, proper state separation) but fails on **execution specificity** (no enforcement mechanisms, ambiguous directory ownership, incomplete rendering analysis, no performance budgets tied to CI, no error recovery strategies for data fetching).

**Three Critical Risks:**
1. The `'use client'` strategy is aspirational with zero enforcement — Server Component benefits will erode within 2 sprints
2. Zustand store locations are duplicated (`stores/` vs `features/*/stores/`) with no ownership rules — expect merge conflicts and stale stores by sprint 4
3. The rendering strategy for the catalog (SSR) is wrong — this will be the highest-traffic page and the current approach will cause poor TTFB and high server load

---

## 1. Framework Choice — Score: 6/10

### Next.js 15 App Router

**Correct choice for this application.** The B2B corporate gifting platform needs SSR for SEO-critical marketing pages, CSR for authenticated admin experiences, and ISR for content-driven pages (blog, product detail). The App Router's Server Components by default align well with this mixed rendering requirement.

However, several trade-offs are not discussed:

| Concern | Assessment |
|---------|------------|
| **Build time** | With 49+ Prisma models, `next build` will be slow (5-8 minutes estimated). No discussion of build perf optimization or incremental build caching. |
| **Cold starts** | Serverless functions on Vercel may have 1-3s cold starts for SSR pages. The catalog (`/gifts`) is marked SSR — this will hurt LCP on first visit. |
| **ISR scalability** | ISR with 5-minute revalidation for product detail pages means stale data windows. No discussion of the `stale-while-revalidate` trade-off for pricing/stock-sensitive pages. |
| **Middleware overhead** | Auth middleware using `auth()` on every request will add 50-200ms latency. No discussion of middleware matcher optimization. |

### React 19

React 19 is used but the migration from React 18 is not addressed:

- **No React 19 upgrade checklist.** React 19 introduces breaking changes in `useRef` behavior, `forwardRef` deprecation (ref as prop now), and `use` hook. The document uses `forwardRef` extensively (section 5.2) without acknowledging that React 19 makes this optional.
- **No `use()` hook usage.** React 19's `use()` hook for reading Promise/context directly in render is not mentioned. This is the primary new pattern for Server Components and should replace some `await` patterns.
- **Stability concern:** React 19 introduced `<StyleSheet>` management, asset loading improvements, and `documentMetadata` — none of these are evaluated for fit.

### SSR/SSG/ISR Decisions — Critical Gap

**The rendering strategy table (section 8) has a fundamental error:**

| Page | Documented Strategy | Recommended Strategy | Rationale |
|------|-------------------|---------------------|-----------|
| `/gifts` (Catalog) | SSR | ISR + Client Filtering + PPR | Catalog products change infrequently (hourly at most). Filters and personalization can be client-side. SSR every request is wasteful. |
| `/programs/new` (Wizard) | CSR | CSR (correct) | Heavy interactivity, multi-step. No SEO need. |
| `/programs/[id]` | CSR | ISR + Client hydration | Program details are not user-specific beyond permission checks. ISR with 30s revalidation + TanStack Query on client would be faster. |
| `/login`, `/register` | SSR | CSR | These have zero SEO value. SSR adds unnecessary server load. Auth pages should be static shell with client-side form handling. |

### Server Components vs Client Components Split

The document describes the correct pattern (Server Components as outer shell, thin client boundaries) but provides no mechanism to enforce it:

- **No ESLint rule for `'use client'` placement.** Without `@typescript-eslint/require-client-boundary` or a custom rule, developers will default to slapping `'use client'` at the top of every page that needs a single `useState`.
- **No composition examples for common patterns.** How do you handle a Server Component that needs a client-side search bar? The composability example (section 4.3) shows ProductPage but doesn't show the import boundary — the Server Component imports a Client Component, which is correct, but the document should explicitly state that Server Components can import Client Components but not vice versa.

---

## 2. Folder Structure — Score: 5/10

### Feature-Based Architecture

Feature-based organization is correct for this application. The domain boundaries (auth, catalog, programs, orders, dashboard, brand-store, admin) are well-identified and map cleanly to business concerns.

### Critical Issue: Duplicate Store Locations

```
stores/                          # Root-level stores
├── auth.store.ts                # ← CONFLICT: also in features/auth/stores/
├── cart.store.ts
├── catalog.store.ts             # ← CONFLICT: also in features/catalog/stores/
├── ui.store.ts
├── program.store.ts             # ← CONFLICT: also in features/programs/stores/
└── notification.store.ts

features/
├── auth/stores/                 # ← CONFLICT: also at stores/auth.store.ts
├── catalog/stores/              # ← CONFLICT: also at stores/catalog.store.ts
├── programs/stores/             # ← CONFLICT: also at stores/program.store.ts
├── orders/stores/
├── brand-store/stores/
└── admin/stores/
```

The root `stores/` directory contains auth, catalog, and program stores that ALSO appear in `features/*/stores/`. The document does not specify which location is authoritative. This WILL cause:

- Merge conflicts when two developers modify "the same" store in different locations
- Import confusion (`@/stores/auth.store` vs `@/features/auth/stores/authStore`)
- Dead code when one location becomes stale and the other is active

**Fix:** Eliminate `stores/` root directory entirely. All stores live in `features/*/stores/`. Cross-feature stores (ui, notification, cart) live in a `stores/` directory at root or in a `features/shared/stores/` directory. The document must explicitly state: "No store should exist in both locations."

### Barrel File Contradiction

The barrel file policy (section 2.7) states:

> `components/ui/` — No barrel — **Forbidden** — prevents tree-shaking.

But each component directory REQUIRES an `index.ts` barrel. So `import { Button } from '@/components/ui/Button'` imports from `components/ui/Button/index.ts`, which IS a barrel file. The statement "barrel files for ui/ are forbidden" is misleading — what's actually forbidden is a centralized `components/ui/index.ts` barrel. The doc should say "no centralized barrel at `components/ui/` level" not "no barrel."

Furthermore, the policy states barrels are "forbidden" for tree-shaking, yet `hooks/`, `types/`, and `constants/` are "allowed" to have barrels. This is inconsistent — tree-shaking concerns apply equally to all directories.

### Private File Convention Not Enforced

Section 16.5 introduces `_` prefix for private files but provides no ESLint rule to prevent cross-boundary imports. Without enforcement, this convention will be ignored by sprint 2. A custom ESLint rule `import/no-internal-modules` or `@typescript-eslint/no-restricted-imports` must be configured.

### Co-location Concerns

Tests and stories are co-located with components. This is correct for small-to-medium applications but will create noise in file explorers as the component library grows (30+ UI components × 3 files each = 90+ files in `components/ui/`). The document should acknowledge this trade-off and define at what scale stories should be extracted.

---

## 3. Component Architecture — Score: 6/10

### Radix UI Wrapping

The Radix UI wrapping pattern (section 5.2) is correct and well-specified. The `Modal` example demonstrates proper forwardRef, className merging, and size variants.

**Missing critical details:**

- **No `'use client'` on Radix wrappers.** The Modal example in section 5.2 correctly has `'use client'`, but the document (section 5.5) says components should "default to Server Component safety (no `'use client'` unless necessary)." This is contradictory — Radix UI primitives are ALL client-side. Every component in `components/ui/` that wraps a Radix primitive MUST have `'use client'`. This should be stated explicitly.

- **No server-compatible fallback for Radix components.** When a Modal/Toast/etc. is rendered on the server (before hydration), what renders? The document doesn't specify. Radix components will throw if rendered on the server without proper hydration guards.

### Compound Component Pattern

The Stepper example is mentioned but not shown. A multi-step wizard with 6 steps is a critical path feature — the compound component pattern should be fully documented with context providers, state management, and accessibility (announcing step changes to screen readers).

### Polymorphic Components

Only Button is mentioned for `asChild` polymorphism. This pattern should be extended to more components (Card, Badge, Tag) but there's no guidance on when to use `asChild` vs. when to avoid it. Overuse of `Slot`/`asChild` causes TypeScript complexity and makes components harder to reason about.

### Component Composition Gaps

The document describes three patterns (compound components, polymorphic, hooks) but doesn't provide a decision flowchart for choosing between them. Teams will inconsistently apply patterns, leading to architectural drift.

**Specific missing composition concerns:**

1. **DataTable composability.** The DataTable component is listed but its API is not specified. For a B2B platform with heavy data display (orders, recipients, reports), the table component is arguably the most important UI component. No column definitions, sorting, filtering, selection, or pagination API is defined.

2. **No `children` vs `render props` guidance.** When should a component use `children` (composition) vs. render props (flexibility) vs. slots (Radix pattern)? Not discussed.

3. **CustomizationPreview component.** Listed in `components/catalog/` but no specification. This is the real-time brand mockup feature — a technically challenging component that needs canvas/SVG rendering strategy, performance optimization, and Cloudinary integration. Entirely undocumented.

---

## 4. State Management — Score: 6.5/10

### Four-Layer Separation

The separation into Server State (TanStack Query), Client State (Zustand), URL State (search params), and Form State (RHF + Zod) is architecturally sound and appropriate for this application.

### Zustand Store Scoping Concerns

**Duplicate store issue** (from section 2) applies here. Additionally:

- **No hydration strategy for persisted stores.** The doc says `theme` and `cart` are persisted to localStorage, but Zustand's `persist` middleware with localStorage causes hydration mismatches in Next.js. The document doesn't mention `useSyncExternalStore` or handling SSR where localStorage is unavailable.
- **No store migration strategy.** Schema changes to persisted stores (adding/removing cart fields) will cause runtime errors for users with stale localStorage data. Zustand's `persist` middleware supports `version` and `migrate` — not mentioned.
- **Wizard state not recoverable.** The Program Wizard stores state in Zustand (section 9.5). If the user refreshes the browser, the wizard state is lost. The document should use URL state (`?step=2`) or sessionStorage for wizard persistence.

### React Query Configuration

The query client configuration is reasonable (`staleTime: 30000`, `gcTime: 300000`). However:

- **No retry strategy differentiation.** `retry: 1` globally is too aggressive for 401/403/404 errors (should not retry) but too conservative for network flakes (should retry 2-3 times with exponential backoff).
- **No prefetching strategy.** For dashboard pages that link to detail pages (e.g., program list → program detail), TanStack Query prefetching on hover should be standard. Not mentioned.
- **No query key factory.** The doc uses string literals for query keys (`['programs', companyId]`). Without a query key factory, keys will inevitably collide or be inconsistent across features.

### URL State Pattern

The `useCatalogFilters` hook pattern is good but incomplete:

- **No optimistic UI for filter changes.** The hook writes via `router.push()` which causes a full navigation. For filter UIs, `useRouter().replace()` with shallow routing should be used. Not mentioned.
- **No URL state for the Program Wizard.** The multi-step wizard should encode the current step in the URL for deep linking, browser back/forward support, and refresh resilience. Instead, step state is in Zustand (section 12.2).
- **No URL state for the Brand Store Setup wizard.** Same issue as Program Wizard.

### Form State

The React Hook Form + Zod pattern is well-specified. The multi-step validation approach (`methods.trigger(fields)` per step) is correct.

**Concerns:**

- **`mode: 'onBlur'` with `reValidateMode: 'onChange'`** — This means errors appear only after the user blurs a field, then live-validate as they type. For long forms (Program Wizard step 2: Recipient Upload with 500+ entries), this will cause performance issues. The validation debouncing strategy is not discussed.
- **No form-level error recovery.** If a mutation fails mid-wizard, the user's form data is preserved in Zustand but the error state (which step failed, why) is not. The document should specify error recovery UX for multi-step forms.

---

## 5. Server Components & Data Fetching — Score: 5.5/10

### Data Fetching Location

Server Components fetch data from the service layer (section 4.4). This is correct.

**Missing details:**

- **No React.cache() usage.** The doc mentions `cache()` function for deduplication (section 6.4) but never shows its usage. For Server Components that call the same service function in `generateMetadata` and the page component, `React.cache()` is essential to prevent double-fetching.
- **No parallel data fetching pattern.** Pages that need multiple data sources (e.g., Product Detail needs product + reviews + related products) should use `Promise.all()` for parallel fetching. Not shown.
- **No streaming/Suspense boundaries for data fetching.** The doc mentions streaming in passing but doesn't show how to wrap parallel fetches in Suspense boundaries for progressive rendering.

### Cache Revalidation Strategy

| Gap | Impact |
|-----|--------|
| No `revalidateTag()` usage | All ISR pages use `revalidatePath()` which is coarser-grained. Updates to a product should revalidate the product page AND the catalog listing. Not discussed. |
| No webhook handler example | On-demand revalidation is mentioned but no API route handler for webhook-based revalidation is shown. |
| No stale-while-revalidate analysis | ISR with 5-minute revalidation means users may see stale prices for up to 5 minutes. For a B2B gifting platform with negotiated pricing, this is a business risk. |
| No CDN cache header strategy | The doc mentions Cloudflare/Vercel Edge caching (section 6.4) but no `Cache-Control` header configuration for SSR pages. |

### Error Handling in Server Components

- **No error recovery for data fetching.** Server Components that throw during data fetching will trigger the nearest `error.js`. But there's no pattern for partial errors — if a Server Component needs 3 data sources and 1 fails, the entire page crashes. The document should specify a data fetching pattern with `try/catch` per data source.
- **No `notFound()` usage pattern.** Product detail pages that receive an invalid slug should call `notFound()`. Not mentioned.

### Missing: Partial Prerendering (PPR)

Next.js 15 supports PPR (Partial Prerendering), which allows static shell with dynamic holes. The Catalog page (`/gifts`) is the ideal candidate:
- Static: Category names, price ranges, product cards structure
- Dynamic: Filtered results, user-specific pricing, stock availability

PPR is not evaluated in the document. This is a missed optimization that could render the catalog at near-static speed with dynamic data islands.

---

## 6. Client Components & Interactivity — Score: 5/10

### 'use client' Boundary Leakage

The "thin client boundary" pattern (section 4.3) is the correct approach, but the document provides NO enforcement:

**No ESLint configuration shown.** The document shows TypeScript strict mode (section 2.1) and coding standards but no ESLint rules for the React 19/Next.js 15 ecosystem. Specifically missing:

- `@typescript-eslint/no-restricted-imports` — to prevent Server Components from importing Client Component modules
- `eslint-plugin-react-server-components` or equivalent — to detect Server Component violations
- `next/no-client-component-in-server-component` — to catch `'use client'` boundary violations

**Impact:** Teams will put `'use client'` on entire page components because it's faster than extracting interactive elements. Server Component benefits (zero JS for static content, direct DB access, smaller bundles) will be lost within weeks.

### Event Handling

No discussion of event delegation patterns. For data tables with hundreds of rows (RecipientTable, OrderTable), rendering individual event handlers per row causes performance issues. Event delegation on the table element is preferred but not mentioned.

### Debouncing/Throttling

The `useDebounce` hook is mentioned for search (300ms). Missing:

- **No throttle for scroll/resize handlers.** The dashboard has scroll-based widgets and potentially infinite-scroll components. No throttle strategy.
- **No debounce for filter changes.** The catalog has multi-select filters. Rapid filter clicking will fire multiple API calls. Debouncing filter changes at 150ms is standard.
- **No `useDeferredValue` usage.** React 18+ provides `useDeferredValue` for deferring non-urgent UI updates. For filter UIs, this is often better than debouncing. Not mentioned.

### Intersection Observer

`useIntersectionObserver` and `useInfiniteScroll` hooks are listed in shared hooks (section `/hooks/`) but:

- **No infinite scroll implementation detail.** The RecipientTable, OrderTable, and Catalog all need infinite scroll or pagination. The document specifies pagination in the IA (section 5.2 of Book 04) but doesn't decide between infinite scroll (better UX) and paginated (better performance).
- **No `loading="lazy"` for below-fold images.** The document specifies lazy loading for all non-priority images (section 7.1) but doesn't mention IntersectionObserver-based lazy loading for iframes or async content.

---

## 7. Performance & Bundle Size — Score: 4/10

### Code Splitting

Dynamic imports are mentioned (section 6.2) but no concrete examples are provided:

- **No `next/dynamic` example.** How should the ProductGallery lazy load? What about the RichTextEditor? What loading UI (skeleton) should be shown?
- **No route group code splitting verification.** The doc claims `(marketing)`, `(auth)`, and `(app)` route groups ensure code isolation, but Next.js route groups do NOT automatically split code by group — they only affect URL structure. Actual code splitting requires separate layouts or dynamic imports.
- **No component-level `React.lazy()` usage.** The doc mentions it for LogoPreview but doesn't standardize the pattern.

### Bundle Analysis

**No bundle analysis strategy is implementable as documented:**

> Bundle analysis via `@next/bundle-analyzer` runs before every production release with targets: main JS bundle < 120KB (gzipped)

- No `@next/bundle-analyzer` configuration is shown
- No CI integration (how does CI "run" bundle analysis?)
- No threshold enforcement (who checks the 120KB target?)
- No baseline measurement (current bundle size is unknown)
- No `size-limit` or `bundlesize` package configuration

### Image Optimization

Image strategy is well-specified (section 7). Good use of Cloudinary, proper `sizes` attribute, aspect ratio enforcement.

**Gaps:**

- **No `placeholder="blur"` with `blurDataURL` generation strategy.** The doc mentions `blurDataURL` but doesn't specify how to generate these — at build time? Via Cloudinary? Manual?
- **No image CDN fallback.** If Cloudinary is down, what happens to product images? No discussion of CDN redundancy.
- **No video handling.** The Platform page and Solutions pages likely need product videos or brand videos. No image/video strategy for these media types.

### Font Loading

next/font is implied but not configured:

- **No font subsetting configuration.** Hindi needs Devanagari subset. English needs Latin (with diacritics for Indian names). Not discussed.
- **No `display` swap strategy.** The doc should specify `font-display: optional` for body text (avoid FOIT) and `font-display: swap` for headings (brand-important).
- **No preload strategy.** Critical fonts (Inter, Playfair Display) should be preloaded. Not mentioned.

### Core Web Vitals

Targets are specified (section 6.6) but:

- **No per-page-type monitoring.** LCP target of 1.5s is impossible for an SSR catalog page with dynamic content and images. The document should define page-type-specific targets.
- **No Real User Monitoring (RUM).** No mention of web-vitals library, Vercel Analytics, or DataDog RUM for actual user measurement.
- **No CI performance budget.** LCP/CLS/TTFB budgets are aspirational without Lighthouse CI or Playwright performance assertions in CI.

---

## 8. Routing — Score: 5/10

### App Router Features Not Used

| Feature | Should Use | Current Status |
|---------|-----------|---------------|
| **Parallel Routes** | `@recipients`, `@gifts`, `@tracking` sub-pages in `/programs/[id]` | Not mentioned |
| **Intercepting Routes** | Quick View modal on product card clicks | Not mentioned |
| **Route Groups** | Used for `(marketing)`, `(auth)`, `(app)` | Correct usage |
| **Group Routes without layout** | Not used | Should consider for auth routes that share no layout |

### Route Design Issues

- **URL structure inconsistency.** Marketing uses `/gifts?occasion=diwali` (search params), but the IA (Book 04) specifies a hierarchical structure: `/gifts/by-occasion/diwali`. The rendering strategy doesn't decide between these two URL patterns.
- **No canonical URL strategy.** Marketing pages with multiple filter combinations need `<link rel="canonical">` to prevent SEO dilution. Not mentioned.
- **No breadcrumb schema.** The IA specifies breadcrumbs but the frontend architecture doesn't mention JSON-LD breadcrumb generation.

### Loading & Error States

- **`loading.js` at root only.** Route groups should have their own `loading.js` files for contextual loading UI. The `(app)` group's dashboard should show a skeleton dashboard, while `(marketing)` should show a page-level skeleton.
- **`error.js` not per-route-group.** Same issue — authenticated errors should show "Contact support" UI, marketing errors should show "Try again" UI.
- **`not-found.js` at root only.** `not-found.js` should exist at route group level or at least for `(marketing)/gifts/[slug]` and `(marketing)/resources/blog/[slug]`.

### Middleware

- **No `matcher` configuration.** The middleware.ts uses `auth()` wrapper but the doc doesn't show the `config.matcher` export. Without a matcher, middleware runs on EVERY request including static assets, images, and API routes — adding latency to all requests.
- **No rate limiting.** Public API routes and auth endpoints need rate limiting. Middleware is the correct layer for this. Not mentioned.

### Deep Linking

The document correctly identifies the need for shareable URLs via search params. However:

- **Dashboard state is not deep-linkable.** Dashboard tabs, date ranges, and filters are not encoded in URLs. A user cannot share a link to "dashboard showing Q1 2026 data."
- **Program detail sub-tabs not deep-linkable.** `/programs/123#recipients` or `/programs/123/recipients` — the document uses the latter (sub-route) which is correct, but the doc should confirm and justify this approach.

---

## 9. Accessibility — Score: 4/10

### Radix UI ARIA

Radix UI provides excellent ARIA attributes out of the box. However, the document overly relies on this:

- **No acknowledgement of Radix's limitations.** Radix does not handle focus management for custom compositions, does not provide skip-to-content links, and does not handle reduced motion preferences. These must be implemented manually.
- **No custom component audit.** Components not backed by Radix (Stepper, Timeline, Charts) have no accessibility specification. These are entirely custom and will be inaccessible unless specifically designed.

### Keyboard Navigation

- **No tab order specification.** The Program Wizard, DataTable, and filter UIs have complex tab orders. Not specified.
- **No escape key handling.** All modals, drawers, and dropdowns should dismiss on Escape. Radix handles this for Dialog but custom compositions (filter drawer, mobile nav) do not.
- **No arrow key navigation.** DataTable rows should support arrow key navigation. Filter lists should support arrow key selection. Not mentioned.

### Focus Management

- **No focus trap specification.** Modals and drawers must trap focus. Radix Dialog does this, but Drawer (custom composition) and MobileNav are not Radix-backed.
- **No focus restoration.** When a modal closes, focus should return to the triggering element. Not mentioned.
- **No skip-to-content.** The marketing pages have complex headers and mega-menus. No skip navigation link is specified.

### Color Contrast

The design system (Book 05) defines a beautiful palette, but contrast is not validated:

- **Primary-500 (#A82828) on Cream-500 (#F5F0E8)** — contrast ratio should be checked. Burgundy on cream may fail WCAG AA for small text.
- **Primary-400 (#C94A4A) on dark backgrounds** — may pass AA, but the lighter variants (Primary-300, Primary-200) could fail as background colors with white text.
- **No dark mode contrast check.** Dark mode uses inverted colors that need independent contrast verification.

### Screen Reader Testing

No screen reader testing plan is mentioned:

- **VoiceOver (macOS/iOS)**: Required for Apple ecosystem users
- **NVDA (Windows)**: Most common screen reader globally
- **TalkBack (Android)**: Required for Android users
- **JAWS (Windows)**: Enterprise standard

### Accessibility Testing Automation

**No axe-core integration.** The document should specify:

- `@axe-core/playwright` for E2E accessibility assertions
- `jest-axe` for unit-level accessibility checks
- CI integration that fails builds on critical violations

---

## 10. Responsive Behavior — Score: 5/10

### Mobile-First CSS

Tailwind CSS is mobile-first by default (`sm:`, `md:`, `lg:` prefixes apply at breakpoint and above). The document correctly uses Tailwind but doesn't explicitly state the mobile-first CSS strategy.

### Breakpoint Strategy

Breakpoint values are referenced from the design system but NOT reproduced in the frontend architecture:

- The architecture document should specify breakpoint values (or reference Book 05 explicitly)
- No guidance on component-level breakpoint customization vs. global breakpoint tokens
- No mention of container queries (`@container`) for component-level responsive behavior

### Touch Targets

The minimum touch target size (44x44px WCAG 2.2) is not mentioned:

- **Icon buttons** (Header nav icons, mobile menu toggle, filter close button) need explicit hit area enlargement
- **Product card CTAs** on mobile need minimum 44px height
- **No tap target verification plan** — how will this be verified? Playwright assertions? Manual audit?

### Thumb Zone

Mobile navigation critical actions (search, cart, menu) should be in the thumb-friendly bottom zone or top zone. Not discussed.

### Device-Specific Testing

No device matrix is defined:

- **Small mobile:** iPhone SE (375×667)
- **Standard mobile:** iPhone 15 Pro (390×844)
- **Large mobile:** Galaxy S24 Ultra (412×914)
- **Foldable:** Galaxy Fold (653×840 unfolded)
- **Tablet:** iPad Air (820×1180)
- **Small desktop:** 1280×720
- **Standard desktop:** 1440×900
- **Large desktop:** 1920×1080

No responsive testing checklist mentioning these devices.

---

## 11. Internationalization — Score: 6/10

### next-intl Implementation

The next-intl configuration is well-specified:

- `localePrefix: 'as-needed'` — correct for an India-first platform where English is default
- Namespaced translation files — correct for maintainability
- ICU message format — correct for pluralization

### Translation Management — Critical Gap

**Who manages translations?** For Hindi (hi), the document specifies the file structure but no:

- **Translation extraction workflow.** How are new translation keys extracted from code? No `extract` script specified.
- **Translation management system.** No mention of Crowdin/Lokalise/Pontoon for non-technical translators.
- **Quality assurance process.** Who reviews Hindi translations? Are translations done by native speakers?
- **Fallback strategy.** If a Hindi translation key is missing, does it fall back to English? `next-intl` supports this but the strategy should be documented.

### RTL Support Is Superficial

The RTL section (14.4) mentions `dir="rtl"` and logical CSS properties. This is insufficient:

- **No audit of third-party libraries for RTL compatibility.** Radix UI has partial RTL support. Charts/visualizations may not support RTL at all.
- **No RTL test plan.** How will RTL rendering be verified? Playwright screenshots?
- **No future-language planning.** Arabic (next logical expansion for the Middle East market) is right-to-left. Hindi is left-to-right. The RTL work should align with a specific market expansion plan.

### Number/Date Formatting

- **`useFormatter()` is mentioned** but no specific number format configuration is shown. Indian number formatting uses lakhs/crores (1,00,000 / 1,00,00,000), not international formatting (100,000 / 10,000,000).
- **Currency formatting** should default to ₹ INR with locale-aware positioning (₹1,000 in India, but ₹1,000 in other contexts may differ).

### Content Expansion

Text growth in Hindi vs English is not addressed:

- English: "Continue" (8 chars) → Hindi: "जारी रखें" (12 chars, 50% expansion)
- English: "Add to Program" (14 chars) → Hindi: "कार्यक्रम में जोड़ें" (20 chars)
- **Button width constraints** will break with Hindi text. No strategy for handling text expansion (min-width with padding, flexible buttons, abbreviation).

---

## 12. Testing Strategy — Score: 4.5/10

### Test Stack (Good)

Vitest + React Testing Library + MSW + Playwright + User Event is the correct modern stack. Vitest over Jest is the right call for ESM support and speed.

### No Coverage Thresholds

The document says what to test but not how MUCH to test:

| Gap | Impact |
|-----|--------|
| No minimum statement coverage | Utilities will have 0% coverage |
| No branch coverage minimum | Conditional logic will be untested |
| No function coverage | Callback-heavy components will have gaps |
| No line coverage threshold | Dead code will accumulate |

**Recommended thresholds for CI failure:**
- Statements: 80%
- Branches: 75%
- Functions: 80%
- Lines: 80%

### Missing Testing Patterns

- **No Server Component testing strategy.** Server Components run on the server and return Promises. How do you test them? React Testing Library doesn't support async Server Components natively.
- **No MSW handler organization.** With 11+ services, MSW handlers need clear organization. No directory structure or handler factory pattern is specified.
- **No Playwright test organization.** Page objects are mentioned but no page object structure or example is shown.
- **No visual regression testing.** The document mentions Playwright for E2E but not for visual regression. Chromatic and Percy are not mentioned. Playwright's own snapshot testing (`toHaveScreenshot()`) is not configured.

### Accessibility Testing

- **`jest-axe`** not mentioned for component-level a11y assertions
- **`@axe-core/playwright`** not mentioned for E2E a11y audits
- **No CI a11y gate** — accessibility violations should fail CI builds

### Test File Naming Inconsistency

The doc uses `Component.test.tsx` for tests and `Component.stories.tsx` for stories. But:
- `hooks/` hooks use `useHook.ts` — test files should be `useHook.test.ts` (confirmed, section 16.2)
- `lib/` utilities use `util.ts` — test files should be `util.test.ts`

This is consistent and correct.

---

## 13. Build & CI/CD — Score: 3/10

**This is the weakest section of the entire architecture document.** Build/CI/CD is almost entirely unspecified.

### Build Performance

No production build time estimate is provided. With 49+ Prisma models, Tailwind CSS v4 JIT, TypeScript strict mode, and Next.js 15, the build time will be significant. The document should acknowledge this and specify strategies:

- **Incremental build caching** (`next build` caching layer)
- **Prisma client generation** in build step (adds 30-60s)
- **Bundle analysis** as a build step

### CI Pipeline

No CI tool is specified (GitHub Actions? GitLab CI? CircleCI?). Missing:

| CI Stage | Required | Not Specified |
|----------|----------|---------------|
| Lint | `next lint` + ESLint | Not mentioned |
| Type check | `tsc --noEmit` | Not mentioned |
| Unit test | `vitest run` | Not mentioned |
| Build | `next build` | Not mentioned |
| E2E test | `playwright test` | Not mentioned |
| Bundle analysis | `ANALYZE=true next build` | Not mentioned |
| Accessibility | `axe-core` | Not mentioned |

### Preview Deployments

Vercel preview deployments for every PR are implied but not specified:

- No Vercel project configuration (`vercel.json`)
- No environment variable strategy for preview deployments (use production env, or sandbox env?)
- No database seeding strategy for preview environments

### Dependency Management

- **pnpm is not mentioned.** The doc specifies the stack but not the package manager. pnpm is the default recommendation for Next.js 15 projects.
- **No lockfile policy.** Are lockfiles committed? pnpm-lock.yaml should be committed.
- **No vulnerability scanning.** No mention of `pnpm audit`, Snyk, or Dependabot.
- **No dependency update strategy.** Renovate or Dependabot configuration? Update cadence?

### Environment Variables

- **No validation on build.** Missing environment variables should fail the build early, not at runtime.
- **No NEXT_PUBLIC_ variable policy.** Which variables are public vs. private?
- **No `.env.example`.** Template environment file with all required variables is not specified.

---

## 14. Developer Experience — Score: 5.5/10

### Hot Reload Performance

Next.js 15's Turbopack is fast, but with 49+ Prisma models and dozens of components:

- No mention of Turbopack configuration or known limitations
- No discussion of module resolution optimization (path aliases, tsconfig paths)
- The Prisma schema watcher (neon) may conflict with Next.js hot reload

### TypeScript Strict Mode

The TypeScript configuration (section 2.1) is thorough and correct for a greenfield project:

- `strict: true` — correct
- `noUncheckedIndexedAccess: true` — aggressive but correct for safety
- `exactOptionalPropertyTypes: false` — correct decision (avoids friction with common patterns)
- `noUnusedLocals` should also be `true` — not currently set

### ESLint + Prettier

**No ESLint configuration is shown.** The document specifies rules (section 2.2) but does not show:

- The `.eslintrc.json` or `eslint.config.mjs` file
- Plugin list (`@typescript-eslint`, `eslint-plugin-react`, `eslint-plugin-react-hooks`, `eslint-plugin-next`, `eslint-plugin-import`, `eslint-plugin-jsx-a11y`, `eslint-plugin-testing-library`)
- Integration with Prettier (`eslint-config-prettier` to avoid conflicts)

### Husky + lint-staged

Pre-commit hooks are not mentioned:

- **Husky v9** for git hooks
- **lint-staged** for running linters only on staged files
- **No pre-commit type check** — `tsc --noEmit` should run on staged files

### Debugging Tools

- React DevTools mentioned, but **React DevTools for Server Components** (RSC DevTools browser extension) is not mentioned
- **No TanStack Query DevTools** configuration — essential for debugging cache invalidation
- **No Zustand DevTools middleware** — the doc mentions `devtools` middleware but doesn't show the configuration or how to access it in the Redux DevTools extension

---

## 15. Specific Issues Found

### 20+ Concrete Issues with File References and Severity

| # | Issue | File Reference | Severity | Fix |
|---|-------|---------------|----------|-----|
| 1 | **Catalog rendering strategy is wrong** — SSR for every request is unnecessary and slow. Products change infrequently. | Section 8, `/gifts` row | **CRITICAL** | Change to ISR (60s revalidation) with client-side filtering. Evaluate PPR for hybrid approach. |
| 2 | **Zustand store duplication** — `stores/auth.store.ts` AND `features/auth/stores/` both exist with no ownership rules. | Section 1.1 (root stores/) vs Section 1.1 (features/*/stores/) | **CRITICAL** | Remove root `stores/` directory. All stores in `features/*/stores/`. Shared stores (ui, cart, notification) in `stores/` only. |
| 3 | **No `'use client'` enforcement** — The thin client boundary pattern will fail without ESLint rules. | Section 4.3 | **CRITICAL** | Add `eslint-plugin-react-server-components`. Add CI check for `'use client'` usage patterns. Add code review checklist item. |
| 4 | **React 19 migration not addressed** — `forwardRef` is deprecated in React 19 (ref as prop). The document uses `forwardRef` as a standard pattern. | Section 5.2, 5.5 | **HIGH** | Document React 19 upgrade guide. Use `ref` as prop where possible. Remove `forwardRef` from new components. |
| 5 | **No React.cache() usage** — `generateMetadata` and page component will double-fetch data without caching. | Section 4.4 | **HIGH** | Wrap all Server Component data fetching functions with `React.cache()`. Add this to the component contract. |
| 6 | **Middleware runs on every request** — No `config.matcher` to limit middleware to route-level requests only. | Section 13.2 | **HIGH** | Add `export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] }` to middleware.ts |
| 7 | **Wizard state not recoverable on refresh** — Zustand state is lost on browser refresh. Multi-step form data should be persisted. | Section 12.2, 9.5 | **HIGH** | Encode current step + form data in URL search params. Fall back to sessionStorage for large data. |
| 8 | **No parallel data fetching in Server Components** — Multiple data sources are fetched sequentially by default. | Section 4.4 | **HIGH** | Add `Promise.all()` pattern documentation. Wrap each data dependency in Suspense boundary for streaming. |
| 9 | **No bundle analysis in CI** — 120KB budget is aspirational without CI enforcement. | Section 6.3 | **HIGH** | Add `@next/bundle-analyzer` and `size-limit` to CI pipeline. Configure budget thresholds. |
| 10 | **No touch target specification** — 44x44px minimum not enforced. Icon buttons lack hit area. | Section 10 (responsive) | **HIGH** | Add `min-h-[44px] min-w-[44px]` to all interactive elements. Add Playwright touch target assertions. |
| 11 | **No translation extraction workflow** — New translation keys are manually added. No extraction from code. | Section 14 | **HIGH** | Add `next-intl` extract script. Integrate with TMS (Crowdin/Lokalise). Add CI check for missing translations. |
| 12 | **No test coverage thresholds** — No minimum coverage, coverage will degrade. | Section 15 | **HIGH** | Add `@vitest/coverage-v8` with thresholds: statements 80%, branches 75%, functions 80%, lines 80%. |
| 13 | **No axe-core CI integration** — Accessibility violations won't block builds. | Section 15 | **HIGH** | Add `@axe-core/playwright` to E2E suite. Fail CI on critical/serious violations. |
| 14 | **No Server Component testing strategy** — Current RTL patterns don't support async Server Components. | Section 15 | **HIGH** | Use Next.js testing utilities for Server Component rendering. Add documentation for testing patterns. |
| 15 | **No Prettier/ESLint config shown** — Coding standards are documented but not configured. | Section 2.2, 2.6 | **MEDIUM** | Provide complete `.eslintrc.json`, `prettier.config.mjs`, and `.husky/pre-commit` configuration. |
| 16 | **Barrel file policy contradictory** — Says barrels forbidden at `ui/` level but requires `index.ts` per component (which is a barrel). | Section 2.7 | **MEDIUM** | Clarify: "No centralized barrel at `components/ui/index.ts`." Remove the confusing "barrel forbidden" language. |
| 17 | **No `loading.js` per route group** — Single `loading.tsx` at root shows generic loader for all pages. | Section 1.1 | **MEDIUM** | Add `loading.js` for `(marketing)`, `(auth)`, and `(app)` route groups with contextual skeletons. |
| 18 | **No error.js per route group** — Same issue as loading.js. Error handling should be contextual. | Section 11.1 | **MEDIUM** | Add `error.js` for each route group. Different error UIs for public vs. authenticated pages. |
| 19 | **DataTable API not specified** — Most important B2B component has no API defined. | Section 1.1 (components/shared/DataTable/) | **MEDIUM** | Define column definitions, sorting, filtering, selection, pagination, row actions API. |
| 20 | **No video/image strategy for non-product media** — Platform page, Solutions page need videos. | Section 7 | **MEDIUM** | Add video strategy (Cloudinary video? Self-hosted? YouTube embed?). Add video loading optimization. |
| 21 | **No `use()` hook usage** — React 19's primary Server Component addition is not used or discussed. | Section 4 | **MEDIUM** | Use `use()` for reading Promises in Server Components. Reduces boilerplate compared to `await`. |
| 22 | **No retry strategy differentiation** — All queries retry once. 401/403/404 should not retry. | Section 9.2 | **MEDIUM** | Add selective retry: `retry: (failureCount, error) => error.status !== 401 && error.status !== 403 && error.status !== 404` |
| 23 | **Query key factory missing** — String literal query keys will cause collisions. | Section 9.2 | **MEDIUM** | Implement `queryKeyFactory` object: `queryKeys.programs.list(companyId)` instead of `['programs', companyId]` |
| 24 | **No font subsetting/preloading** — Devanagari subset for Hindi, font preload strategy missing. | Section 6 (performance) | **MEDIUM** | Add `next/font` configuration with `subset` option. Preload critical fonts. |
| 25 | **No CI/CD pipeline configuration** — No CI tool, stages, or process documented. | Section 15 (testing) | **MEDIUM** | Document GitHub Actions workflow: lint → type-check → test → build → deploy. Add `ci` script to package.json. |
| 26 | **No `notFound()` pattern for missing data** — Product detail for invalid slug should call `notFound()`. | Section 11 | **LOW** | Add `if (!product) notFound()` pattern to Server Component data fetching section. |
| 27 | **No visual regression testing tool** — Chromatic, Percy, or Playwright snapshot not specified. | Section 15 | **LOW** | Add Playwright `toHaveScreenshot()` assertions for critical pages. Consider Chromatic for Storybook integration. |
| 28 | **No `pnpm` specification** — Package manager not mentioned. Lockfile policy missing. | N/A | **LOW** | Specify `pnpm` as package manager. Document lockfile commit policy. Add `pnpm-lock.yaml` to CI cache. |

---

## Section Score Summary

| Section | Score | Key Weakness |
|---------|-------|-------------|
| 1. Framework Choice | 6/10 | SSR for catalog wrong. React 19 migration not addressed. |
| 2. Folder Structure | 5/10 | Duplicate store locations. Barrel file contradiction. |
| 3. Component Architecture | 6/10 | DataTable undefined. Radix limitations not discussed. |
| 4. State Management | 6.5/10 | Duplicate stores. No wizard persistence strategy. |
| 5. Server Components & Data Fetching | 5.5/10 | No React.cache(). No parallel fetching. No PPR evaluation. |
| 6. Client Components & Interactivity | 5/10 | No `'use client'` enforcement. No event delegation. |
| 7. Performance & Bundle Size | 4/10 | Bundle analysis not in CI. No performance budgets. |
| 8. Routing | 5/10 | No parallel/intercepting routes. No middleware matcher. |
| 9. Accessibility | 4/10 | No axe-core. No keyboard nav spec. No screen reader plan. |
| 10. Responsive Behavior | 5/10 | No touch target verification. No device test matrix. |
| 11. Internationalization | 6/10 | No translation workflow. RTL superficial. |
| 12. Testing Strategy | 4.5/10 | No coverage thresholds. No SC testing. No visual regression. |
| 13. Build & CI/CD | 3/10 | No CI pipeline. No build analysis. No env validation. |
| 14. Developer Experience | 5.5/10 | No ESLint config shown. No Husky/lint-staged. |
| **Overall** | **5.8/10** | |

---

## Final Recommendations

### Must Fix Before Implementation Starts

1. **Resolve store duplication** — Pick one location (`stores/` or `features/*/stores/`), document ownership rules.
2. **Change catalog rendering** — Switch from SSR to ISR with client-side filtering. Evaluate PPR.
3. **Add ESLint enforcement for `'use client'`** — Without enforcement, Server Component benefits vanish.
4. **Define CI/CD pipeline** — Document stages, tools, and thresholds before the first PR.
5. **Specify bundle analysis in CI** — The 120KB budget is worthless without enforcement.
6. **Add accessibility automation** — `jest-axe` + `@axe-core/playwright` in CI.

### Strongly Recommend

7. **Implement query key factory** — Prevent key collisions across 11+ feature modules.
8. **Add `React.cache()` to all Server Component data fetches** — Prevent double-fetching in `generateMetadata`.
9. **Move wizard state to URL** — Enable deep linking and browser refresh resilience for the Program Wizard.
10. **Define DataTable API** — Specify column, sorting, filtering, selection, and pagination interfaces.
11. **Add translation extraction workflow** — Automate the i18n pipeline.
12. **Set test coverage thresholds** — 80% minimum across all metrics.

---

*This audit was completed on 2026-07-05. The Frontend Architecture document (Book 08) requires revision of the identified issues before implementation begins. The underlying technology choices are sound, but the execution details, enforcement mechanisms, and operational concerns are insufficiently specified for a production B2B platform.*
