# Book 08 — Frontend Architecture

## UVACAS Gifting Solution: Complete Frontend Architecture & Implementation Guide

---

**Document Version:** 1.0.0
**Stack:** Next.js 15 (App Router), React 19, TypeScript (strict), Tailwind CSS v4, Radix UI, Zustand, TanStack Query v5, next-intl, React Hook Form + Zod
**Last Updated:** 2026-07-05

---

## Table of Contents

1. [Feature-Based Architecture](#1-feature-based-architecture)
2. [Coding Standards](#2-coding-standards)
3. [Naming Convention](#3-naming-convention)
4. [Component Architecture](#4-component-architecture)
5. [Reusable Components Strategy](#5-reusable-components-strategy)
6. [Performance Strategy](#6-performance-strategy)
7. [Image Strategy](#7-image-strategy)
8. [Rendering Strategy Table](#8-rendering-strategy-table)
9. [State Management](#9-state-management)
10. [Validation Strategy](#10-validation-strategy)
11. [Error Handling](#11-error-handling)
12. [Form Patterns](#12-form-patterns)
13. [Authentication Flow](#13-authentication-flow)
14. [Internationalization Strategy](#14-internationalization-strategy)
15. [Testing Strategy](#15-testing-strategy)
16. [Folder Structure Rules](#16-folder-structure-rules)

---

## 1. Feature-Based Architecture

The project follows a **feature-based monorepo-style layout** inside a single Next.js application. Every domain concern is isolated into its own feature directory. Shared code lives in `components/`, `hooks/`, `lib/`, and `providers/`. Pages are thin composition layers that import from features.

### 1.1 Complete Folder Structure

```
src/
├── app/                                    # Next.js App Router pages
│   ├── (marketing)/                        # Public route group
│   │   ├── page.tsx                        # Homepage SSG + ISR
│   │   ├── gifts/
│   │   │   ├── page.tsx                    # Catalog — SSR (dynamic)
│   │   │   └── [slug]/page.tsx                 # Product Detail — ISR
│   │   ├── solutions/
│   │   │   ├── employee-gifting/page.tsx
│   │   │   ├── client-gifting/page.tsx
│   │   │   ├── event-gifting/page.tsx
│   │   │   ├── branded-merchandise/page.tsx
│   │   │   └── festive-gifting/page.tsx
│   │   ├── platform/page.tsx
│   │   ├── pricing/page.tsx
│   │   ├── case-studies/
│   │   │   ├── page.tsx
│   │   │   └── [slug]/page.tsx
│   │   ├── resources/
│   │   │   ├── blog/
│   │   │   │   ├── page.tsx                # Blog listing — SSG + ISR
│   │   │   │   └── [slug]/page.tsx         # Blog post — SSG + ISR
│   │   │   ├── guides/
│   │   │   ├── calculator/page.tsx
│   │   │   └── quiz/page.tsx
│   │   ├── about/page.tsx
│   │   ├── contact/page.tsx
│   │   ├── faq/page.tsx
│   │   ├── legal/
│   │   │   ├── privacy/page.tsx
│   │   │   ├── terms/page.tsx
│   │   │   ├── shipping/page.tsx
│   │   │   ├── returns/page.tsx
│   │   │   └── cookies/page.tsx
│   │   └── locations/[city]/page.tsx
│   ├── (auth)/                             # Auth route group
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   ├── forgot-password/page.tsx
│   │   └── reset-password/[token]/page.tsx
│   ├── (app)/                              # Authenticated route group
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── programs/
│   │   │   ├── page.tsx
│   │   │   ├── new/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── step-1/page.tsx
│   │   │   │   ├── step-2/page.tsx
│   │   │   │   ├── step-3/page.tsx
│   │   │   │   ├── step-4/page.tsx
│   │   │   │   ├── step-5/page.tsx
│   │   │   │   └── step-6/page.tsx
│   │   │   ├── templates/page.tsx
│   │   │   └── [id]/
│   │   │       ├── page.tsx
│   │   │       ├── recipients/page.tsx
│   │   │       ├── gifts/page.tsx
│   │   │       ├── tracking/page.tsx
│   │   │       ├── budget/page.tsx
│   │   │       └── feedback/page.tsx
│   │   ├── catalog/page.tsx
│   │   ├── brand-store/
│   │   │   ├── page.tsx
│   │   │   ├── setup/page.tsx
│   │   │   ├── products/page.tsx
│   │   │   ├── branding/page.tsx
│   │   │   ├── preview/page.tsx
│   │   │   └── orders/page.tsx
│   │   ├── orders/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── reports/page.tsx
│   │   ├── recipients/
│   │   │   ├── page.tsx
│   │   │   └── groups/page.tsx
│   │   ├── settings/
│   │   │   ├── profile/page.tsx
│   │   │   ├── team/page.tsx
│   │   │   ├── budgets/page.tsx
│   │   │   ├── integrations/page.tsx
│   │   │   ├── billing/page.tsx
│   │   │   └── notifications/page.tsx
│   │   ├── inbox/page.tsx
│   │   └── help/
│   │       ├── page.tsx
│   │       └── tickets/page.tsx
│   ├── not-found.tsx
│   ├── error.tsx
│   ├── global-error.tsx
│   ├── loading.tsx
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── ui/
│   │   ├── Button/
│   │   │   ├── Button.tsx
│   │   │   ├── Button.test.tsx
│   │   │   └── index.ts
│   │   ├── Input/
│   │   ├── Textarea/
│   │   ├── Select/
│   │   ├── Checkbox/
│   │   ├── RadioGroup/
│   │   ├── Toggle/
│   │   ├── Badge/
│   │   ├── Card/
│   │   ├── Modal/
│   │   ├── Drawer/
│   │   ├── Tooltip/
│   │   ├── Toast/
│   │   ├── Accordion/
│   │   ├── Tabs/
│   │   ├── Pagination/
│   │   ├── Breadcrumb/
│   │   ├── Avatar/
│   │   ├── Skeleton/
│   │   ├── ProgressBar/
│   │   ├── Stepper/
│   │   ├── Table/
│   │   ├── SearchInput/
│   │   ├── FileUpload/
│   │   ├── Rating/
│   │   ├── Tag/
│   │   ├── Timeline/
│   │   └── Spinner/
│   ├── forms/
│   │   ├── FormField/
│   │   ├── FormSection/
│   │   ├── FormError/
│   │   ├── FormSuccess/
│   │   ├── FileDropzone/
│   │   ├── PhoneInput/
│   │   ├── ColorPicker/
│   │   ├── LogoUploader/
│   │   └── AddressAutocomplete/
│   ├── layout/
│   │   ├── Header/
│   │   │   ├── Header.tsx
│   │   │   ├── HeaderNav.tsx
│   │   │   ├── HeaderMobile.tsx
│   │   │   ├── MegaMenu.tsx
│   │   │   └── index.ts
│   │   ├── Footer/
│   │   ├── Sidebar/
│   │   ├── AppShell/
│   │   ├── MobileNav/
│   │   └── Breadcrumbs/
│   ├── catalog/
│   │   ├── ProductCard/
│   │   ├── ProductGrid/
│   │   ├── ProductFilters/
│   │   ├── ProductGallery/
│   │   ├── ProductQuickView/
│   │   ├── PriceTierTable/
│   │   ├── CustomizationPreview/
│   │   └── ProductCardSkeleton/
│   ├── programs/
│   │   ├── ProgramCard/
│   │   ├── ProgramList/
│   │   ├── ProgramWizard/
│   │   ├── RecipientUpload/
│   │   ├── RecipientTable/
│   │   ├── GiftSelector/
│   │   ├── BudgetBreakdown/
│   │   ├── ProgramTimeline/
│   │   ├── ProgramStatus/
│   │   └── TemplateCard/
│   ├── orders/
│   │   ├── OrderCard/
│   │   ├── OrderTable/
│   │   ├── OrderTimeline/
│   │   ├── OrderStatusBadge/
│   │   └── InvoiceDownload/
│   ├── dashboard/
│   │   ├── StatsCard/
│   │   ├── ActiveProgramsWidget/
│   │   ├── RecentOrdersWidget/
│   │   ├── BudgetChart/
│   │   ├── SatisfactionChart/
│   │   ├── QuickActions/
│   │   └── UpcomingEvents/
│   ├── brand-store/
│   │   ├── StoreCard/
│   │   ├── StoreSetupWizard/
│   │   ├── ProductSelector/
│   │   ├── ThemeCustomizer/
│   │   └── StorePreview/
│   ├── auth/
│   │   ├── LoginForm/
│   │   ├── RegisterForm/
│   │   ├── ForgotPasswordForm/
│   │   ├── ResetPasswordForm/
│   │   ├── OAuthButtons/
│   │   └── SessionGuard/
│   └── shared/
│       ├── EmptyState/
│       ├── ErrorState/
│       ├── SectionHeader/
│       ├── ConfirmDialog/
│       ├── DataTable/
│       ├── SearchAndFilter/
│       ├── PageHeader/
│       ├── StatCard/
│       ├── MetricCard/
│       ├── CSVUpload/
│       ├── Charts/
│       │   ├── BarChart/
│       │   ├── LineChart/
│       │   ├── PieChart/
│       │   └── DonutChart/
│       ├── Map/
│       └── RichTextEditor/
│
├── features/
│   ├── auth/
│   │   ├── api/
│   │   ├── hooks/
│   │   ├── schemas/
│   │   ├── stores/
│   │   ├── types/
│   │   └── utils/
│   ├── catalog/
│   │   ├── api/
│   │   ├── hooks/
│   │   ├── schemas/
│   │   ├── stores/
│   │   ├── types/
│   │   └── utils/
│   ├── programs/
│   │   ├── api/
│   │   ├── hooks/
│   │   ├── schemas/
│   │   ├── stores/
│   │   ├── types/
│   │   └── utils/
│   ├── orders/
│   │   ├── api/
│   │   ├── hooks/
│   │   ├── schemas/
│   │   ├── stores/
│   │   ├── types/
│   │   └── utils/
│   ├── dashboard/
│   │   ├── api/
│   │   ├── hooks/
│   │   ├── types/
│   │   └── utils/
│   ├── brand-store/
│   │   ├── api/
│   │   ├── hooks/
│   │   ├── schemas/
│   │   ├── stores/
│   │   ├── types/
│   │   └── utils/
│   └── admin/
│       ├── api/
│       ├── hooks/
│       ├── schemas/
│       ├── stores/
│       ├── types/
│       └── utils/
│
├── hooks/
│   ├── useDebounce.ts
│   ├── useMediaQuery.ts
│   ├── useIntersectionObserver.ts
│   ├── useLocalStorage.ts
│   ├── useClickOutside.ts
│   ├── useClipboard.ts
│   ├── useCountdown.ts
│   ├── usePagination.ts
│   ├── useInfiniteScroll.ts
│   ├── usePrevious.ts
│   ├── useBreakpoint.ts
│   ├── useIsClient.ts
│   ├── useOnlineStatus.ts
│   └── useDocumentTitle.ts
│
├── lib/
│   ├── utils.ts
│   ├── constants.ts
│   ├── api-client.ts
│   ├── query-client.ts
│   ├── auth.ts
│   ├── email.ts
│   ├── file.ts
│   ├── date.ts
│   ├── number.ts
│   ├── seo.ts
│   ├── validation.ts
│   └── analytics.ts
│
├── providers/
│   ├── QueryProvider.tsx
│   ├── SessionProvider.tsx
│   ├── ThemeProvider.tsx
│   ├── ToastProvider.tsx
│   ├── ConfirmProvider.tsx
│   └── IntlProvider.tsx
│
├── services/
│   ├── auth.service.ts
│   ├── catalog.service.ts
│   ├── programs.service.ts
│   ├── orders.service.ts
│   ├── dashboard.service.ts
│   ├── brand-store.service.ts
│   ├── recipients.service.ts
│   ├── reports.service.ts
│   ├── settings.service.ts
│   ├── media.service.ts
│   └── admin.service.ts
│
├── stores/
│   ├── auth.store.ts
│   ├── cart.store.ts
│   ├── catalog.store.ts
│   ├── ui.store.ts
│   ├── program.store.ts
│   └── notification.store.ts
│
├── types/
│   ├── common.ts
│   ├── api.ts
│   ├── next.ts
│   ├── auth.ts
│   ├── catalog.ts
│   ├── programs.ts
│   ├── orders.ts
│   ├── dashboard.ts
│   ├── brand-store.ts
│   ├── forms.ts
│   └── i18n.ts
│
├── constants/
│   ├── routes.ts
│   ├── enums.ts
│   ├── api.ts
│   ├── seo.ts
│   ├── breakpoints.ts
│   └── limits.ts
│
├── styles/
│   ├── globals.css
│   └── fonts.ts
│
└── i18n/
    ├── request.ts
    ├── routing.ts
    ├── messages/
    │   ├── en/
    │   │   ├── common.json
    │   │   ├── auth.json
    │   │   ├── catalog.json
    │   │   ├── programs.json
    │   │   ├── orders.json
    │   │   ├── dashboard.json
    │   │   ├── brand-store.json
    │   │   ├── settings.json
    │   │   ├── marketing.json
    │   │   ├── errors.json
    │   │   └── validation.json
    │   └── hi/
    │       ├── common.json
    │       └── ...
    ├── en.json
    └── hi.json
```

### 1.2 Directory Rationale

| Directory | Purpose | Key Rules |
|-----------|---------|-----------|
| `app/` | Next.js App Router — page components, layouts, loading/error states. Pages are thin: they compose feature components and call hooks. No business logic here — only routing and layout orchestration. | Pages must not contain direct API calls or complex state logic. Delegate to hooks and components. |
| `components/ui/` | Primitive, reusable, generic UI components — the component library. Props are fully typed. All components accept `className` via `cn()` utility for style overrides. These are the building blocks of the design system, documented in Book 06. | No business logic or domain-specific concerns. Purely presentational. Each component has its own directory with `Component.tsx`, `Component.test.tsx`, and `index.ts`. |
| `components/forms/` | Form-specific composed components that combine multiple UI primitives into coherent form fields. `FormField` wraps label, input, error, and hint into a single accessible unit. These integrate with React Hook Form's `Controller` pattern. | Must accept `control` prop from RHF or expose a `name` prop for field registration. |
| `components/layout/` | Page shell components — Header with mega menu, Footer with all links, Sidebar for the app dashboard, AppShell that composes them together. | Layout components use `'use client'` only when they need interactivity. Static layouts (Footer) remain Server Components. |
| `components/<feature>/` | Feature-specific composed components. These combine UI primitives and shared components to create domain-specific UI. For example, `ProductCard` combines `Card`, `Badge`, `Rating`, `Button`, and `Tag` into a catalog-ready component. | Import from `components/ui/` and `components/shared/`. May use feature hooks and stores. Co-located test and story files. |
| `components/shared/` | Domain-agnostic composed components that don't belong in `ui/` (too complex) or in a feature directory (too generic). `EmptyState`, `DataTable`, `ConfirmDialog`, `SearchAndFilter` are used across multiple features. | No direct imports from feature directories. Only import from `ui/`, `hooks/`, `lib/`. |
| `features/<name>/` | Feature modules — the business logic layer. Each feature contains its own API service calls (via `api/` subdirectory), custom hooks (`hooks/`), Zod schemas (`schemas/`), Zustand stores (`stores/`), types (`types/`), and utility functions (`utils/`). | Feature B cannot import from Feature A's `api/` or `stores/` directly. Shared concerns go to `lib/`, `hooks/`, or `services/`. Features communicate through the service layer. |
| `hooks/` | Shared custom React hooks used across multiple features. Each hook is a single file with camelCase naming. | Hooks must be pure — no side effects beyond what React manages. Each hook has an accompanying `.test.ts` file. |
| `lib/` | Pure utility functions, configuration objects, and helper modules. No React imports allowed — these are tree-shakeable JavaScript/TypeScript modules. | Must be side-effect free. No JSX. No hooks. Test coverage required for all functions. |
| `providers/` | React context providers that wrap the application tree. Each provider handles one concern: query client, session, theme, toasts. | Providers are imported in the root layout and composed via `composeProviders` utility. |
| `services/` | API service functions — one file per domain entity. Each function takes typed parameters, makes an HTTP request, and returns typed data. Services use the shared `api-client` for consistent error handling. | Functions must be tree-shakeable named exports. No classes. Each function handles one API endpoint. |
| `stores/` | Zustand stores for client-side state management. Stores are split by domain concern. UI state (theme, sidebar) goes in `ui.store.ts`. Catalog filters go in `catalog.store.ts`. | Stores must not contain server state (that belongs in TanStack Query). Stores are plain Zustand with `devtools` middleware in development. |
| `types/` | TypeScript type definitions shared across the application. Mirror the Prisma schema shapes but omit database-specific fields. | Types are `interface` for object shapes, `type` for unions and intersections. Generated types from Prisma Zod output augment these manually curated types. |
| `constants/` | Application-wide constant values — route paths, API endpoints, enum objects, business limits, breakpoint values. | All constants are `as const` for type safety. UPPER_SNAKE_CASE for magic constants, camelCase for config objects. |
| `i18n/` | Translation files and next-intl configuration. One JSON file per locale (flat structure for simplicity). Namespaced by domain. | Keys use dot notation: `catalog.filters.price_range`. Translation files are validated against a TypeScript type to ensure no missing keys. |

---

## 2. Coding Standards

### 2.1 TypeScript Strict Mode Configuration

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "exactOptionalPropertyTypes": false,
    "forceConsistentCasingInFileNames": true,
    "isolatedModules": true,
    "moduleResolution": "bundler",
    "module": "ESNext",
    "target": "ES2022",
    "lib": ["DOM", "DOM.Iterable", "ES2022"],
    "jsx": "preserve",
    "incremental": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules"]
}
```

### 2.2 Strict Rules

| Rule | Standard | Enforcement |
|------|----------|-------------|
| `no-explicit-any` | `error` — `any` is forbidden. Use `unknown` and narrow with type guards. | ESLint `@typescript-eslint/no-explicit-any: error` |
| `strict-boolean-expressions` | `error` — no truthy/falsy coercion on non-booleans | ESLint |
| `no-unused-vars` | `error` — unused imports/vars fail CI. Prefix with `_` when intentional. | ESLint `@typescript-eslint/no-unused-vars` |
| `no-non-null-assertion` | `error` — `!` operator is banned. Use type guards or optional chaining. | ESLint `@typescript-eslint/no-non-null-assertion` |
| `consistent-type-imports` | `error` — always prefer `import type` for type-only imports | ESLint |
| `no-import-type-side-effects` | `error` — enforce `import type` syntax | ESLint |

### 2.3 No `any` — The `unknown` Pattern

```typescript
// Banned
function parseResponse(data: any): Product {
  return data // type safety lost
}

// Correct — narrow from unknown
function parseResponse(data: unknown): Product {
  const result = productSchema.safeParse(data)
  if (!result.success) {
    throw new Error(`Invalid product data: ${result.error.message}`)
  }
  return result.data
}
```

### 2.4 Named Exports Only

Every module exports named exports. Default exports are banned because they cause inconsistent import naming and break IDE refactoring.

```typescript
// Correct
export { Button }
export { useDebounce }
export { cn, formatCurrency }

// Banned
export default Button
export default function useDebounce() {}
```

### 2.5 File Naming Conventions

| Artifact | Convention | Example | Notes |
|----------|-----------|---------|-------|
| Component | `PascalCase.tsx` | `ProductCard.tsx` | One component per file |
| Hook | `camelCase.ts` | `useDebounce.ts` | Prefix with `use` |
| Utility function | `camelCase.ts` | `formatCurrency.ts` | Named export |
| Type definition | `PascalCase.ts` | `Product.ts` | Types exported from barrel |
| Store | `kebab-case.store.ts` | `auth.store.ts` | Zustand store |
| Service | `kebab-case.service.ts` | `catalog.service.ts` | API service functions |
| Schema | `kebab-case.schema.ts` | `program.schema.ts` | Zod schema |
| Constants | `kebab-case.ts` | `api-routes.ts` | Named constants |
| Test | `ComponentName.test.tsx` | `Button.test.tsx` | Co-located |
| Story | `ComponentName.stories.tsx` | `Button.stories.tsx` | Co-located |

### 2.6 Import Order

Enforced via ESLint `import/order`:

1. **Built-in modules** — `react`, `next/*`
2. **External packages** — `@radix-ui/*`, `zustand`, `@tanstack/*`, `lucide-react`
3. **Internal aliases** — `@/components/*`, `@/features/*`, `@/hooks/*`, `@/lib/*`, `@/types/*`, `@/stores/*`, `@/providers/*`
4. **Relative imports** — `./Component`, `../hooks`
5. **Types** — `import type` always sorted with their category

```typescript
import { useState, useCallback } from 'react'
import { useParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { cn } from '@/lib/utils'
import type { Product } from '@/types/catalog'
import type { ComponentPropsWithoutRef } from 'react'
```

Blank line between each group. Types from the same package are kept with their group.

### 2.7 Barrel Files Policy

| Level | Barrel File | Policy |
|-------|-------------|--------|
| Component directory | `index.ts` re-exports the component | **Required** — consumers import from directory path: `import { Button } from '@/components/ui/Button'` |
| `components/ui/` | No barrel | **Forbidden** — prevents tree-shaking. Each component imported explicitly. |
| `components/` | No barrel | **Forbidden** — same reason. |
| `features/<name>/` | `index.ts` re-exports public API | **Required** — exposes hooks, types, schemas that other features may import. Internal functions (`api/`, `utils/`) are NOT re-exported. |
| `hooks/` | `index.ts` re-exports all hooks | **Allowed** — hooks are small and bundled together. |
| `types/` | `index.ts` re-exports all types | **Allowed** — types are erased at compile time. |
| `constants/` | `index.ts` re-exports all constants | **Allowed** — constants are tiny. |

### 2.8 Path Aliases

```json
{
  "paths": {
    "@/*": ["./src/*"]
  }
}
```

All internal imports use `@/` prefix. No deep relative paths like `../../../features/auth/hooks/useAuth`.

---

## 3. Naming Convention

### 3.1 Complete Convention Reference

| Category | Convention | Pattern | Example |
|----------|-----------|---------|---------|
| **React Components** | PascalCase | `PascalCase.tsx` | `ProductCard.tsx`, `Button.tsx`, `StatsCard.tsx` |
| **Component Props Interface** | PascalCase + Props suffix | `ComponentNameProps` | `ButtonProps`, `ProductCardProps` |
| **Custom Hooks** | camelCase with `use` prefix | `useXxx.ts` | `useDebounce`, `useMediaQuery`, `useAuth` |
| **Hook Return Types** | PascalCase + Return suffix | `UseXxxReturn` | `UseAuthReturn`, `UseDebounceReturn` |
| **Utility Functions** | camelCase | `formatCurrency.ts` | `cn()`, `formatCurrency()`, `slugify()` |
| **API Service Functions** | camelCase, verb-noun | `getProducts()`, `createProgram()` | `getProducts()`, `createProgram()`, `uploadFile()` |
| **Zustand Stores** | camelCase, `store` suffix | `camelCase.store.ts` | `auth.store.ts`, `cart.store.ts` |
| **Store Selectors** | camelCase | `useAuthStore()` | `useAuthStore()`, `useCartStore()` |
| **Zod Schemas** | PascalCase + Schema suffix | `XxxSchema` | `ProductSchema`, `LoginSchema` |
| **TypeScript Types (interfaces)** | PascalCase | `interface` | `Product`, `User`, `OrderItem` |
| **TypeScript Types (type aliases)** | PascalCase | `type` | `ApiResponse<T>`, `Nullable<T>` |
| **TypeScript Enums** | PascalCase | `enum` | `UserRole`, `OrderStatus`, `ProgramType` |
| **Constants (magic values)** | UPPER_SNAKE_CASE | `UPPER_SNAKE_CASE` | `MAX_FILE_SIZE`, `DEFAULT_PAGE_SIZE`, `SUPPORTED_IMAGE_FORMATS` |
| **Constants (config objects)** | camelCase | `camelCase` | `apiRoutes`, `seoDefaults`, `breakpoints` |
| **CSS Custom Properties** | kebab-case | `--color-brand-500` | Defined in `globals.css` |
| **Directories** | kebab-case | `kebab-case` | `components/ui/`, `features/auth/`, `brand-store/` |
| **Files (components)** | PascalCase | `PascalCase.tsx` | `ProductCard.tsx` |
| **Files (non-components)** | camelCase | `camelCase.ts` | `api-client.ts`, `useDebounce.ts` |
| **Test Files** | Co-located | `Component.test.tsx` | `Button.test.tsx` |
| **Story Files** | Co-located | `Component.stories.tsx` | `Button.stories.tsx` |
| **Translation Keys** | dot-notation | `domain.key.subkey` | `catalog.filters.price_range` |

### 3.2 Type Prefix/Postfix Convention

| Pattern | When to Use | Example |
|---------|-------------|---------|
| Props suffix | Interface for component props | `interface ButtonProps` |
| Return suffix | Complex return type for hooks | `interface UseAuthReturn` |
| Response suffix | API response types | `interface ProductResponse` |
| Request suffix | API request payload types | `interface CreateProgramRequest` |
| Schema suffix | Zod schema variable | `const ProductSchema = z.object({})` |
| T prefix | Generic type parameter | `type ApiResponse<T>` |
| Store suffix | Zustand store interface | `interface AuthStore` |
| Error suffix | Error types | `interface ValidationError` |

### 3.3 Enum Naming

```typescript
export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  CLIENT_ADMIN = 'CLIENT_ADMIN',
  CLIENT_MANAGER = 'CLIENT_MANAGER',
  CLIENT_MEMBER = 'CLIENT_MEMBER',
}

export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  PROCESSING = 'PROCESSING',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
}
```

Enum values are UPPER_SNAKE_CASE strings. Constants objects are used when values need iteration:

```typescript
export const PROGRAM_STATUSES = [
  'DRAFT',
  'ACTIVE',
  'PAUSED',
  'COMPLETED',
  'CANCELLED',
] as const

export type ProgramStatus = typeof PROGRAM_STATUSES[number]
```

### 3.4 Boolean Prop Naming

```typescript
interface ButtonProps {
  isLoading?: boolean       // is/has prefix for loading states
  isDisabled?: boolean      // is prefix for states
  isFullWidth?: boolean
  hasIcon?: boolean         // has prefix for existence
  showTooltip?: boolean     // show prefix for visibility
  shouldRender?: boolean    // should prefix for conditions
  canDelete?: boolean       // can prefix for permissions
}
```

---

## 4. Component Architecture

### 4.1 Server Components vs Client Components

Next.js 15 App Router defaults to Server Components. This is the default and preferred rendering model. Every component is a Server Component unless it explicitly needs browser APIs, interactivity, or React hooks.

**Server Components are used for:**
- Data fetching from databases or CMS
- Rendering static content (marketing pages, blog posts, legal pages)
- SEO-critical content
- Layout components that don't need interactivity (Footer, static headers)
- Components that use `async` directly for data fetching
- Rendering large lists where the data can be fetched on the server

**`'use client'` is required when:**
- Using `useState`, `useReducer`, `useEffect`, or `useRef`
- Using `useRouter` or other Next.js navigation hooks
- Using browser-only APIs (`localStorage`, `IntersectionObserver`, `ResizeObserver`)
- Using React context providers (Zustand stores, ThemeProvider, etc.)
- Handling user events (`onClick`, `onSubmit`, `onChange`)
- Using custom hooks that themselves use client-only APIs
- Using TanStack Query's `useQuery`/`useMutation`
- Using `useSession` from Auth.js
- Using `useTranslations` from next-intl in interactive contexts

### 4.2 Decision Flow for `'use client'`

```
Is this component interactive (event handlers, useState, useEffect)?
  ├── YES → Is the interactivity isolated to a small leaf component?
  │   ├── YES → Add 'use client' to that leaf component only
  │   └── NO  → Consider extracting the interactive part to a client sub-component
  └── NO  → Does it use browser-only APIs, context, or client hooks?
      ├── YES → Add 'use client'
      └── NO  → Keep as Server Component (default)
```

### 4.3 Composition Pattern — The "Thin Client Boundary"

The recommended pattern is to keep Server Components as the outer shell and push interactivity to leaf-level Client Components:

```typescript
// ProductPage.tsx — Server Component (no 'use client')
import { ProductDetails } from './ProductDetails'
import { AddToCartButton } from './AddToCartButton'
import { ProductReviews } from './ProductReviews'

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const product = await getProduct(slug)

  return (
    <div>
      <ProductDetails product={product} />
      <AddToCartButton productId={product.id} />
      <ProductReviews productId={product.id} />
    </div>
  )
}
```

### 4.4 Data Fetching Patterns

**Server Component data fetching (default):**

```typescript
// app/(marketing)/gifts/[slug]/page.tsx
import { getProduct } from '@/services/catalog.service'
import type { Metadata } from 'next'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const product = await getProduct(slug)
  return {
    title: product.name,
    description: product.shortDescription,
  }
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const product = await getProduct(slug)
  return <ProductDetail product={product} />
}
```

**Client Component data fetching (TanStack Query):**

```typescript
'use client'

import { useQuery } from '@tanstack/react-query'
import { getProductReviews } from '@/services/catalog.service'

export function ProductReviews({ productId }: { productId: string }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['product-reviews', productId],
    queryFn: () => getProductReviews(productId),
  })

  if (isLoading) return <ReviewsSkeleton />
  if (error) return <ErrorState message="Failed to load reviews" />
  if (!data?.length) return <EmptyState message="No reviews yet" />

  return (
    <div>
      {data.map(review => (
        <ReviewCard key={review.id} review={review} />
      ))}
    </div>
  )
}
```

### 4.5 Re-fetching Strategy

| Data Type | Fetch Location | Re-fetch Strategy | Cache Key |
|-----------|---------------|-------------------|-----------|
| Product list (catalog) | Server Component | SSR per request | — |
| Product detail | Server Component | ISR every 5 min | — |
| User session | Client (Auth.js) | On mount + periodic | `['session']` |
| Dashboard metrics | Client (TanStack Query) | On mount, refetch 30s | `['dashboard', companyId]` |
| Program list | Client (TanStack Query) | On mount, refetch on mutation | `['programs', companyId]` |
| Order list | Client (TanStack Query) | On mount, pagination | `['orders', companyId, page]` |
| Product reviews | Client (TanStack Query) | On mount, refetch manually | `['reviews', productId]` |
| Blog posts | Server Component | ISR every 1 hour | — |
| Static pages | Server Component | SSG, manual revalidation | — |

---

## 5. Reusable Components Strategy

### 5.1 Implementation of the Component Library (Book 06)

The component library specified in Book 06 is implemented as `components/ui/` in the source tree. Each component wraps the corresponding Radix UI primitive (when available) and applies UVACAS design tokens via Tailwind CSS v4.

**Architecture for each UI component:**

```
components/ui/Button/
├── Button.tsx           # Component implementation
├── Button.test.tsx      # Unit tests
├── Button.stories.tsx   # Storybook stories (optional, dev only)
└── index.ts             # Barrel re-export
```

### 5.2 Radix UI Wrapping Pattern

Every Radix UI primitive is wrapped in a UVACAS component that enforces design system constraints:

```typescript
// components/ui/Modal/Modal.tsx
'use client'

import { forwardRef } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { cn } from '@/lib/utils'
import { X } from 'lucide-react'

interface ModalProps extends ComponentPropsWithoutRef<typeof Dialog.Root> {
  title?: string
  description?: string
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  showCloseButton?: boolean
}

const Modal = forwardRef<ElementRef<typeof Dialog.Content>, ModalProps>(
  function Modal({ className, title, description, size = 'md', showCloseButton = true, children, ...props }, ref) {
    return (
      <Dialog.Root {...props}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
          <Dialog.Content ref={ref} className={cn(
            'fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full rounded-xl bg-surface p-6 shadow-xl',
            sizeStyles[size], className,
          )}>
            {title && <Dialog.Title>{title}</Dialog.Title>}
            {description && <Dialog.Description>{description}</Dialog.Description>}
            {children}
            {showCloseButton && (
              <Dialog.Close className="absolute right-4 top-4"><X size={18} /></Dialog.Close>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    )
  }
)

export { Modal }
```

### 5.3 Compound Component Pattern

Used for complex UI where the parent manages state and children configure rendering. The Stepper component is the primary example — `Stepper` manages current step state, `Step` conditionally renders based on the active step, and `StepIndicator` renders visual navigation. All sub-components consume context via `useStepperContext()` with a guard that throws if used outside the parent.

### 5.4 Polymorphic Components

Components that can render as different HTML elements use Radix UI's `Slot` primitive. The Button component accepts `asChild` to render as `<a>`, `<Link>`, or any other element while inheriting Button styles and behavior. This is critical for accessibility — a styled link that looks like a button should still be announced as a link by screen readers.

### 5.5 Component Contract Summary

Every component in `components/ui/` must:

1. Accept `className` for style overrides via `cn()`
2. Forward refs via `React.forwardRef`
3. Spread remaining props onto the root HTML element
4. Support `data-testid` attribute
5. Default to Server Component safety (no `'use client'` unless necessary)
6. Export as named export with barrel `index.ts`
7. Use TypeScript strict — fully typed props with descriptive names

---

## 6. Performance Strategy

### 6.1 Image Optimization

**next/image configuration:**

```typescript
// next.config.ts
const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [375, 640, 768, 1024, 1280, 1536, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '/uvacas/**',
      },
    ],
  },
}
```

**Rules:** Priority images (LCP candidates) get `priority={true}` and `loading="eager"`. All other images use `loading="lazy"` (default). Every product image has a `blurDataURL` for blur-up placeholder. Aspect ratio is fixed via CSS (`aspect-[4/3]`) to prevent layout shift. Cloudinary `f_auto` and `q_auto` for format and quality negotiation. `sizes` attribute is always specified for responsive images.

### 6.2 Code Splitting

**Dynamic imports with `next/dynamic`:** Heavy components like the ProductGallery (touch/swipe), RichTextEditor, and Charts are loaded lazily. Route-level code splitting is automatic — the `(marketing)`, `(auth)`, and `(app)` route groups ensure that auth pages don't include marketing component code and vice versa. Component-level lazy loading via `React.lazy` + `Suspense` is used for seldom-visited features like LogoPreview.

### 6.3 Bundle Optimization

All imports use named exports for optimal tree-shaking. `components/ui/` uses per-component imports (never barrel imports from `ui/`). Lodash is banned — use native `Array.map()`, `Array.filter()`, `Object.keys()` instead. Moment.js is banned — use `date-fns` for tree-shakeable date utilities. `lucide-react` imports are per-icon. Bundle analysis via `@next/bundle-analyzer` runs before every production release with targets: main JS bundle < 120KB (gzipped), route-specific chunks < 50KB each, third-party chunk size < 80KB.

### 6.4 Caching Strategy

| Cache Layer | Mechanism | TTL | Invalidation |
|-------------|-----------|-----|-------------|
| React Cache | `cache()` function | Per-request | Automatic with request |
| Fetch Cache | `fetch` with `next: { revalidate }` | Configurable | ISR revalidation |
| Full Route Cache | Next.js static rendering | Until re-deploy | `revalidatePath()` |
| Router Cache | Next.js client-side cache | 30s (default) | `router.refresh()` |
| TanStack Query Cache | In-memory client cache | `staleTime: 30_000` | `queryClient.invalidateQueries()` |
| CDN Cache | Cloudflare/Vercel Edge | Varies | Purge on deploy |

React `cache()` is used for deduplicating database calls within a single request. ISR with on-demand revalidation (`revalidatePath`) is triggered after admin edits. `generateStaticParams` pre-renders the top 50 products at build time.

### 6.5 Rendering Strategy

| Strategy | Definition | Use Case |
|----------|-----------|----------|
| SSG | HTML generated at build time | Legal pages, about, FAQ, blog posts |
| ISR | SSG + background revalidation | Homepage, product detail, blog |
| SSR | HTML generated per request | Catalog (dynamic filters, personalization) |
| RSC | Server-rendered React components | All async components |
| CSR | Rendered in browser | Dashboard, settings, program wizard |

### 6.6 Core Web Vitals Targets

| Metric | Target | Strategy |
|--------|--------|----------|
| LCP | < 1.5s | Priority images, preload hero, SSG/ISR |
| FID | < 50ms | Code splitting, lazy load non-critical JS |
| CLS | < 0.05 | Fixed aspect ratios, explicit image dimensions |
| INP | < 200ms | Debounced handlers, optimized event delegation |
| TTFB | < 300ms | Edge runtime, CDN caching, ISR |

---

## 7. Image Strategy

### 7.1 Image Workflow

```
Upload → Cloudinary Upload API → Auto-tagging → Transform → Deliver via CDN
```

1. **Upload:** User uploads via FileUpload component → signed upload to Cloudinary
2. **Auto-tagging:** Cloudinary applies auto-tags (product type, color, category)
3. **Transformation:** URL parameters control format, quality, size, crop on-the-fly
4. **Delivery:** Cloudinary CDN serves with optimal format (WebP/AVIF) based on browser

### 7.2 Cloudinary URL Transformations

A `transformImageUrl()` utility function constructs Cloudinary transformation strings. It supports `q_auto`, `f_auto`, `w_` and `h_` for responsive sizing, `c_fill` and `g_auto` for intelligent cropping, and `ar_` for aspect ratio enforcement. Base URL is transformed in-place: `image.url.replace('/upload/', '/upload/f_auto,q_auto,w_400/')`.

### 7.3 Responsive Images

Products use `srcSet` with sizes at 320, 640, 960, 1280, and 1920 pixels. The `sizes` attribute uses responsive breakpoints: `(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw`. This ensures mobile devices download only the resolution they need.

### 7.4 Product Image Specifications

| Image Type | Aspect Ratio | Min Width | Max Width |
|-----------|-------------|-----------|-----------|
| Primary product image | 4:3 | 800px | 2400px |
| Gallery images | 4:3 | 800px | 2400px |
| Thumbnail | 1:1 | 200px | 600px |
| Collection cover | 16:9 | 1200px | 3200px |
| Brand store logo | 1:1 | 400px | 1200px |
| Hero banner | 21:9 | 1920px | 3840px |
| Avatar | 1:1 | 100px | 400px |
| Blog featured | 16:9 | 1200px | 2400px |

---

## 8. Rendering Strategy Table

| Page / Route | Rendering | Revalidation | Reasoning |
|-------------|-----------|-------------|-----------|
| **Homepage** `/` | SSG + ISR | 1 hour, on-demand | Content changes infrequently. SEO-critical. |
| **Catalog** `/gifts` | SSR | Per-request | Products vary by user role, personalization. Filters require server processing. |
| **Product Detail** `/gifts/[slug]` | ISR | 5 min, on-demand | Price/stock changes. Top 50 pre-built. |
| **Solutions** `/solutions/*` | SSG + ISR | 1 hour | Marketing content, SEO-critical. |
| **Pricing** `/pricing` | SSG | Build-time | Updated rarely. |
| **Blog Listing** `/resources/blog` | SSG + ISR | 1 hour | Content marketing, SEO-critical. |
| **Blog Post** `/resources/blog/[slug]` | SSG + ISR | 1 hour, on-demand | On-demand via webhook on publish. |
| **Static Pages** `/about`, `/faq`, `/legal/*` | SSG | Build-time | Truly static content. |
| **Login/Register** `/login`, `/register` | SSR | Per-request | CSRF token + session redirect. |
| **Dashboard** `/dashboard` | CSR | TanStack Query 30s | Fully user-specific. |
| **Program List** `/programs` | CSR | TanStack Query 30s | Company-specific list. |
| **Program Wizard** `/programs/new` | CSR | Mutations | Multi-step, Zustand state. |
| **Program Detail** `/programs/[id]` | CSR | TanStack Query 30s | Dynamic, user-specific. |
| **Brand Store Setup** `/brand-store/setup` | CSR | TanStack Query | Wizard with heavy interactivity. |
| **Orders** `/orders` | CSR | TanStack Query 30s | Paginated company orders. |
| **Reports** `/reports` | CSR | TanStack Query | Charts and analytics. |
| **Settings** `/settings/*` | CSR | TanStack Query | Form-heavy pages. |
| **Admin** `/admin/*` | CSR | TanStack Query | Data tables, inline editing. |
| **404 / Error** | SSG / SSR | Build-time / per-request | Static error page / dynamic error context. |

### 8.1 Rendering Decision Matrix

```
Is the page content the same for all users?
  ├── YES → Is it updated frequently?
  │   ├── YES → SSG + ISR (e.g., Product Detail, Blog)
  │   └── NO  → SSG (e.g., About, Legal, Pricing)
  └── NO  → Does the user need to be authenticated?
      ├── YES → CSR (e.g., Dashboard, Programs, Settings)
      └── NO  → Is SEO important?
          ├── YES → SSR (e.g., Catalog, Search Results)
          └── NO  → CSR (e.g., Login, Register)
```

---

## 9. State Management

### 9.1 State Architecture Overview

The application uses four distinct state layers: **Server State** (TanStack Query) for all API data with automatic caching, deduplication, and background refetching. **Client State** (Zustand) for UI concerns like cart, theme, sidebar, and wizard state. **URL State** (search params) for filters, pagination, and sort order — ensuring shareable URLs and back/forward navigation support. **Form State** (React Hook Form + Zod) for all form inputs with validation.

### 9.2 Server State — TanStack Query v5

Query client configuration uses `staleTime: 30000` (30s), `gcTime: 300000` (5min), `retry: 1`, and `refetchOnWindowFocus: false`. Each feature module defines its own query hooks with proper query key scoping. Mutations use `onSuccess` to invalidate related queries and show toast notifications. A provider wrapper ensures a new client is created per request on the server (to prevent data leakage between users) while using a singleton on the client.

### 9.3 Client State — Zustand

Stores are split by concern: `ui.store.ts` (theme, sidebar, modals, toasts), `cart.store.ts` (cart items with add/remove/update/clear operations), `catalog.store.ts` (current view, sort, active filters), `program.store.ts` (multi-step wizard state), `notification.store.ts` (in-app notifications). Only `theme` and `cart` are persisted to localStorage. All stores use Zustand's `devtools` middleware in development for Redux DevTools integration.

### 9.4 URL State — Search Params

A `useCatalogFilters` hook reads from `useSearchParams()` and writes via `router.push()` with the new query string. Changing a filter resets pagination to page 1. This pattern is used for all catalog browsing, search, and paginated lists. The URL is the single source of truth for these parameters, enabling deep linking and browser history.

### 9.5 Form State — React Hook Form + Zod

Forms use `useForm` with `zodResolver` for schema-based validation. The resolver is configured with `mode: 'onBlur'` (validate on field exit) and `reValidateMode: 'onChange'` (clear errors as user types after first blur). Multi-step wizards use React Hook Form's `FormProvider` to share state across step components. Each step triggers validation only for its own fields via `methods.trigger(fields)` before allowing navigation.

---

## 10. Validation Strategy

### 10.1 Three-Layer Validation

```
Layer 1: Browser/Form (React Hook Form + Zod)
    ↓ User-friendly, instant feedback
Layer 2: API Route (Zod on server)
    ↓ Secure, prevents malformed requests
Layer 3: Database (Prisma + PostgreSQL constraints)
    ↓ Final integrity guarantee
```

### 10.2 Zod Schemas — Co-located with Features

Each schema lives in `features/<name>/schemas/` and is imported by both client forms and API routes. Sharing schemas between client and server ensures consistent validation rules — what passes on the client will also pass on the server. Schemas include refinements for cross-field validation (e.g., max items per order, budget vs per-recipient consistency).

### 10.3 API Response Validation

Every API response is validated through a Zod schema using `safeParse`. A generic `ApiResponseSchema<T>` wrapper validates the response envelope (success, data, error, meta). If parsing fails, a descriptive error is thrown and caught by the error boundary or error handler hook. This prevents malformed API responses from silently corrupting UI state.

### 10.4 Type Generation Strategy

Frontend types mirror Prisma models but with frontend-safe transformations (e.g., `Decimal` → `number`, ISO strings → `Date`). Types are manually curated in `types/` rather than auto-generated from Prisma, giving frontend teams control over the shape. Zod schemas can infer their output types with `z.infer<typeof Schema>`, which keeps form types synchronized with validation rules.

---

## 11. Error Handling

### 11.1 Error Boundaries

Next.js provides three levels of error handling: `error.tsx` (page-level), `global-error.tsx` (root-level), and `not-found.tsx` (404). Additionally, a custom `ErrorBoundary` class component wraps individual dashboard widgets so a failure in one chart doesn't crash the entire dashboard. Each error boundary renders a user-friendly message with a retry action.

### 11.2 API Error Handling Pattern

A custom `ApiError` class extends `Error` with `status`, `code`, and `details` fields. The `api-client` parses non-OK responses into `ApiError` instances with structured details (field-level validation errors from 422 responses). All service functions use this client, giving a consistent error shape across the entire application.

### 11.3 User-Friendly Error Messages

A `useErrorHandler` hook maps error types to user-friendly toast messages. Network errors (`TypeError: Failed to fetch`) show "Connection lost. Please check your internet." 401 errors trigger session expiry messages. 403 errors show permission warnings. 429 errors suggest slowing down. Unknown errors fall back to a generic server error message. Validation errors (422) are handled by the form, not by the error handler.

### 11.4 Sentry Integration

Sentry is initialized in `lib/sentry.ts` with `tracesSampleRate: 0.1` in production and `1.0` in development. It includes browser tracing and session replay integrations. Environment is detected from `NEXT_PUBLIC_VERCEL_ENV`. All errors caught by error boundaries and the API client are logged to Sentry for monitoring.

### 11.5 Offline Detection

A `useOnlineStatus` hook listens for `window.online` and `window.offline` events and exposes `isOnline` boolean. The `OfflineBanner` component renders a fixed-bottom warning bar when the user goes offline. This is used in the app shell layout so it appears on all authenticated pages.

---

## 12. Form Patterns

### 12.1 React Hook Form + Zod Integration

The `FormField` wrapper component combines label, input children, error message, and hint text into a single accessible unit. It uses `aria-describedby` to associate errors with inputs, `aria-invalid` for error state, and `role="alert"` for error messages. This component is the standard building block for all forms in the application.

### 12.2 Multi-Step Form (Wizard) Pattern

The Program Wizard is the most complex form — 6 steps (Details, Recipients, Gifts, Customization, Budget, Review). It uses React Hook Form's `FormProvider` to share state across all step components. Each step validates only its own fields before allowing forward navigation. The wizard state is persisted in Zustand so users can navigate between steps without losing data. A progress stepper at the top shows current position and allows jumping back to completed steps.

### 12.3 File Upload Pattern with Progress

The FileUpload component supports drag-and-drop, file type validation, size limits, and progress indication. It displays a list of uploading files with individual progress bars, success/error states, and remove buttons. The dropzone area has visual feedback for drag-over state. Upload progress is tracked via XMLHttpRequest's `upload.onprogress` event or simulated for server actions.

### 12.4 Debounced Search/Autocomplete

A `useDebounce` hook (configurable delay, default 300ms) wraps search input values before triggering API calls. The SearchInput component combines a search icon, input field, and clear button. On mobile, the search input expands to full width when focused. Results are fetched via TanStack Query with the debounced value as part of the query key, automatically cancelling stale requests.

---

## 13. Authentication Flow

### 13.1 Auth.js v5 Configuration

Authentication uses Auth.js v5 (NextAuth.js) with the Prisma adapter for database-backed sessions. Providers include Credentials (email + bcrypt password), Google OAuth, and LinkedIn OAuth (planned). The JWT callback adds `role`, `companyId`, and `companyName` to the token. The session callback maps these to the session object for frontend consumption. Session max age is 30 days.

### 13.2 Middleware for Route Protection

The Next.js middleware (`middleware.ts`) uses the `auth()` wrapper for route protection. Three route categories are defined: `publicRoutes` (marketing, catalog, blog — always accessible), `authRoutes` (login, register — redirect to dashboard if already authenticated), and `appRoutes` (dashboard, programs, orders — redirect to login if unauthenticated, preserving the callback URL). Admin routes additionally check for `SUPER_ADMIN` role.

### 13.3 Session Checking Pattern

A `useAuthSession` hook wraps `useSession()` and exposes `user`, `isAuthenticated`, `isLoading`, `isUnauthenticated`, and `update` (for session refresh after profile update or impersonation). This hook is used by the SessionGuard component, layout components, and any feature that needs to check authentication state.

### 13.4 Role-Based Access Control

A `usePermissions` hook maps roles to permissions using a `ROLE_PERMISSIONS` constant. Permissions are string constants (`'programs:create'`, `'orders:approve'`, etc.) and are checked imperatively. The hook exposes `hasPermission()`, `hasAnyPermission()`, and `hasAllPermissions()` for flexible authorization checks. UI elements (buttons, tabs, menu items) conditionally render based on permissions.

### 13.5 Impersonation (Admin)

Super admins can impersonate any user through the admin panel. The `useImpersonate` hook calls an API endpoint that creates a temporary session for the target user. The session `update()` function refreshes the client with the impersonated identity. A prominent banner indicates active impersonation with a "Stop Impersonating" button.

---

## 14. Internationalization Strategy

### 14.1 next-intl Configuration

Internationalization uses `next-intl` with two locales initially: `en` (English, default) and `hi` (Hindi, phase 2). The routing configuration uses `localePrefix: 'as-needed'` — English has no URL prefix while Hindi is accessible at `/hi/...`. Locale detection follows priority: URL prefix, `NEXT_LOCALE` cookie, browser `Accept-Language` header, then default locale. Translation files are namespaced by domain in `i18n/messages/{locale}/`.

### 14.2 Translation File Structure

Translation files use dot-notation keys organized by domain: `common.json` (shared labels, buttons, nav), `auth.json` (login/register), `catalog.json` (products, filters), `programs.json` (wizard), `orders.json`, `dashboard.json`, `brand-store.json`, `settings.json`, `marketing.json`, `errors.json`, `validation.json`. Keys are descriptive and hierarchical: `catalog.filters.price_range`, `auth.login_button`.

### 14.3 Usage Patterns

Server Components use `getTranslations('domain')` from `next-intl/server`. Client Components use `useTranslations('domain')` from `next-intl`. ICU message format is supported for pluralization and interpolation: `"min_order": "Min. Order: {qty} units"`. The `useFormatter()` hook handles locale-aware number and currency formatting (INR by default, configurable per locale).

### 14.4 RTL Support (Future)

CSS utilities for future RTL support (Arabic) include `dir="rtl"`-aware spacing utilities. A `.rtl-flip` class applies `transform: scaleX(-1)` for icons that need horizontal mirroring. All layout components are built with logical CSS properties (`margin-inline-start` via Tailwind's `ms-*` utilities) where feasible to simplify future RTL adaptation.

---

## 15. Testing Strategy

### 15.1 Testing Stack

| Tool | Purpose |
|------|---------|
| Vitest | Test runner (faster than Jest, ESM-native) |
| React Testing Library | Component testing, user-centric queries |
| MSW (Mock Service Worker) | API mocking in tests |
| Playwright | E2E browser testing |
| User Event | Simulates real user interactions |

### 15.2 What to Test

| Category | Priority | What to Test |
|----------|----------|-------------|
| UI Components | High | Render output, props variations, user interactions, accessibility |
| Custom Hooks | High | State changes, side effects, edge cases |
| Utility Functions | High | Pure function inputs/outputs, edge cases |
| Forms | High | Validation messages, submission flow, error display |
| Feature Hooks | High | Query keys, mutation side effects, error handling |
| Zustand Stores | Medium | State transitions, persistence, derived values |
| Service Functions | Medium | HTTP calls, error transformation, response parsing |
| E2E (Playwright) | High | Critical user journeys, auth flow, checkout |
| Accessibility | High | Keyboard navigation, ARIA attributes, screen reader flow |

### 15.3 What NOT to Test

| Category | Reason | Alternative |
|----------|--------|-------------|
| Library internals (React, Radix, Tailwind) | Upstream responsibility | Test integration with our components |
| CSS styling specifics | Brittle, low value | Visual regression testing (Playwright snapshot) |
| Third-party API behavior | Mocked in tests | Test our API client's request/response handling |
| Implementation details (state, refs) | Refactor breaks tests | Test from user perspective (RTL queries) |
| Animation/transition timing | Flaky | Test before/after states instead |

### 15.4 Component Test Example

Component tests use `render()` from RTL, `screen.getByRole()` for queries, and `userEvent` for interactions. Tests verify render output for all variants, event handlers fire correctly, loading states disable interaction, custom classNames are applied, and keyboard accessibility works. Co-located test files ensure they are discovered and maintained alongside the component.

### 15.5 E2E Test Example (Playwright)

Playwright tests cover critical user journeys: login with valid credentials, form validation on empty submission, error display for invalid credentials, and redirect behavior for authenticated users accessing login. Tests run against a test database with seeded data. Page objects are used for reusable selectors and actions across test files.

---

## 16. Folder Structure Rules

### 16.1 One Component Per File

Every component gets its own file, named after the component in PascalCase. The only exception is small related components that are tightly coupled and never used independently — for example, `Header.tsx` may include `HeaderNav`, `HeaderMobile`, and `MegaMenu` as private components in the same file if they are less than ~30 lines each. When in doubt, split into separate files.

### 16.2 Tests Co-located

Every component, hook, and utility function has a co-located test file: `Component.tsx` → `Component.test.tsx`, `useHook.ts` → `useHook.test.ts`, `util.ts` → `util.test.ts`. Tests are NOT in a separate `__tests__/` directory. Co-location ensures tests are discovered easily, move with the component when refactored, and maintain relative import paths.

### 16.3 Stories Co-located (Optional)

Storybook story files are co-located as `Component.stories.tsx` but excluded from TypeScript compilation and production builds via `tsconfig.json` exclude patterns. Stories are git-ignored in production builds but tracked in development for component documentation and visual regression testing.

### 16.4 Barrel Files for Public API

Each component directory has an `index.ts` that re-exports the component: `export { Button } from './Button'`. Feature modules have an `index.ts` that re-exports the public API (hooks, types, schemas) but NOT internal modules (api/, utils/). Barrel files for `components/ui/` as a whole are forbidden to prevent tree-shaking issues — each UI component must be imported by its directory path.

### 16.5 Private and Public Files

Files prefixed with `_` are considered private to their directory and should not be imported from outside. For example, `_internal-helper.ts` or `_types.ts` are internal implementation details. The `index.ts` barrel file defines the public API. ESLint rules enforce that private files are not imported across directory boundaries.

---

*This Frontend Architecture document defines the complete implementation strategy for the UVACAS Gifting Solution frontend. Every decision — from folder structure to rendering strategy, state management to testing — is guided by the principles of maintainability, performance, accessibility, and developer experience. All teams should use this as the authoritative reference for frontend implementation.*

