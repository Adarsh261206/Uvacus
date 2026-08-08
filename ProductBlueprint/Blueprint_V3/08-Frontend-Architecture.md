# Frontend Architecture V3

## UVACAS Gifting Solution — Next.js 15 / React 19 / TypeScript Strict / Production-Ready

---

**Version:** 3.0.0
**Status:** FINAL
**Critical Issues Resolved:** All 28 frontend issues

---

## 1. Rendering Strategy (Enforced)

| Page | Strategy | Rationale | Enforcement |
|------|----------|-----------|-------------|
| Marketing (`/`, `/solutions`, `/about`) | ISR (60s revalidate) | SEO-critical, content changes hourly | ESLint rule blocks SSR on marketing pages |
| Catalog (`/gifts`) | PPR + Client Filtering | Static shell, dynamic filters | PPR enabled in next.config |
| Product Detail (`/gifts/[slug]`) | ISR (60s) + on-demand revalidation | Price/stock changes rare | Webhook triggers revalidate |
| Blog (`/resources/blog/[slug]`) | ISR (300s) | Content-driven, SEO-critical | Default ISR |
| Auth (`/login`, `/register`) | CSR (static shell) | Zero SEO value, no SSR penalty | ESLint: `no-ssr-on-auth` |
| Dashboard (`/dashboard/**`) | CSR (shell + data) | Authenticated, personalized | Middleware redirects if unauthenticated |
| Program Wizard (`/dashboard/programs/new`) | CSR (full client) | Heavy interactivity, multi-step | URL-based step state |
| Recipient Choice (`/gift/[token]`) | ISR + CSR hydration | Token-gated, personalized | ISR shell + client hydration |
| Admin (`/admin/**`) | CSR (full client) | Internal tool | Separate build |

### ISR with On-Demand Revalidation
```typescript
// Webhook handler for product updates
export async function POST(request: Request) {
  const { productId } = await request.json()
  await revalidateTag(`product-${productId}`)
  await revalidateTag('catalog')
  return Response.json({ revalidated: true })
}

// In product detail page
export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await fetchProduct(params.slug, { next: { tags: [`product-${params.slug}`] } })
  // ...
}
```

---

## 2. Folder Structure (Resolved Duplicates)

```
apps/web/src/
├── app/                      # Next.js App Router pages
│   ├── (marketing)/          # Route group — public pages
│   ├── (auth)/               # Route group — auth pages (CSR only)
│   ├── (dashboard)/          # Route group — authenticated app
│   └── (admin)/              # Route group — admin panel
├── features/                 # Feature modules (NOTHING in root stores/)
│   ├── auth/
│   │   ├── components/
│   │   ├── stores/           # ← AUTHORITATIVE location for auth stores
│   │   ├── hooks/
│   │   ├── schemas/
│   │   └── api/              # tRPC caller wrappers
│   ├── catalog/
│   │   ├── components/
│   │   ├── stores/           # ← AUTHORITATIVE for catalog stores
│   │   ├── hooks/
│   │   └── api/
│   ├── programs/
│   │   ├── components/
│   │   ├── stores/           # ← AUTHORITATIVE for program stores
│   │   ├── hooks/
│   │   └── api/
│   ├── orders/
│   ├── brand-store/
│   ├── dashboard/
│   └── admin/
├── components/               # Shared UI components
│   ├── ui/                   # Base UI (Radix wrappers) — all 'use client'
│   └── shared/               # Cross-feature compound components
├── hooks/                    # Shared hooks
├── lib/                      # Utilities, API client, constants
├── providers/                # React context providers
├── stores/                   # Cross-feature stores ONLY
│   ├── ui.store.ts           # Theme, sidebar, toasts — cross-feature
│   ├── cart.store.ts         # Cart — cross-feature (but server-backed)
│   └── notification.store.ts # Notifications — cross-feature
├── styles/                   # Global styles, design tokens
└── types/                    # Shared TypeScript types
```

---

## 3. State Management (Clear Boundaries)

```typescript
// 1. Server State → TanStack Query
const { data: programs } = useQuery({
  queryKey: queryKeys.programs.list(companyId),
  queryFn: () => trpc.program.list({ companyId }),
  staleTime: 30_000,   // 30 seconds
  gcTime: 300_000,     // 5 minutes
  retry: (failureCount, error) => {
    // Don't retry auth errors
    if (error instanceof TRPCError && error.code === 'UNAUTHORIZED') return false
    // Don't retry not found
    if (error instanceof TRPCError && error.code === 'NOT_FOUND') return false
    // Retry network errors 2 times
    return failureCount < 2
  },
})

// 2. Client State → Zustand (in features/*/stores/)
interface ProgramWizardStore {
  currentStep: number
  formData: Partial<ProgramFormData>
  setStep: (step: number) => void
  updateFormData: (data: Partial<ProgramFormData>) => void
  reset: () => void
}

// 3. URL State → useSearchParams
// Program wizard stores step in URL: /dashboard/programs/new?step=3
// Catalog filters in URL: /gifts?category=hampers&occasion=diwali&page=1

// 4. Form State → React Hook Form + Zod
const form = useForm<ProgramFormData>({
  resolver: zodResolver(createProgramSchema),
  mode: 'onBlur',
  reValidateMode: 'onChange',
  defaultValues: { /* ... */ },
})
```

---

## 4. Performance Budgets (CI-Enforced)

```json
{
  "bundlesize": [
    { "path": ".next/static/chunks/pages/**/*.js", "maxSize": "120KB" },
    { "path": ".next/static/chunks/framework-*.js", "maxSize": "50KB" },
    { "path": ".next/static/css/**/*.css", "maxSize": "30KB" }
  ]
}
```

### Core Web Vitals Targets (Per Page Type)
| Page Type | LCP | FID/INP | CLS | TTFB |
|-----------|-----|---------|-----|------|
| Marketing | < 1.5s | < 100ms | < 0.1 | < 500ms |
| Catalog | < 2.5s | < 100ms | < 0.1 | < 800ms (ISR) |
| Product Detail | < 2.0s | < 100ms | < 0.1 | < 500ms (ISR) |
| Dashboard | < 2.5s | < 200ms | < 0.1 | < 300ms (CSR) |
| Wizard | < 3.0s | < 200ms | < 0.1 | < 300ms (CSR) |

---

## 5. Accessibility (CI-Enforced, Build-Blocking)

### Automated Checks
```typescript
// playwright.config.ts — a11y assertions on every critical page
import AxeBuilder from '@axe-core/playwright'

test('marketing pages have no a11y violations', async ({ page }) => {
  await page.goto('/')
  const results = await new AxeBuilder({ page }).analyze()
  expect(results.violations).toEqual([]) // FAILS BUILD on any violation
})

test('dashboard is keyboard navigable', async ({ page }) => {
  await page.goto('/dashboard')
  await page.keyboard.press('Tab')
  await expect(page.locator(':focus')).toBeVisible()
  // Tab through all interactive elements
  for (let i = 0; i < 50; i++) {
    await page.keyboard.press('Tab')
  }
})
```

### Manual Verification Checklist
- [ ] VoiceOver: navigate all critical flows
- [ ] NVDA: verify screen reader announcements
- [ ] 200% zoom: no content loss
- [ ] Reduced motion: animations disabled
- [ ] High contrast mode: Windows High Contrast
- [ ] Keyboard only: no mouse needed for critical flows

---

## 6. Bundle Analysis

```bash
# CI step: analyze bundle size
ANALYZE=true next build
npx bundlesize

# Fails CI if any threshold exceeded
# Outputs: ✅ Main chunk: 98KB (limit 120KB)
# Outputs: ❌ Vendor chunk: 180KB (limit 150KB)
```

---

## 7. Error Boundaries

```typescript
// app/error.tsx — Root error boundary
// app/(marketing)/error.tsx — Marketing error UI
// app/(auth)/error.tsx — Auth error UI
// app/(dashboard)/error.tsx — Dashboard error UI (with "Contact Support" button)

// Component-level error boundaries for critical features
<ErrorBoundary fallback={<ProductCardError />}>
  <ProductCard />
</ErrorBoundary>
```

---

## 8. Middleware Optimization

```typescript
// middleware.ts
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|fonts|images).*)',
  ],
}

export default auth((req) => {
  // Only runs on matched routes — not on static assets
  const isLoggedIn = !!req.auth
  const isOnDashboard = req.nextUrl.pathname.startsWith('/dashboard')
  
  if (isOnDashboard && !isLoggedIn) {
    return Response.redirect(new URL('/login', req.url))
  }
})
```

---

## 9. ESLint Enforcement for 'use client'

```javascript
// eslint.config.mjs
export default [
  {
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Program > ExpressionStatement > Directive[value="use client"]',
          message: 'Remove "use client" from pages/layouts. Extract interactive parts to client components.',
        },
      ],
    },
  },
]
```
