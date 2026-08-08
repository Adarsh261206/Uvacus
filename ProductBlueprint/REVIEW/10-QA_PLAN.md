# Book 10 — QA & Testing Plan

## UVACAS Gifting Solution: Complete Quality Assurance & Testing Strategy

---

**Document Version:** 1.0.0
**Stack:** Next.js 15 (App Router), Node.js 22, TypeScript (strict), Prisma ORM, PostgreSQL 16, tRPC, Zustand, TanStack Query v5, BullMQ, Redis 7, Cloudinary, Razorpay
**Last Updated:** 2026-07-05
**QA Lead:** [To be hired]
**SDETs:** 2
**Manual QA:** 1

---

## Table of Contents

1. [Test Strategy Overview](#1-test-strategy-overview)
2. [Unit Testing](#2-unit-testing)
3. [Integration Testing](#3-integration-testing)
4. [End-to-End Testing](#4-end-to-end-testing)
5. [API Testing](#5-api-testing)
6. [Accessibility Testing](#6-accessibility-testing)
7. [Performance Testing](#7-performance-testing)
8. [Visual Regression Testing](#8-visual-regression-testing)
9. [Cross-Browser Testing](#9-cross-browser-testing)
10. [Mobile Testing](#10-mobile-testing)
11. [Security Testing](#11-security-testing)
12. [Data Migration Testing](#12-data-migration-testing)
13. [User Acceptance Testing (UAT)](#13-user-acceptance-testing-uat)
14. [Release Testing](#14-release-testing)
15. [Defect Management](#15-defect-management)
16. [Test Documentation](#16-test-documentation)
17. [QA Team Structure](#17-qa-team-structure)
18. [Recommended Tools & Budget](#18-recommended-tools--budget)
19. [Test Automation CI/CD Integration](#19-test-automation-cicd-integration)
20. [Quality Gates for Release](#20-quality-gates-for-release)
21. [Critical User Journey Test Scenarios](#21-critical-user-journey-test-scenarios)

---

## 1. Test Strategy Overview

### 1.1 Testing Philosophy

**Shift-Left:** Testing begins at the requirements stage. Every PR must include test cases before code review. QA participates in sprint planning to identify test risks early. Developers write unit tests alongside implementation — no PR merges without corresponding tests.

**Continuous Testing:** Tests run at every stage of the pipeline. Pre-commit hooks run lint + type-check + affected unit tests. PRs trigger full unit + integration suite. Staging deploys trigger E2E + visual regression + a11y. Pre-prod triggers full regression + security + load.

**Risk-Based Testing:** Test effort is proportional to business risk and failure impact. Payment flows, recipient data handling, and authentication are tested at every layer (unit to integration to E2E to security). Cosmetic UI issues on marketing pages get visual regression only.

**Principle: Test behavior, not implementation.** Tests must survive refactors that preserve external behavior. No mocking of internal state. No assertions on private methods. No snapshot testing of rendered DOM.

### 1.2 Test Pyramid

```
                /\
               /  \
              / E2E \             ~20 tests (5% of total time)
             /--------\
            /          \
           / Integration \        ~150 tests (15% of total time)
          /----------------\
         /                  \
        /    Unit Tests      \    ~1200 tests (80% of total time)
       /------------------------\
```

**Ratio recommendation:** 70:20:10 (unit:integration:E2E). For a corporate gifting platform, we bias slightly more toward integration because tRPC procedures, service-layer business logic, and payment/fulfillment workflows have high risk that pure unit tests cannot capture.

**Test distribution by layer:**

| Layer | Count Estimate | Runtime Target |
|-------|---------------|----------------|
| Unit (Vitest) | 1200 | < 3 min |
| Integration (Vitest + DB) | 150 | < 5 min |
| E2E (Playwright) | 20 | < 10 min (parallel) |
| Visual Regression (Percy) | 100 snapshots | < 5 min |
| Accessibility (axe) | 30 pages | < 3 min |
| Load (k6) | 5 scenarios | < 15 min |

### 1.3 Test Environment Strategy

| Environment | Purpose | Data | Infrastructure | Access |
|------------|---------|------|---------------|--------|
| **Local** | Development + unit tests | Fresh seed per test (testcontainers) | Docker Compose (PostgreSQL, Redis) | All devs |
| **PR/Preview** | Integration + visual regression | Seeded subset (100 products, 10 programs, 5 users) | Vercel Preview + Railway DB | Dev + QA |
| **Staging** | Full E2E, a11y, performance, security | Full seed (1000+ products, 100 programs, realistic data) | Full stack on staging VPS | Dev + QA + Internal |
| **Pre-Prod** | Regression + load + security scan | Anonymized production snapshot | Mirror of production infra | QA + DevOps |
| **Production** | Smoke tests + monitoring alerts | Real data | Production | Ops only |

**Staging environment specs:**
- 2 vCPU, 8GB RAM (t3.large equivalent)
- PostgreSQL 16 (t3.small equivalent, 100GB gp2)
- Redis 7 (ElastiCache cache.t3.small)
- Node.js 22 (2 instances behind ALB)
- Cloudinary (same account, separate folder prefix `staging/`)
- Razorpay (test mode keys)

### 1.4 Test Data Management

**Strategy: Seeded + Factory-based + Ephemeral**

**Seeding:**
- `prisma/seed.ts` populates reference data: categories (25), occasions (12), product tags (40), price tiers (5)
- E2E seed creates: 5 user types (admin, brand manager, hr_manager, recipient, unauthenticated), 10 companies, 50 products with variants and images, 20 programs in various states, 100 recipients with past orders, 3 brand stores with employee rosters
- Seed scripts are idempotent -- `upsert` on unique keys, safe to re-run

**Test Factories (using `@faker-js/faker`):**
```
tests/factories/
├── user.factory.ts          # creates User with random email, name, role
├── product.factory.ts       # creates Product + Variant + Media + PricingTier
├── program.factory.ts       # creates Program with config, occasion, budget
├── order.factory.ts         # creates Order + OrderItems + Payment + Shipment
├── company.factory.ts       # creates Company with Address + GST + Members
└── recipient.factory.ts     # creates Recipient with Address + Customization
```

Each factory has `build()` for in-memory object and `create()` for DB persistence via Prisma. All factories accept overrides: `create({ role: 'ADMIN' })`.

**Cleanup:**
- Unit tests: no cleanup needed (mocked DB)
- Integration tests: each test suite wraps in a transaction that rolls back (or truncates between tests)
- E2E tests: `beforeAll` re-seeds, tests are isolated by design (each test creates its own records and cleans up via `afterAll`)
- Concurrent test safety: each test worker gets a unique schema suffix (PostgreSQL schema-per-worker)

**Static test data files:**
```
tests/fixtures/
├── addresses.ts              # 20 Indian addresses (valid, edge: pincode 000000)
├── gst-numbers.ts            # 15 valid + 10 invalid GSTIN formats
├── pan-numbers.ts            # 10 valid + 10 invalid PAN formats
├── phone-numbers.ts          # 30 Indian mobile numbers (valid, invalid, landline)
├── email-addresses.ts        # 25 emails (valid, disposable, typo domains)
├── product-data.ts           # Product names, descriptions, prices for consistent assertions
├── razorpay-responses.ts     # Mocked Razorpay webhook payloads
└── cloudinary-urls.ts        # CDN URL patterns for image assertions
```

---

## 2. Unit Testing

### 2.1 Framework Configuration

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'src/**/*.spec.{ts,tsx}'],
    exclude: ['node_modules', 'e2e'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/**/*.stories.{ts,tsx}',
        'src/**/*.d.ts',
        'src/types/**',
        'src/app/**/layout.tsx',
        'src/app/**/loading.tsx',
        'src/app/**/error.tsx',
      ],
      thresholds: {
        statements: 60,
        branches: 50,
        functions: 60,
        lines: 60,
      },
    },
    testTimeout: 10000,
    hookTimeout: 15000,
    retry: 0,       // no retry for unit -- fail fast
    bail: 1,        // stop on first failure
    maxConcurrency: 10,
    sequence: {
      shuffle: false, // deterministic order
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

```typescript
// tests/setup.ts
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

afterEach(() => {
  cleanup()
})

// Mock Next.js navigation
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    prefetch: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/',
  redirect: vi.fn(),
}))

// Mock ResizeObserver (required by Radix UI components)
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}))
```

### 2.2 What to Unit Test

| Category | Test Focus | Example |
|----------|-----------|---------|
| **UI Components** | Render output for all variants, event handlers, loading/error/empty states, keyboard interactions, aria attributes | `Button.test.tsx` tests 8 variants (primary, secondary, danger, ghost, outline, link, icon, loading), 3 sizes, disabled state, onClick handler |
| **Custom Hooks** | State transitions, side effects, cleanup, edge cases (null, undefined inputs) | `useDebounce` tests rapid value changes, `usePagination` tests boundary pages |
| **Utility Functions** | Pure function I/O, edge cases, type narrowing | `cn()` tests class merging, `formatCurrency()` tests INR formatting, `slugify()` tests special chars |
| **Zod Schemas** | Valid inputs pass, invalid inputs fail with correct message, type inference | `createProgramSchema` tests missing fields, wrong types, boundary values |
| **Zustand Stores** | State transitions, derived values, persistence, reset | `cartStore` tests add/remove/update quantity/clear |
| **React Query Hooks** | Query key construction, enabled/disabled logic, error transformation | `useProducts` tests query params mapping, `useCreateOrder` tests mutation callbacks |
| **tRPC Input Schemas** | Procedure input validation, default values, transform | `product.list` tests pagination defaults, `order.create` tests item validation |
| **Server Actions** | FormData parsing, validation, response shape, error handling | `loginAction` tests credential validation, `uploadAction` tests file type/size checks |

### 2.3 What NOT to Unit Test

| Category | Reason |
|----------|--------|
| Library internals (React reconciler, Radix UI behavior, Prisma query engine) | Upstream responsibility -- tested by library authors |
| TypeScript types | Compile-time only, no runtime behavior |
| CSS/Tailwind classes | Verified by visual regression tests |
| Animation/transition timing | Flaky -- test before/after states instead |
| Third-party API responses | Mocked -- test our API client's request/response parsing |
| Private helper functions within components | Test through the component's public interface |
| Implementation details (internal state, refs) | Tests break on refactor -- test user-visible behavior |
| Exact DOM structure (snapshot testing DOM) | Brittle -- use `screen.getByRole()` queries instead |

### 2.4 Component Testing Patterns

**Pattern: render -> query -> assert -> cleanup**

```typescript
// Button.test.tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from './Button'

describe('Button', () => {
  describe('variants', () => {
    const variants = ['primary', 'secondary', 'danger', 'ghost', 'outline', 'link'] as const

    it.each(variants)('renders %s variant', (variant) => {
      render(<Button variant={variant}>Click</Button>)
      const button = screen.getByRole('button', { name: /click/i })
      expect(button).toBeInTheDocument()
      expect(button).toHaveAttribute('data-variant', variant)
    })
  })

  describe('interaction', () => {
    it('calls onClick when clicked', async () => {
      const onClick = vi.fn()
      render(<Button onClick={onClick}>Submit</Button>)
      await userEvent.click(screen.getByRole('button', { name: /submit/i }))
      expect(onClick).toHaveBeenCalledTimes(1)
    })

    it('does not fire onClick when disabled', async () => {
      const onClick = vi.fn()
      render(<Button disabled onClick={onClick}>Submit</Button>)
      await userEvent.click(screen.getByRole('button', { name: /submit/i }))
      expect(onClick).not.toHaveBeenCalled()
    })

    it('shows loading spinner and disables interaction', () => {
      render(<Button loading>Save</Button>)
      const button = screen.getByRole('button', { name: /save/i })
      expect(button).toBeDisabled()
      expect(screen.getByTestId('button-spinner')).toBeInTheDocument()
    })
  })
})
```

**Form testing pattern:**

```typescript
// LoginForm.test.tsx
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LoginForm } from './LoginForm'

describe('LoginForm', () => {
  it('shows validation errors for empty fields', async () => {
    render(<LoginForm />)
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() => {
      expect(screen.getByText(/email is required/i)).toBeInTheDocument()
      expect(screen.getByText(/password is required/i)).toBeInTheDocument()
    })
  })

  it('shows error for invalid email format', async () => {
    render(<LoginForm />)
    await userEvent.type(screen.getByLabelText(/email/i), 'notanemail')
    await userEvent.type(screen.getByLabelText(/password/i), 'ValidPass1!')
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() => {
      expect(screen.getByText(/invalid email/i)).toBeInTheDocument()
    })
  })

  it('calls onSuccess after valid submission', async () => {
    const onSuccess = vi.fn()
    render(<LoginForm onSuccess={onSuccess} />)

    await userEvent.type(screen.getByLabelText(/email/i), 'admin@uvacas.com')
    await userEvent.type(screen.getByLabelText(/password/i), 'CorrectPass1!')
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled()
    })
  })
})
```

### 2.5 Hook Testing Patterns

```typescript
// useDebounce.test.ts
import { renderHook, act, waitFor } from '@testing-library/react'
import { useDebounce } from './useDebounce'

describe('useDebounce', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns initial value immediately', () => {
    const { result } = renderHook(() => useDebounce('hello', 300))
    expect(result.current).toBe('hello')
  })

  it('debounces value changes', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'hello', delay: 300 } }
    )

    rerender({ value: 'world', delay: 300 })
    // Value should still be old
    expect(result.current).toBe('hello')

    act(() => { vi.advanceTimersByTime(300) })
    expect(result.current).toBe('world')
  })

  it('cancels previous timer on rapid changes', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'a', delay: 300 } }
    )

    rerender({ value: 'ab', delay: 300 })
    act(() => { vi.advanceTimersByTime(200) })

    rerender({ value: 'abc', delay: 300 })
    act(() => { vi.advanceTimersByTime(200) })

    // Should not have resolved to 'ab'
    expect(result.current).toBe('a')

    act(() => { vi.advanceTimersByTime(100) })
    expect(result.current).toBe('abc')
  })
})
```

### 2.6 Zustand Store Testing

```typescript
// cartStore.test.ts
import { act, renderHook } from '@testing-library/react'
import { useCartStore } from './cartStore'

describe('cartStore', () => {
  const mockProduct = {
    id: 'prod-1',
    name: 'Premium Hamper',
    variantId: 'var-1',
    price: 250000,
    quantity: 1,
    image: 'https://res.cloudinary.com/uvacas/image/upload/v1/hamper.jpg',
  }

  beforeEach(() => {
    act(() => { useCartStore.getState().reset() })
  })

  it('starts with empty cart', () => {
    const { result } = renderHook(() => useCartStore())
    expect(result.current.items).toHaveLength(0)
    expect(result.current.totalItems).toBe(0)
    expect(result.current.totalPrice).toBe(0)
  })

  it('adds item to cart', () => {
    const { result } = renderHook(() => useCartStore())
    act(() => { result.current.addItem(mockProduct) })
    expect(result.current.items).toHaveLength(1)
    expect(result.current.totalItems).toBe(1)
    expect(result.current.totalPrice).toBe(250000)
  })

  it('increments quantity when adding duplicate variant', () => {
    const { result } = renderHook(() => useCartStore())
    act(() => { result.current.addItem(mockProduct) })
    act(() => { result.current.addItem(mockProduct) })
    expect(result.current.items).toHaveLength(1)
    expect(result.current.items[0].quantity).toBe(2)
    expect(result.current.totalItems).toBe(2)
  })

  it('removes item from cart', () => {
    const { result } = renderHook(() => useCartStore())
    act(() => { result.current.addItem(mockProduct) })
    act(() => { result.current.addItem({ ...mockProduct, variantId: 'var-2' }) })
    act(() => { result.current.removeItem('var-1') })
    expect(result.current.items).toHaveLength(1)
    expect(result.current.items[0].variantId).toBe('var-2')
  })

  it('updates item quantity', () => {
    const { result } = renderHook(() => useCartStore())
    act(() => { result.current.addItem(mockProduct) })
    act(() => { result.current.updateQuantity('var-1', 5) })
    expect(result.current.items[0].quantity).toBe(5)
    expect(result.current.totalItems).toBe(5)
    expect(result.current.totalPrice).toBe(1250000)
  })

  it('removes item when quantity set to 0', () => {
    const { result } = renderHook(() => useCartStore())
    act(() => { result.current.addItem(mockProduct) })
    act(() => { result.current.updateQuantity('var-1', 0) })
    expect(result.current.items).toHaveLength(0)
  })

  it('calculates total price with multiple items', () => {
    const { result } = renderHook(() => useCartStore())
    act(() => { result.current.addItem(mockProduct) })
    act(() => {
      result.current.addItem({
        ...mockProduct,
        variantId: 'var-2',
        price: 500000,
        quantity: 3,
      })
    })
    expect(result.current.totalPrice).toBe(1750000) // 250000 + (500000 * 3)
  })

  it('clears cart', () => {
    const { result } = renderHook(() => useCartStore())
    act(() => { result.current.addItem(mockProduct) })
    act(() => { result.current.clearCart() })
    expect(result.current.items).toHaveLength(0)
    expect(result.current.totalItems).toBe(0)
    expect(result.current.totalPrice).toBe(0)
  })
})
```

### 2.7 Zod Schema Testing

```typescript
// schemas/program.test.ts
import { createProgramSchema } from './program'

describe('createProgramSchema', () => {
  const validInput = {
    name: 'Diwali Rewards 2026',
    occasion: 'DIWALI',
    type: 'EMPLOYEE_GIFTING',
    budget: 50000000,
    recipientCount: 100,
    startDate: '2026-10-15',
    endDate: '2026-11-05',
    description: 'Annual Diwali gifting program for all employees',
  }

  describe('valid inputs', () => {
    it('accepts valid program input', () => {
      const result = createProgramSchema.safeParse(validInput)
      expect(result.success).toBe(true)
    })

    it('accepts minimum budget of Rs. 100', () => {
      const result = createProgramSchema.safeParse({ ...validInput, budget: 10000 })
      expect(result.success).toBe(true)
    })

    it('accepts maximum recipient count of 10000', () => {
      const result = createProgramSchema.safeParse({ ...validInput, recipientCount: 10000 })
      expect(result.success).toBe(true)
    })

    it('accepts optional description', () => {
      const { description, ...withoutDesc } = validInput
      const result = createProgramSchema.safeParse(withoutDesc)
      expect(result.success).toBe(true)
    })
  })

  describe('invalid inputs', () => {
    it('rejects empty name', () => {
      const result = createProgramSchema.safeParse({ ...validInput, name: '' })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].path).toContain('name')
      }
    })

    it('rejects name exceeding 200 chars', () => {
      const result = createProgramSchema.safeParse({
        ...validInput,
        name: 'A'.repeat(201),
      })
      expect(result.success).toBe(false)
    })

    it('rejects budget below minimum', () => {
      const result = createProgramSchema.safeParse({ ...validInput, budget: 9999 })
      expect(result.success).toBe(false)
    })

    it('rejects negative budget', () => {
      const result = createProgramSchema.safeParse({ ...validInput, budget: -1 })
      expect(result.success).toBe(false)
    })

    it('rejects invalid occasion enum', () => {
      const result = createProgramSchema.safeParse({
        ...validInput,
        occasion: 'HALLOWEEN',
      })
      expect(result.success).toBe(false)
    })

    it('rejects end date before start date', () => {
      const result = createProgramSchema.safeParse({
        ...validInput,
        startDate: '2026-11-05',
        endDate: '2026-10-15',
      })
      expect(result.success).toBe(false)
    })

    it('rejects recipient count of 0', () => {
      const result = createProgramSchema.safeParse({ ...validInput, recipientCount: 0 })
      expect(result.success).toBe(false)
    })

    it('rejects recipient count exceeding 10000', () => {
      const result = createProgramSchema.safeParse({ ...validInput, recipientCount: 10001 })
      expect(result.success).toBe(false)
    })
  })
})
```

### 2.8 Service/Action Testing (Mocked Prisma)

```typescript
// services/program.service.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ProgramService } from './program.service'
import { prisma } from '@/lib/prisma'

vi.mock('@/lib/prisma', () => ({
  prisma: {
    program: {
      create: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
      count: vi.fn(),
    },
    programRecipient: {
      createMany: vi.fn(),
    },
    company: {
      findUnique: vi.fn(),
    },
  },
}))

describe('ProgramService', () => {
  const mockCompany = { id: 'comp-1', name: 'Acme Corp', credits: 100000000 }
  const mockProgram = {
    id: 'prog-1',
    name: 'Diwali Rewards',
    companyId: 'comp-1',
    budget: 50000000,
    status: 'DRAFT',
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('createProgram', () => {
    it('creates a program with valid data', async () => {
      vi.mocked(prisma.company.findUnique).mockResolvedValue(mockCompany)
      vi.mocked(prisma.program.create).mockResolvedValue(mockProgram)

      const result = await ProgramService.createProgram({
        name: 'Diwali Rewards',
        companyId: 'comp-1',
        budget: 50000000,
        occasion: 'DIWALI',
        type: 'EMPLOYEE_GIFTING',
        recipientCount: 50,
        startDate: new Date('2026-10-15'),
        endDate: new Date('2026-11-05'),
      })

      expect(result).toEqual(mockProgram)
      expect(prisma.program.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          name: 'Diwali Rewards',
          budget: 50000000,
        }),
      })
    })

    it('throws if company does not exist', async () => {
      vi.mocked(prisma.company.findUnique).mockResolvedValue(null)

      await expect(
        ProgramService.createProgram({
          name: 'Test',
          companyId: 'nonexistent',
          budget: 10000,
          occasion: 'DIWALI',
          type: 'EMPLOYEE_GIFTING',
          recipientCount: 1,
          startDate: new Date(),
          endDate: new Date(),
        })
      ).rejects.toThrow('Company not found')
    })

    it('throws if budget exceeds company credits', async () => {
      vi.mocked(prisma.company.findUnique).mockResolvedValue({
        ...mockCompany,
        credits: 10000,
      })

      await expect(
        ProgramService.createProgram({
          name: 'Test',
          companyId: 'comp-1',
          budget: 50000000,
          occasion: 'DIWALI',
          type: 'EMPLOYEE_GIFTING',
          recipientCount: 1,
          startDate: new Date(),
          endDate: new Date(),
        })
      ).rejects.toThrow('Insufficient credits')
    })
  })
})
```

### 2.9 Coverage Targets

| Module Type | Target Coverage | Enforcement |
|-------------|----------------|------------|
| Utilities (`lib/`, `utils/`) | 90% statements, 85% branches | CI fails below threshold |
| Custom hooks (`hooks/`) | 85% statements, 80% branches | CI fails below threshold |
| Zustand stores (`stores/`) | 85% statements, 75% branches | CI fails below threshold |
| Zod schemas (`schemas/`, `validators/`) | 95% statements | CI fails below threshold |
| UI Components (`components/ui/`) | 70% statements, 60% branches | Warning, CI passes |
| Feature Components (`components/features/`) | 60% statements, 50% branches | Warning, CI passes |
| Server Actions (`actions/`) | 80% statements, 70% branches | CI fails below threshold |
| Services (`services/`) | 85% statements, 75% branches | CI fails below threshold |
| tRPC Routers (`api/routers/`) | 80% statements | CI fails below threshold |
| Pages (`app/`) | Excluded (tested via E2E) | N/A |

### 2.10 Mocking Strategy

- **Prisma**: Always mock at the module level using `vi.mock('@/lib/prisma')`. Never use an in-memory SQLite for Prisma in unit tests -- that is integration testing.
- **Next.js APIs**: Mock `next/navigation` globally in setup. Mock `next/headers` and `next/cookies` per test where needed.
- **React Query**: Do NOT mock in component tests. Use `QueryClientProvider` wrapper with `new QueryClient({ defaultOptions: { queries: { retry: false } } })`. This ensures query behavior is tested.
- **Zustand**: Do not mock. Test stores directly with `renderHook`.
- **tRPC**: Mock at the service layer below the router. For component tests, use MSW to mock the HTTP endpoint.
- **Cloudinary**: Mock the URL transformation functions. Do not make actual network calls.
- **Razorpay**: Mock the checkout.js SDK via `vi.mock('@razorpay/razorpay-checkout')`.
- **BullMQ**: Mock `Queue.add()` and `Worker.process()` -- verify jobs are enqueued with correct payloads.
- **Email service**: Mock `sendEmail` function -- verify it is called with correct to/subject/body.

---

## 3. Integration Testing

### 3.1 What to Integration Test

| Test Category | What It Covers | Tools |
|--------------|----------------|-------|
| **tRPC Procedure + Service** | Input validation, auth middleware, business logic, response shape | Vitest + tRPC caller |
| **Service + Database** | Prisma queries with real PostgreSQL, transaction behavior, unique constraints | Vitest + testcontainers |
| **Service + External API** | Cloudinary upload flow, Razorpay payment creation, logistics API calls | Vitest + MSW (HTTP mock) |
| **React Query + API** | Query fetching, cache invalidation, optimistic updates, error states | Vitest + MSW + TestProvider |
| **Webhook Handling** | Razorpay payment webhook, logistics status webhook | Vitest + raw HTTP |
| **BullMQ Job Processing** | Queue enqueue + worker processing + side effects | Vitest + Redis (testcontainers) |

### 3.2 tRPC Procedure Testing (Caller Pattern)

```typescript
// product.router.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { createCallerFactory } from '@/api/trpc'
import { appRouter } from '@/api/routers'
import { createTestContext } from 'tests/utils/test-context'
import { seedTestData, teardownTestData } from 'tests/utils/test-seed'

const createCaller = createCallerFactory(appRouter)

describe('productRouter', () => {
  let caller: ReturnType<typeof createCaller>
  let testData: { products: any[]; categories: any[] }

  beforeAll(async () => {
    testData = await seedTestData({
      products: 5,
      categories: 3,
      withVariants: true,
    })
  })

  afterAll(async () => {
    await teardownTestData()
  })

  describe('list', () => {
    it('returns paginated products', async () => {
      caller = createCaller(createTestContext({ role: 'PUBLIC' }))
      const result = await caller.product.list({ limit: 2, offset: 0 })

      expect(result.items).toHaveLength(2)
      expect(result.total).toBe(5)
      expect(result.hasMore).toBe(true)
    })

    it('respects category filter', async () => {
      caller = createCaller(createTestContext({ role: 'PUBLIC' }))
      const categoryId = testData.categories[0].id
      const result = await caller.product.list({
        categoryId,
        limit: 10,
        offset: 0,
      })

      result.items.forEach((item) => {
        expect(item.categoryId).toBe(categoryId)
      })
    })

    it('filters by price range', async () => {
      caller = createCaller(createTestContext({ role: 'PUBLIC' }))
      const result = await caller.product.list({
        minPrice: 100000,
        maxPrice: 500000,
        limit: 10,
        offset: 0,
      })

      result.items.forEach((item) => {
        expect(item.basePrice).toBeGreaterThanOrEqual(100000)
        expect(item.basePrice).toBeLessThanOrEqual(500000)
      })
    })

    it('returns empty array for non-existent category', async () => {
      caller = createCaller(createTestContext({ role: 'PUBLIC' }))
      const result = await caller.product.list({
        categoryId: '00000000-0000-0000-0000-000000000000',
        limit: 10,
        offset: 0,
      })

      expect(result.items).toHaveLength(0)
      expect(result.total).toBe(0)
    })

    it('applies search query', async () => {
      caller = createCaller(createTestContext({ role: 'PUBLIC' }))
      const result = await caller.product.list({
        search: 'Premium',
        limit: 10,
        offset: 0,
      })

      expect(result.items.length).toBeGreaterThan(0)
    })
  })

  describe('getById', () => {
    it('returns product with variants and media', async () => {
      caller = createCaller(createTestContext({ role: 'PUBLIC' }))
      const productId = testData.products[0].id
      const result = await caller.product.getById({ id: productId })

      expect(result.id).toBe(productId)
      expect(result.variants).toBeDefined()
      expect(result.variants.length).toBeGreaterThan(0)
      expect(result.media).toBeDefined()
    })

    it('throws NOT_FOUND for invalid id', async () => {
      caller = createCaller(createTestContext({ role: 'PUBLIC' }))
      await expect(
        caller.product.getById({ id: '00000000-0000-0000-0000-000000000000' })
      ).rejects.toMatchObject({
        code: 'NOT_FOUND',
      })
    })
  })
})
```

### 3.3 Database Integration Testing

```typescript
// tests/utils/test-db.ts
import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql'
import { PrismaClient } from '@prisma/client'

let container: StartedPostgreSqlContainer
let prisma: PrismaClient

export async function startTestDatabase() {
  container = await new PostgreSqlContainer('postgres:16-alpine')
    .withDatabase('uvacas_test')
    .withUsername('test')
    .withPassword('test')
    .start()

  const databaseUrl = container.getConnectionUri()
  process.env.DATABASE_URL = databaseUrl

  prisma = new PrismaClient()
  await prisma.$connect()

  const { execSync } = require('child_process')
  execSync('npx prisma migrate deploy', {
    env: { ...process.env, DATABASE_URL: databaseUrl },
  })

  return { prisma, container }
}

export async function stopTestDatabase() {
  await prisma.$disconnect()
  await container.stop()
}
```

**Usage in integration tests:**

```typescript
// services/program.service.integration.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { startTestDatabase, stopTestDatabase } from 'tests/utils/test-db'
import { ProgramService } from '@/services/program.service'
import { createTestCompany, createTestUser } from 'tests/factories'

describe('ProgramService Integration', () => {
  let prisma: PrismaClient
  let company: any
  let user: any

  beforeAll(async () => {
    const db = await startTestDatabase()
    prisma = db.prisma
    company = await createTestCompany(prisma, { credits: 100000000 })
    user = await createTestUser(prisma, { companyId: company.id })
  })

  afterAll(async () => {
    await stopTestDatabase()
  })

  it('creates a program and deducts credits', async () => {
    const program = await ProgramService.createProgram({
      name: 'Integration Test Program',
      companyId: company.id,
      budget: 5000000,
      occasion: 'DIWALI',
      type: 'EMPLOYEE_GIFTING',
      recipientCount: 10,
      startDate: new Date('2026-10-15'),
      endDate: new Date('2026-11-05'),
    })

    expect(program.id).toBeDefined()
    expect(program.status).toBe('DRAFT')

    const updatedCompany = await prisma.company.findUnique({
      where: { id: company.id },
    })
    expect(updatedCompany.credits).toBe(95000000)
  })

  it('rolls back credit deduction on failure', async () => {
    const initialCredits = (await prisma.company.findUnique({
      where: { id: company.id },
    })).credits

    await expect(
      ProgramService.createProgram({
        name: 'Rollback Test',
        companyId: company.id,
        budget: 5000000,
        occasion: 'INVALID_OCCASION',
        type: 'EMPLOYEE_GIFTING',
        recipientCount: 10,
        startDate: new Date(),
        endDate: new Date(),
      })
    ).rejects.toThrow()

    const finalCredits = (await prisma.company.findUnique({
      where: { id: company.id },
    })).credits
    expect(finalCredits).toBe(initialCredits)
  })
})
```

### 3.4 React Query Integration Testing

```typescript
// components/features/products/ProductList.integration.test.tsx
import { render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { ProductList } from './ProductList'

const server = setupServer(
  http.get('/api/trpc/product.list', ({ request }) => {
    const url = new URL(request.url)
    const limit = Number(url.searchParams.get('input')?.limit || 10)
    return HttpResponse.json({
      result: {
        data: {
          items: Array.from({ length: limit }, (_, i) => ({
            id: `prod-${i}`,
            name: `Product ${i + 1}`,
            basePrice: (i + 1) * 10000,
            images: [{ url: 'https://res.cloudinary.com/test.jpg', alt: 'Test' }],
          })),
          total: 50,
          hasMore: limit < 50,
        },
      },
    })
  })
)

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('ProductList integration', () => {
  it('renders products fetched from API', async () => {
    render(<ProductList />, { wrapper: createWrapper() })

    await waitFor(() => {
      expect(screen.getByText('Product 1')).toBeInTheDocument()
    })
  })

  it('shows loading skeleton initially', () => {
    render(<ProductList />, { wrapper: createWrapper() })
    expect(screen.getByTestId('product-list-skeleton')).toBeInTheDocument()
  })

  it('shows error state on API failure', async () => {
    server.use(
      http.get('/api/trpc/product.list', () => {
        return HttpResponse.json(
          { error: { message: 'Internal server error' } },
          { status: 500 }
        )
      })
    )

    render(<ProductList />, { wrapper: createWrapper() })

    await waitFor(() => {
      expect(screen.getByText(/failed to load/i)).toBeInTheDocument()
    })
  })

  it('shows empty state when no products match', async () => {
    server.use(
      http.get('/api/trpc/product.list', () => {
        return HttpResponse.json({
          result: { data: { items: [], total: 0, hasMore: false } },
        })
      })
    )

    render(<ProductList />, { wrapper: createWrapper() })

    await waitFor(() => {
      expect(screen.getByText(/no products found/i)).toBeInTheDocument()
    })
  })
})
```

### 3.5 External API Integration Testing (Mocked)

```typescript
// services/payment.service.integration.test.ts
import { describe, it, expect, vi } from 'vitest'
import { PaymentService } from '@/services/payment.service'

vi.mock('razorpay', () => ({
  default: vi.fn().mockImplementation(() => ({
    orders: {
      create: vi.fn().mockImplementation((options) => {
        if (options.amount > 50000000) {
          throw new Error('Amount exceeds maximum limit')
        }
        return {
          id: 'order_MockRzp123456',
          amount: options.amount,
          currency: options.currency,
          status: 'created',
          receipt: options.receipt,
        }
      }),
      fetch: vi.fn().mockResolvedValue({
        id: 'order_MockRzp123456',
        status: 'paid',
        amount: 2500000,
      }),
    },
    payments: {
      fetch: vi.fn().mockResolvedValue({
        id: 'pay_MockRzp123456',
        status: 'captured',
        amount: 2500000,
        method: 'upi',
      }),
    },
  })),
}))

describe('PaymentService', () => {
  describe('createOrder', () => {
    it('creates Razorpay order successfully', async () => {
      const result = await PaymentService.createOrder({
        amount: 2500000,
        currency: 'INR',
        receipt: 'ord_rec_001',
        notes: { programId: 'prog-1' },
      })

      expect(result.id).toMatch(/^order_/)
      expect(result.amount).toBe(2500000)
      expect(result.status).toBe('created')
    })

    it('rejects amount exceeding maximum', async () => {
      await expect(
        PaymentService.createOrder({
          amount: 100000000,
          currency: 'INR',
          receipt: 'ord_rec_002',
          notes: {},
        })
      ).rejects.toThrow('exceeds maximum limit')
    })
  })

  describe('verifyPayment', () => {
    it('verifies payment signature correctly', () => {
      const isValid = PaymentService.verifyPayment({
        orderId: 'order_MockRzp123456',
        paymentId: 'pay_MockRzp123456',
        signature: 'valid_signature_here',
      })
      expect(isValid).toBe(true)
    })

    it('rejects tampered signature', () => {
      const isValid = PaymentService.verifyPayment({
        orderId: 'order_MockRzp123456',
        paymentId: 'pay_WrongId',
        signature: 'tampered_signature',
      })
      expect(isValid).toBe(false)
    })
  })
})
```

### 3.6 BullMQ Job Processing Integration

```typescript
// jobs/gift-fulfillment.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { processGiftFulfillment } from '@/jobs/gift-fulfillment.worker'
import { startTestDatabase, stopTestDatabase } from 'tests/utils/test-db'
import { createTestOrder, createTestRecipient } from 'tests/factories'

describe('GiftFulfillment Worker', () => {
  let prisma: PrismaClient

  beforeAll(async () => {
    const db = await startTestDatabase()
    prisma = db.prisma
  })

  afterAll(async () => {
    await stopTestDatabase()
  })

  it('processes a single gift fulfillment', async () => {
    const recipient = await createTestRecipient(prisma, {
      status: 'PENDING',
      giftChoice: JSON.stringify({
        variantId: 'var-1',
        productId: 'prod-1',
        quantity: 1,
        customization: { message: 'Happy Diwali!' },
      }),
    })

    const result = await processGiftFulfillment({
      recipientId: recipient.id,
      orderId: 'order-123',
      shippingAddress: {
        street: '123 MG Road',
        city: 'Mumbai',
        pincode: '400001',
      },
    })

    expect(result.success).toBe(true)
    expect(result.trackingNumber).toBeDefined()

    const updatedRecipient = await prisma.recipient.findUnique({
      where: { id: recipient.id },
    })
    expect(updatedRecipient.status).toBe('FULFILLED')
  })

  it('retries on logistics API failure', async () => {
    let attemptCount = 0
    const originalFetch = global.fetch
    global.fetch = vi.fn().mockImplementation(() => {
      attemptCount++
      if (attemptCount === 1) {
        return Promise.reject(new Error('Logistics API timeout'))
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ trackingId: 'track-123', status: 'confirmed' }),
      })
    })

    const recipient = await createTestRecipient(prisma, { status: 'PENDING' })

    const result = await processGiftFulfillment({
      recipientId: recipient.id,
      orderId: 'order-456',
      shippingAddress: { street: '456 Lake Road', city: 'Bangalore', pincode: '560001' },
    })

    expect(attemptCount).toBeGreaterThan(1)
    expect(result.success).toBe(true)

    global.fetch = originalFetch
  })
})
```

---

## 4. End-to-End Testing

### 4.1 Playwright Configuration

```typescript
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 4 : 2,
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'playwright-report/results.json' }],
    ['list'],
  ],
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on-first-retry',
    testIdAttribute: 'data-testid',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 13'] },
    },
  ],
})
```

### 4.2 E2E Test Infrastructure

```typescript
// e2e/fixtures/base.ts
import { test as base, expect, Page } from '@playwright/test'
import { LoginPage } from '../pages/login.page'
import { CatalogPage } from '../pages/catalog.page'
import { ProgramPage } from '../pages/program.page'
import { CheckoutPage } from '../pages/checkout.page'
import { AdminPage } from '../pages/admin.page'
import { RecipientPage } from '../pages/recipient.page'

export const test = base.extend<{
  loginPage: LoginPage
  catalogPage: CatalogPage
  programPage: ProgramPage
  checkoutPage: CheckoutPage
  adminPage: AdminPage
  recipientPage: RecipientPage
  testUser: { email: string; password: string; role: string }
}>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  catalogPage: async ({ page }, use) => use(new CatalogPage(page)),
  programPage: async ({ page }, use) => use(new ProgramPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  adminPage: async ({ page }, use) => use(new AdminPage(page)),
  recipientPage: async ({ page }, use) => use(new RecipientPage(page)),

  testUser: async ({}, use) => {
    use({
      email: 'e2e-hr-manager@uvacas.com',
      password: 'TestPass123!',
      role: 'HR_MANAGER',
    })
  },
})

export { expect } from '@playwright/test'
```

### 4.3 Page Objects

```typescript
// e2e/pages/login.page.ts
import { Page, Locator } from '@playwright/test'

export class LoginPage {
  readonly emailInput: Locator
  readonly passwordInput: Locator
  readonly submitButton: Locator
  readonly errorMessage: Locator
  readonly forgotPasswordLink: Locator

  constructor(private page: Page) {
    this.emailInput = page.getByTestId('login-email-input')
    this.passwordInput = page.getByTestId('login-password-input')
    this.submitButton = page.getByTestId('login-submit-button')
    this.errorMessage = page.getByTestId('login-error-message')
    this.forgotPasswordLink = page.getByTestId('forgot-password-link')
  }

  async goto() {
    await this.page.goto('/login')
    await this.page.waitForLoadState('networkidle')
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email)
    await this.passwordInput.fill(password)
    await this.submitButton.click()
  }

  async expectErrorMessage(message: string) {
    await expect(this.errorMessage).toContainText(message)
  }

  async expectRedirectedToDashboard() {
    await this.page.waitForURL('/dashboard')
  }
}
```

### 4.4 E2E Test Isolation & Retry Logic

```typescript
// e2e/global-setup.ts
import { FullConfig } from '@playwright/test'

async function globalSetup(config: FullConfig) {
  const { execSync } = require('child_process')
  execSync('npx prisma db seed -- --env e2e', {
    env: { ...process.env, NODE_ENV: 'test', SEED_TYPE: 'e2e' },
  })

  const baseURL = config.projects[0].use.baseURL!
  const response = await fetch(`${baseURL}/api/health`)
  if (!response.ok) {
    throw new Error(`Staging not healthy: ${response.status}`)
  }
}

export default globalSetup
```

**Test isolation guarantees:**
- Retry failed tests up to 2 times in CI
- Tests must be independent -- no shared state between tests
- Each test creates its own test data or uses `test.step()` for logical grouping
- Use `test.describe.serial()` only for flows that absolutely must run sequentially
- Flaky tests tracked in `FLAKY.md`, quarantined to `e2e/flaky/` directory, excluded from CI until root cause found

### 4.5 E2E Seeded Test Data

```typescript
// prisma/e2e-seed.ts (partial - complete seed script)
import { PrismaClient } from '@prisma/client'
import { faker } from '@faker-js/faker'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function seedE2ETestData() {
  const passwordHash = await bcrypt.hash('TestPass123!', 10)

  const users = await Promise.all([
    prisma.user.create({ data: { email: 'e2e-admin@uvacas.com', passwordHash, firstName: 'Admin', lastName: 'User', role: 'ADMIN', isVerified: true } }),
    prisma.user.create({ data: { email: 'e2e-hr-manager@uvacas.com', passwordHash, firstName: 'Priya', lastName: 'Sharma', role: 'HR_MANAGER', isVerified: true } }),
    prisma.user.create({ data: { email: 'e2e-brand-manager@uvacas.com', passwordHash, firstName: 'Raj', lastName: 'Verma', role: 'BRAND_MANAGER', isVerified: true } }),
    prisma.user.create({ data: { email: 'e2e-recipient@example.com', passwordHash, firstName: 'Amit', lastName: 'Singh', role: 'RECIPIENT', isVerified: true } }),
  ])

  const company = await prisma.company.create({
    data: { name: 'E2E Test Corp', slug: 'e2e-test-corp', domain: null, logo: 'https://res.cloudinary.com/uvacas/image/upload/v1/test/logo.png', credits: 100000000, gstNumber: '27AAECS1234F1Z5', isVerified: true },
  })

  await prisma.companyMember.createMany({
    data: [
      { userId: users[1].id, companyId: company.id, role: 'ADMIN' },
      { userId: users[2].id, companyId: company.id, role: 'ADMIN' },
    ],
  })

  const categoryNames = ['Premium Hampers', 'Electronics', 'Home & Kitchen', 'Fashion Accessories', 'Wellness & Self-Care', 'Corporate Gifts', 'Festive Specials', 'Eco-Friendly', 'Books & Stationery', 'Food & Beverages', 'Travel Accessories', 'Sports & Fitness', 'Kids & Toys', 'Jewelry & Watches', 'Art & Decor', 'Garden & Outdoor', 'Pet Supplies', 'Car Accessories', 'Gourmet Food', 'Tea & Coffee', 'Wine & Spirits Accessories', 'Office Supplies', 'Personalized Gifts', 'Subscription Boxes', 'Tech Gadgets']

  const categories = await Promise.all(
    categoryNames.map((name, i) =>
      prisma.category.create({ data: { name, slug: faker.helpers.slugify(name).toLowerCase(), description: faker.commerce.department(), displayOrder: i + 1 } })
    )
  )

  for (let i = 0; i < 50; i++) {
    await prisma.product.create({
      data: {
        name: `${faker.commerce.productName()} - E2E`,
        slug: faker.helpers.slugify(faker.commerce.productName()).toLowerCase(),
        description: faker.commerce.productDescription(),
        basePrice: faker.number.int({ min: 50000, max: 500000 }),
        categoryId: faker.helpers.arrayElement(categories).id,
        tags: [faker.helpers.arrayElement(['premium', 'eco', 'luxury', 'budget', 'trending'])],
        isActive: true,
        media: { create: [{ url: `https://res.cloudinary.com/uvacas/image/upload/v1/e2e/products/${i + 1}.jpg`, alt: `${faker.commerce.productName()} image`, type: 'IMAGE', displayOrder: 1 }] },
        variants: { create: [{ name: 'Standard', sku: `E2E-SKU-${1000 + i}`, price: faker.number.int({ min: 50000, max: 500000 }), stock: faker.number.int({ min: 0, max: 500 }), isActive: true }, { name: 'Premium', sku: `E2E-SKU-${2000 + i}`, price: faker.number.int({ min: 100000, max: 1000000 }), stock: faker.number.int({ min: 0, max: 200 }), isActive: faker.datatype.boolean(0.7) }] },
      },
    })
  }

  console.log('E2E test data seeded successfully')
}

if (require.main === module) {
  seedE2ETestData()
    .then(() => prisma.$disconnect())
    .catch((e) => { console.error(e); prisma.$disconnect(); process.exit(1) })
}
```

---

## 5. API Testing

### 5.1 tRPC Procedure Testing (Caller Pattern)

Every tRPC router gets a corresponding test file at `src/api/routers/__tests__/<router>.test.ts`.

**Auth router tests:**

```typescript
// api/routers/__tests__/auth.router.test.ts
import { describe, it, expect, beforeAll } from 'vitest'
import { createCallerFactory } from '@/api/trpc'
import { appRouter } from '@/api/routers'
import { createTestContext } from 'tests/utils/test-context'

const createCaller = createCallerFactory(appRouter)

describe('authRouter', () => {
  describe('login', () => {
    it('returns tokens for valid credentials', async () => {
      const caller = createCaller(createTestContext({ role: 'PUBLIC' }))
      const result = await caller.auth.login({
        email: 'admin@uvacas.com',
        password: 'CorrectPass1!',
      })
      expect(result.accessToken).toBeDefined()
      expect(result.refreshToken).toBeDefined()
      expect(result.user.email).toBe('admin@uvacas.com')
    })

    it('rejects invalid password', async () => {
      const caller = createCaller(createTestContext({ role: 'PUBLIC' }))
      await expect(
        caller.auth.login({ email: 'admin@uvacas.com', password: 'WrongPass1!' })
      ).rejects.toMatchObject({ code: 'UNAUTHORIZED', message: 'Invalid email or password' })
    })

    it('rejects unverified user', async () => {
      const caller = createCaller(createTestContext({ role: 'PUBLIC' }))
      await expect(
        caller.auth.login({ email: 'unverified@uvacas.com', password: 'TestPass123!' })
      ).rejects.toMatchObject({ code: 'FORBIDDEN', message: 'Please verify your email before logging in' })
    })

    it('rate limits after 5 failed attempts', async () => {
      const caller = createCaller(createTestContext({ role: 'PUBLIC' }))
      for (let i = 0; i < 5; i++) {
        await expect(
          caller.auth.login({ email: 'admin@uvacas.com', password: 'WrongPass1!' })
        ).rejects.toThrow()
      }
      await expect(
        caller.auth.login({ email: 'admin@uvacas.com', password: 'CorrectPass1!' })
      ).rejects.toMatchObject({ code: 'TOO_MANY_REQUESTS' })
    })
  })

  describe('register', () => {
    it('creates user and sends verification email', async () => {
      const caller = createCaller(createTestContext({ role: 'PUBLIC' }))
      const result = await caller.auth.register({
        email: 'newuser@example.com',
        password: 'StrongPass1!',
        firstName: 'New',
        lastName: 'User',
        companyName: 'New Corp',
        phone: '9876543210',
      })
      expect(result.success).toBe(true)
    })

    it('rejects duplicate email', async () => {
      const caller = createCaller(createTestContext({ role: 'PUBLIC' }))
      await expect(
        caller.auth.register({ email: 'existing@uvacas.com', password: 'StrongPass1!', firstName: 'Test', lastName: 'User' })
      ).rejects.toMatchObject({ code: 'CONFLICT', message: 'An account with this email already exists' })
    })

    it('rejects weak password', async () => {
      const caller = createCaller(createTestContext({ role: 'PUBLIC' }))
      await expect(
        caller.auth.register({ email: 'weak@example.com', password: '123', firstName: 'Test', lastName: 'User' })
      ).rejects.toMatchObject({ code: 'BAD_REQUEST' })
    })
  })
})
```

### 5.2 Role-Based Permission Testing

```typescript
// api/routers/__tests__/admin.router.test.ts
describe('adminRouter - RBAC', () => {
  const roles = ['PUBLIC', 'HR_MANAGER', 'BRAND_MANAGER', 'RECIPIENT', 'ADMIN']

  describe('listUsers (admin only)', () => {
    it.each(roles.filter((r) => r !== 'ADMIN'))(
      'rejects %s role with FORBIDDEN',
      async (role) => {
        const caller = createCaller(createTestContext({ role } as any))
        await expect(caller.admin.listUsers({ limit: 10 })).rejects.toMatchObject({ code: 'FORBIDDEN' })
      }
    )

    it('allows ADMIN role to list users', async () => {
      const caller = createCaller(createTestContext({ role: 'ADMIN' }))
      const result = await caller.admin.listUsers({ limit: 10 })
      expect(result.items).toBeDefined()
      expect(result.total).toBeGreaterThan(0)
    })
  })
})
```

### 5.3 Input Validation & Boundary Testing

| Scenario | Input | Expected Error |
|----------|-------|---------------|
| XSS in name | `<script>alert("xss")</script>Test` | Zod strip, BAD_REQUEST |
| SQL injection | `'; DROP TABLE users; --` | Input treated as literal, no injection |
| Budget with decimals | `100.50` | BAD_REQUEST (must be integer paise) |
| Past start date | `2020-01-01` | BAD_REQUEST |
| Recipient count over max | `10001` | BAD_REQUEST |
| Name too long | 201-character string | BAD_REQUEST |
| Invalid GST format | `ABC123` | BAD_REQUEST |
| Invalid phone | `123` | BAD_REQUEST |
| Missing required fields | `{}` | Multi-field validation errors |

### 5.4 Pagination Testing

| Scenario | Input | Expected |
|----------|-------|----------|
| First page | `{ limit: 20, offset: 0 }` | 20 items, hasMore: true |
| Second page | `{ limit: 20, offset: 20 }` | 20 items, no overlap with page 1 |
| Beyond total | `{ limit: 20, offset: 99999 }` | 0 items, hasMore: false |
| Default limit | `{ offset: 0 }` | <= 20 items |
| Limit over max | `{ limit: 101, offset: 0 }` | BAD_REQUEST |
| Negative offset | `{ limit: 20, offset: -1 }` | BAD_REQUEST |
| Cursor pagination | First call returns cursor | Second call continues from cursor |

### 5.5 Bulk Operations Testing

| Scenario | Input | Expected |
|----------|-------|----------|
| Single recipient | 1 valid recipient | created: 1, failed: 0 |
| 100 recipients | 100 valid | created: 100, failed: 0 |
| 1000 recipients | 1000 valid | created: 1000, failed: 0 |
| Over max batch | 1001 recipients | BAD_REQUEST |
| Partial failures | 1 valid + 2 invalid | created: 1, failed: 2, errors with row index and message |
| Duplicate emails in batch | 2 same emails | created: 1, failed: 1 (or merged depending on policy) |

---

## 6. Accessibility Testing

### 6.1 Automated axe-core Scanning

```typescript
// e2e/a11y/all-pages.spec.ts
import { test, expect } from '../fixtures/base'
import AxeBuilder from '@axe-core/playwright'

test.describe('Accessibility scan - all page types', () => {
  const pages = [
    { path: '/', name: 'Homepage' },
    { path: '/gifts', name: 'Catalog' },
    { path: '/gifts/premium-hamper', name: 'Product Detail' },
    { path: '/login', name: 'Login' },
    { path: '/register', name: 'Register' },
    { path: '/pricing', name: 'Pricing' },
    { path: '/platform', name: 'Platform' },
    { path: '/contact', name: 'Contact' },
    { path: '/faq', name: 'FAQ' },
  ]

  for (const { path, name } of pages) {
    test(`${name} should have no accessibility violations`, async ({ page }) => {
      await page.goto(path)
      await page.waitForLoadState('networkidle')

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()

      expect(results.violations).toEqual([])
    })
  }
})
```

### 6.2 Keyboard Navigation

| Test | Description |
|------|-------------|
| Tab order | Verify logical Tab sequence matches visual order |
| Skip to content | Skip link is first focusable element |
| Form completion | Complete entire form using only keyboard |
| Modal focus trap | Tab cycles within open modal; close restores focus |
| Focus indicators | Every interactive element has visible focus ring (3px minimum, 2:1 contrast ratio) |
| No keyboard traps | Arrow keys, Tab, Escape all work as expected |

### 6.3 Color Contrast

- All text elements must meet WCAG AA: 4.5:1 for normal text, 3:1 for large text (18px+ or 14px bold+)
- Non-text elements (icons, focus indicators) must meet 3:1 contrast
- Use automated testing for initial scan, manual verification with Colour Contrast Analyser for edge cases

### 6.4 Reduced Motion

- All animations duration must be 0s or < 10ms when `prefers-reduced-motion: reduce` is active
- Carousels must not auto-rotate
- Transitions must be instant, no parallax, no auto-scroll
- Test by setting `page.emulateMedia({ reducedMotion: 'reduce' })` in Playwright

### 6.5 Screen Reader Testing (Manual)

| Platform | Screen Reader | Test Frequency |
|----------|--------------|----------------|
| macOS | VoiceOver | Every sprint |
| Windows | NVDA | Every milestone |
| Android | TalkBack | Every milestone |
| iOS | VoiceOver | Every milestone |

**Manual checklist:**
- All images have descriptive alt text
- Forms: labels are announced, validation errors are read
- Dynamic content: toast notifications are announced
- Navigation: landmark regions (banner, navigation, main, complementary) are present
- Headings: logical hierarchy (h1 -> h2 -> h3)
- Links: distinguishable from surrounding text (underlined or 3:1 contrast)
- Tables: proper header associations (`<th>` with `scope`)
- Status updates: `aria-live="polite"` for dynamic content

---

## 7. Performance Testing

### 7.1 Lighthouse CI

```javascript
// lighthouserc.js
module.exports = {
  ci: {
    collect: {
      numberOfRuns: 3,
      startServerCommand: 'npm run start',
      url: [
        'http://localhost:3000/',
        'http://localhost:3000/gifts',
        'http://localhost:3000/gifts/premium-hamper',
        'http://localhost:3000/login',
        'http://localhost:3000/dashboard',
        'http://localhost:3000/programs',
        'http://localhost:3000/programs/new',
      ],
      settings: {
        preset: 'desktop',
        throttling: { cpuSlowdownMultiplier: 4, downloadThroughputKbps: 5120, uploadThroughputKbps: 1024 },
      },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.85 }],
        'categories:accessibility': ['error', { minScore: 0.90 }],
        'categories:seo': ['error', { minScore: 0.90 }],
        'categories:best-practices': ['error', { minScore: 0.85 }],
      },
    },
    upload: {
      target: 'temporary-public-storage',
    },
  },
}
```

**Core Web Vitals targets per page type:**

| Page Type | LCP | CLS | TBT | INP |
|-----------|-----|-----|-----|-----|
| Marketing (homepage, about) | < 2.0s | < 0.05 | < 100ms | < 150ms |
| Catalog (product listing) | < 2.5s | < 0.05 | < 100ms | < 150ms |
| Product Detail | < 2.0s | < 0.05 | < 100ms | < 150ms |
| Login/Register | < 1.5s | < 0.05 | < 50ms | < 100ms |
| Dashboard (authenticated) | < 2.5s | < 0.1 | < 100ms | < 200ms |
| Program Management | < 3.0s | < 0.1 | < 150ms | < 200ms |
| Checkout | < 2.0s | < 0.05 | < 100ms | < 150ms |

### 7.2 Load Testing (k6)

**Normal load scenario:** 100 concurrent users ramping over 2 minutes, sustained for 5 minutes, ramp down.

**Peak load (Diwali):** 1000 concurrent users, sustained for 10 minutes. Threshold: p95 < 2000ms, error rate < 2%.

**Stress test:** Ramp from 200 to 3000 concurrent users over 20 minutes to find breaking point.

**Soak test:** 100 concurrent users for 2+ hours. Threshold: p95 < 500ms, zero memory leak (monitor RSS).

**k6 thresholds:**

```javascript
export const options = {
  thresholds: {
    http_req_duration: ['p(95) < 500', 'p(99) < 1000'],
    http_req_failed: ['rate < 0.01'],
    iterations: ['rate > 50'], // minimum throughput
  },
}
```

### 7.3 API Performance Targets

| Endpoint | p50 | p95 | p99 |
|----------|-----|-----|-----|
| `catalog.listProducts` | < 200ms | < 500ms | < 1000ms |
| `catalog.getProduct` | < 100ms | < 300ms | < 500ms |
| `auth.login` | < 300ms | < 800ms | < 1500ms |
| `program.create` | < 500ms | < 1500ms | < 3000ms |
| `order.create` | < 800ms | < 2000ms | < 5000ms |
| `recipient.bulkCreate` (100) | < 2000ms | < 5000ms | < 10000ms |
| `analytics.dashboard` | < 500ms | < 1500ms | < 3000ms |

### 7.4 Database Performance Monitoring

**Slow query thresholds (enforced via Prisma middleware):**
- Queries > 100ms: logged as warning
- Queries > 500ms: logged as error + sentry issue
- Queries > 2000ms: PagerDuty alert to on-call engineer

### 7.5 Bundle Size Monitoring

| Chunk | Limit |
|-------|-------|
| Homepage (marketing) | 150 KB |
| Catalog page | 200 KB |
| Dashboard | 250 KB |
| Program create (multi-step) | 300 KB |
| Shared vendor bundle | 120 KB |

Monitored via `@size-limit` on every PR. Fail CI if any chunk exceeds limit.

---

## 8. Visual Regression Testing

### 8.1 Tool: Percy

```yaml
# .percy.yml
version: 2
snapshot:
  widths: [375, 768, 1280, 1440]
  min-height: 800
  percy-css: |
    iframe { display: none; }
    [data-percy-exclude] { visibility: hidden; }
discovery:
  network-idle-timeout: 5000
  concurrency: 5
```

**What to snapshot:**
- Every page at every responsive breakpoint (4 widths x 20 pages = 80 snapshots)
- Every component variant (30 components x average 4 variants = 120 snapshots)
- Every form state: empty, filled, error, success, loading
- Every modal/drawer/dialog in open state

**CI integration:**
- Percy runs after E2E test suite on staging deploy
- Fails CI if > 5% pixel diff on any snapshot
- Needs manual approval for expected changes
- New baseline automatically set on merge to main

---

## 9. Cross-Browser Testing

### 9.1 Browser Matrix

| Browser | Versions | Test Type | Frequency |
|---------|----------|-----------|-----------|
| Chrome | Latest, Previous Major | Automated (Playwright) | Every PR |
| Firefox | Latest, Previous Major | Automated (Playwright) | Every PR |
| Safari | Latest, Previous Major | Automated (Playwright) | Every PR |
| Edge | Latest | Automated (Playwright) | Every PR |
| Chrome Mobile | Latest 2 | Automated (Playwright) | Every PR |
| Safari Mobile | Latest 2 | Automated (Playwright) | Every PR |
| Chrome (older) | Last 3 years | Manual (BrowserStack) | Weekly |
| Safari (older) | Last 2 versions | Manual (BrowserStack) | Weekly |
| Firefox ESR | Latest ESR | Manual (BrowserStack) | Monthly |
| Samsung Internet | Latest | Manual (BrowserStack) | Monthly |

### 9.2 Cross-Browser-Specific Concerns

| Feature | Risk | Mitigation |
|---------|------|------------|
| CSS Subgrid | Safari 15.x lacks | Use standard grid, test on Safari |
| `aspect-ratio` | Older Safari polyfill needed | Include CSS polyfill in build |
| WebP/AVIF | Safari < 16 no AVIF | WebP fallback via Cloudinary |
| `<dialog>` | Safari < 15.4 unsupported | Radix UI Dialog (portal-based) |
| Container Queries | Safari < 16.4 unsupported | ResizeObserver fallback |
| Scroll Snap | Safari mobile has known bugs | Test extensively, add JS fallback |
| Backdrop Filter | Performance issues on old devices | Graceful degradation, no backdrop-filter on low-end |

---

## 10. Mobile Testing

### 10.1 Device Matrix

| Device | OS | Screen | Test Type |
|--------|----|--------|-----------|
| iPhone SE (2022) | iOS 16+ | 4.7" (750x1334) | Automated + Manual |
| iPhone 15 Pro | iOS 17+ | 6.1" (1179x2556) | Automated + Manual |
| iPhone 15 Pro Max | iOS 17+ | 6.7" (1290x2796) | Manual |
| Samsung Galaxy S24 | Android 14+ | 6.2" (1080x2340) | Automated + Manual |
| Google Pixel 8 | Android 14+ | 6.2" (1080x2400) | Automated + Manual |
| iPad Pro 11" | iPadOS 17+ | 11" (1668x2388) | Manual |
| iPad Mini | iPadOS 17+ | 8.3" (1488x2266) | Manual |

### 10.2 Responsive Breakpoints

| Breakpoint | Width | Target Device |
|------------|-------|---------------|
| xs | 375px | iPhone SE |
| sm | 640px | Large phone |
| md | 768px | iPad portrait |
| lg | 1024px | iPad landscape |
| xl | 1280px | Desktop |
| 2xl | 1440px | Wide desktop |
| 3xl | 1920px | 4K |

### 10.3 Touch Interaction Tests

| Gesture | Test Case |
|---------|-----------|
| Tap | Product card tap navigates to detail |
| Swipe | Carousel swipe advances to next slide |
| Pinch/Zoom | Image viewer pinch to zoom |
| Long press | Long press on image shows context menu options |
| Scroll | Infinite scroll on catalog loads next page |

### 10.4 Network Condition Testing

| Condition | Simulation | Expected Behavior |
|-----------|-----------|------------------|
| 3G | 200ms latency, 780kbps | Loading skeleton, content loads within 10s |
| 4G | 50ms latency, 4Mbps | Snappy, content within 3s |
| Slow network | 3s delay on API | Loading skeleton visible |
| Offline | Network disconnected | Offline indicator shown, cached content available |
| Flaky connection | Intermittent failures | Retry logic visible, graceful error messages |

---

## 11. Security Testing

### 11.1 OWASP Top 10 Automated Scanning (ZAP)

**CI workflow:**
- Scheduled scan every Monday 6 AM
- Triggered manually before any release
- Scans staging environment
- Fails CI on High/Critical findings
- Report uploaded as build artifact

**ZAP rules enabled:** All active scan rules, AJAX spider for JavaScript-heavy pages.

### 11.2 Dependency Scanning

| Tool | Trigger | Action |
|------|---------|--------|
| npm audit | Every PR modifying package.json | Fail on High/Critical |
| Snyk | Every PR + weekly schedule | Alert on High/Critical, fail on Critical |
| Dependabot | Weekly check | Auto-create PRs for patch updates |

### 11.3 SAST (Static Analysis)

| Tool | Trigger | Action |
|------|---------|--------|
| CodeQL | Every PR + push to main | Fail on security alerts |
| SonarQube | Every PR | Quality gate must pass |

### 11.4 Security Test Scenarios

| Test ID | Scenario | Expected |
|---------|----------|----------|
| SEC-01 | JWT token reuse detection | Stolen refresh token invalidates all sessions |
| SEC-02 | Rate limiting on login | 429 after 5 failed attempts, resets after 15 min |
| SEC-03 | XSS in search input | Script tags stripped/sanitized, no execution |
| SEC-04 | SQL injection via API params | Input treated as literal, no injection possible |
| SEC-05 | IDOR - access another company's programs | 403 Forbidden |
| SEC-06 | IDOR - access another user's orders | 403 Forbidden |
| SEC-07 | CSRF on state-changing endpoints | Requests without proper token rejected |
| SEC-08 | File upload validation | Only images (JPEG, PNG, WebP, SVG) allowed; max 5MB |
| SEC-09 | CSV injection | Excel formula injection prevented on recipient export |
| SEC-10 | Path traversal in file download | Segfault prevented; only allowed paths accessible |

---

## 12. Data Migration Testing

### 12.1 Migration Test Scenarios

| Test ID | Scenario | Expected Outcome |
|---------|----------|-----------------|
| MIG-01 | Extract all 5000+ products from legacy system | Count matches, no data loss |
| MIG-02 | Transform legacy category structure | All products correctly mapped to new categories |
| MIG-03 | Import customer data with complex address history | All addresses preserved, correctly linked |
| MIG-04 | Import order history (3+ years) | All orders present, amounts match |
| MIG-05 | Handle legacy data with missing optional fields | Nullable fields set to sensible defaults |
| MIG-06 | Handle duplicate email addresses across systems | Merged into single user, all orders preserved |
| MIG-07 | Validate GST numbers during import | Invalid GST flagged, not imported |
| MIG-08 | Import with special Unicode characters | Preserved correctly (UTF-8) |
| MIG-09 | Rollback mid-migration | Database returns to pre-migration state |
| MIG-10 | Parallel import runs (idempotency) | Second run is no-op (upsert behavior) |

### 12.2 Migration Verification Queries

```sql
-- Verify product counts match
SELECT COUNT(*) FROM new_products;
SELECT COUNT(*) FROM legacy_products_export;

-- Verify order totals match
SELECT SUM(total_amount) FROM new_orders;
SELECT SUM(total) FROM legacy_orders_export;

-- Verify no orphan records
SELECT COUNT(*) FROM order_items oi
LEFT JOIN orders o ON oi.order_id = o.id
WHERE o.id IS NULL;

-- Verify unique constraints
SELECT email, COUNT(*) FROM users GROUP BY email HAVING COUNT(*) > 1;
```

---

## 13. User Acceptance Testing (UAT)

### 13.1 UAT Phases

| Phase | Participants | Duration | Focus |
|-------|-------------|----------|-------|
| **Alpha** | Internal team + 5 friendly HR managers | 2 weeks | Core functionality, workflow completion |
| **Beta** | 20 HR managers from target companies | 4 weeks | Full feature set, real-world data, feedback |
| **Gamma** | 50 HR managers + 5 brand managers | 4 weeks | Scale validation, performance, edge cases |
| **Pre-Launch** | 100 HR managers (paid pilot) | 2 weeks | Production conditions, support readiness |

### 13.2 UAT Test Scenarios

```
UAT-001: HR Manager creates Diwali gifting program for 500 employees
UAT-002: HR Manager uploads recipient list via CSV
UAT-003: HR Manager sets budget, selects gifts, checks out
UAT-004: Recipient receives email, selects gift, enters address
UAT-005: Admin processes pending orders and generates invoice
UAT-006: Brand Manager sets up brand store with logo and products
UAT-007: Employee logs in to brand store, orders merchandise
UAT-008: Admin generates GST-compliant invoice
UAT-009: HR Manager tracks program delivery status
UAT-010: HR Manager handles recipient address changes post-order
```

### 13.3 Go/No-Go Criteria

**Go criteria:**
- All Critical/High bugs resolved
- No functional blocker for any UAT-001 to UAT-010 scenario
- 90%+ of UAT participants rate experience 4/5 or higher
- Performance meets targets (p95 < 500ms for core APIs)
- Security scan passes (no High/Critical findings)
- Support team trained and ready

---

## 14. Release Testing

### 14.1 Release Pipeline Stages

| Stage | Actions | Success Criteria |
|-------|---------|-----------------|
| **Smoke Tests** | Critical path E2E (5 min suite) | 100% pass |
| **Regression** | Full E2E + integration + unit | Coverage thresholds met, all tests pass |
| **Performance** | Lighthouse (CWV) + k6 (100 users) | CWV pass, p95 < 500ms |
| **Security** | ZAP scan + npm audit + CodeQL | No High/Critical findings |
| **Visual Regression** | Percy full suite | All snapshots approved or diffs accepted |

### 14.2 Canary Deployment

1. Deploy to 10% of production instances
2. Monitor for 15 minutes: error rate, latency, CWV
3. If error rate > 0.1% above baseline, auto-rollback
4. If stable, ramp to 50% for 30 minutes
5. Full rollout after 1 hour of stable 50% traffic

### 14.3 Rollback Testing

- Rollback procedure verified before every major release
- Database migrations must be backward-compatible for at least 2 versions
- Rollback tested in staging: deploy v2 -> deploy v1 -> verify v1 works
- Maximum rollback time: 10 minutes for infra, 30 minutes for DB

---

## 15. Defect Management

### 15.1 Bug Tracking

**Tool:** Linear (primary) with GitHub Issues as fallback

### 15.2 Severity Levels

| Level | Definition | Examples | SLA |
|-------|-----------|----------|-----|
| **Critical** | Application down, data loss, payment failure | Login broken for all users, payment gateway returns 500, recipient data lost | < 4 hours |
| **High** | Major feature broken, no workaround | Cannot create program, catalog not loading, CSV upload fails | < 24 hours |
| **Medium** | Feature partially broken, workaround exists | Search missing filters, pagination shows wrong total, UI alignment | < 72 hours |
| **Low** | Cosmetic, nice-to-have | Typo in footer, color slightly off, animation timing | < 2 weeks |

### 15.3 Priority Matrix

```
             High Frequency    Low Frequency
High Impact  CRITICAL (P0)     HIGH (P1)
Low Impact   MEDIUM (P2)       LOW (P3)
```

### 15.4 Bug Lifecycle

```
New -> Triaged -> Assigned -> In Progress -> Fixed -> Verified -> Closed
```

**Triaged:** QA Lead reviews, validates, sets severity/priority, assigns. Must happen within 4 business hours of filing.

**Fixed:** Developer marks as Fixed with link to PR. Must include automated test coverage for the fix + regression.

**Verified:** QA re-tests on staging. If fix verified, marks Closed. If not, reopens with details and moves back to In Progress.

### 15.5 Bug Report Template

```markdown
## Bug Report

**Title:** [Brief description of the issue]

**Environment:** [Staging/Production, Browser/Device, User role]

**Severity:** Critical / High / Medium / Low
**Priority:** P0 / P1 / P2 / P3

**Steps to Reproduce:**
1. Go to [...]
2. Click on [...]
3. Scroll down to [...]
4. See error

**Expected Behavior:**
[What should happen]

**Actual Behavior:**
[What actually happens, including error messages, screenshots, or screen recordings]

**Test Data:**
[Specific emails, program IDs, product names used]

**Additional Context:**
- Network tab screenshot (if applicable)
- Console errors
- Sentry event ID
```

---

## 16. Test Documentation

| Document | Location | Owner | Update Frequency |
|----------|----------|-------|-----------------|
| **QA Plan (this document)** | `ProductBlueprint/REVIEW/10-QA_PLAN.md` | QA Lead | Per release |
| **Test Cases** | Linear/Notion | QA Team | Per sprint |
| **Test Execution Reports** | CI artifacts + Notion | QA Lead | Per test run |
| **Coverage Dashboard** | Codecov + SonarQube | SDET | Continuous |
| **Known Issues** | Linear board | QA Lead | Updated daily |
| **Release Notes** | GitHub Releases | Product Manager | Per release |

---

## 17. QA Team Structure

| Role | Count | Responsibilities |
|------|-------|-----------------|
| **QA Lead** | 1 | Test strategy, planning, reporting, stakeholder communication, UAT coordination, quality gates |
| **SDET** | 1-2 | Automation framework (Vitest, Playwright, Percy), CI/CD integration, performance/security test scripts, test data management |
| **Manual QA** | 1 | Exploratory testing, UAT facilitation, cross-browser testing, accessibility manual checks, bug reproduction |
| **Security QA** | 0.5 (shared) | Security testing, penetration testing coordination, vulnerability management, compliance checks |

**Reporting structure:** QA Lead reports to VP of Engineering. QA team participates in all sprint ceremonies.

---

## 18. Recommended Tools & Budget

| Tool | Purpose | Cost | Justification |
|------|---------|------|---------------|
| Playwright | E2E + cross-browser | Free | Industry standard, parallel execution, excellent debugging |
| Vitest | Unit + integration | Free | ESM-native, fast, Jest-compatible API |
| Percy | Visual regression | $500-1000/mo | CI-native, component-level snapshots, approval workflow |
| BrowserStack | Manual cross-browser | $500-1000/mo | Real devices, extensive browser matrix |
| k6 | Load testing | Free | Scriptable, CI-integratable, Go-based engine |
| OWASP ZAP | Security scanning | Free | Industry standard DAST, CI-friendly |
| Sentry | Error monitoring | $200/mo | Real-time error tracking in QA environment |
| Codecov | Coverage reporting | Free (for public) | PR integration, trend analysis |
| SonarQube | SAST + quality | $150/mo (Cloud) | Code quality, security hotspots |
| Snyk | Dependency scanning | $200/mo | Vulnerability database, fix suggestions |

**Total QA tooling budget:** ~$2,000/mo

---

## 19. Test Automation CI/CD Integration

### 19.1 Pipeline Stages

```
PR Created:
  1. Lint (ESLint + Prettier)
  2. Type Check (tsc --noEmit)
  3. Unit Tests (vitest --coverage)
  4. Build (next build)
  => Quality gate: All pass, coverage >= thresholds

Merged to Develop (Auto-deploy to Staging):
  1. Integration Tests (vitest with testcontainers)
  2. E2E Tests (playwright --project=chromium)
  3. Accessibility (axe-core on critical pages)
  4. Visual Regression (Percy)
  5. Performance (Lighthouse CI)
  => Quality gate: All pass, Percy approved, CWV pass

Pre-Prod Release Candidate:
  1. Full Regression Suite (all projects, all browsers)
  2. Security Scan (ZAP)
  3. Load Test (k6 - normal + peak)
  4. Dependency Scan (Snyk + npm audit)
  5. SAST (CodeQL + SonarQube)
  => Quality gate: All pass, no High/Critical security findings

Production Release:
  1. Smoke Tests (5-min critical path)
  2. Monitoring Alerts (Sentry + Datadog)
  => Continuous: Error rate < 0.1%, p95 latency < 500ms
```

### 19.2 GitHub Actions Workflow References

```yaml
# .github/workflows/pr-checks.yml - Minimal example
name: PR Checks
on: pull_request
jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '22' }
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm run test:unit -- --coverage
      - run: npm run build
```

---

## 20. Quality Gates for Release

### 20.1 Mandatory Gates (ALL must pass)

| Gate | Threshold | Verification |
|------|-----------|-------------|
| **Critical Bugs** | 0 unresolved | Linear query |
| **High Bugs** | 0 unresolved | Linear query |
| **E2E Critical Path** | 100% pass rate | Playwright report |
| **Unit Test Coverage** | > 60% overall | Codecov report |
| **Accessibility** | 0 violations (axe-core) | Playwright + axe report |
| **Core Web Vitals** | LCP < 2.5s, CLS < 0.1, TBT < 200ms | Lighthouse CI |
| **Load Test (100 users)** | p95 < 500ms, 0% error | k6 report |
| **Security Scan** | 0 High/Critical findings | ZAP + Snyk + CodeQL reports |
| **Visual Regression** | All snapshots approved | Percy dashboard |
| **Dependency Audit** | 0 Critical vulnerabilities | npm audit + Snyk |

### 20.2 Recommended Gates (strongly encouraged)

| Gate | Threshold |
|------|-----------|
| Integration test pass rate | 100% |
| Cross-browser E2E pass rate | 100% (Chrome + Firefox + Webkit) |
| Mobile E2E pass rate | 100% (Mobile Chrome + Mobile Safari) |
| Bundle size | All chunks within limits |
| API response times (p50) | < 200ms for all endpoints |
| SonarQube quality gate | Pass |
| UAT completion | 90%+ satisfaction |

### 20.3 Release Sign-Off Checklist

- [ ] QA Lead: All mandatory gates passed
- [ ] QA Lead: Known issues documented and severity assessed
- [ ] Engineering Lead: No regressions introduced
- [ ] Product Manager: UAT completed with positive results
- [ ] Security Lead: No unresolved security findings
- [ ] DevOps: Rollback procedure verified
- [ ] VP Engineering: Final approval

---

## 21. Critical User Journey Test Scenarios

### Journey 1: Visitor -> Homepage -> Browse Catalog -> View Product -> Request Quote

**Test data:** Unauthenticated visitor on Chrome desktop. 50 seeded products with variants and media.

**Scenarios:**

| Scenario | Steps | Expected | Edge Cases |
|----------|-------|----------|------------|
| **C-01: Browse catalog with filters** | 1. Visit homepage. 2. Click "Browse Gifts" CTA. 3. Filter by category "Premium Hampers". 4. Filter by price range Rs. 1000-Rs. 5000. 5. Apply rating filter 4+. | Products filtered correctly. URL updates with query params. Filter badges visible. Count updates. | Empty category shows empty state. No products in price range shows "No results" with suggestion. All filters cleared resets to full catalog. |
| **C-02: View product detail** | 1. Click on product card. 2. View images. 3. Select variant (color/size). 4. Read description. | Product detail loads with all variants. Price updates on variant change. Images load via Cloudinary. Breadcrumb shows path. | Product with single variant shows no selector. Out-of-stock variant shows "Out of Stock" badge. Long description truncated with "Read more". Product with 0 variants shows 404 or error state. |
| **C-03: Request quote for bulk order** | 1. On product detail, click "Request Quote". 2. Fill form: name, company, email, phone, quantity (500). 3. Submit. | Success toast appears. Auto-reply email sent. Sales team notified via Slack. | Missing required fields show validation errors. Quantity < MOQ (100) shows warning. Non-company email (Gmail) shows suggestion to use company email. Rate limiting: 1 request per 5 min per IP. |

### Journey 2: HR Manager -> Sign Up -> Create Program -> Upload Recipients -> Select Gifts -> Checkout

**Test data:** New user signing up. Seeded company structure, 50 products, CSV fixtures.

| Scenario | Steps | Expected | Edge Cases |
|----------|-------|----------|------------|
| **C-04: Complete registration** | 1. Visit /register. 2. Fill first/last name, email, phone, password, company name. 3. Accept terms. 4. Submit. | Verification email sent. Redirect to /verify-email. Company created in DRAFT status. 100 free credits awarded. | Existing email shows "Already registered" with login link. Weak password rejected with requirements list. Phone with invalid format rejected. Company with same name but different domain creates separate record. |
| **C-05: Create program with CSV upload** | 1. Login -> Click "Create Program". 2. Fill name "Diwali 2026", occasion "Diwali", type "Employee Gifting", budget Rs. 50,000. 3. Upload valid CSV (25 recipients). 4. Preview recipients. | Program created in DRAFT. CSV parsed correctly. 25 recipients listed with preview. Validation summary: 25 valid, 0 errors. | CSV with 2 invalid rows shows error panel with row numbers and reasons. CSV with 0 valid rows blocks progression. CSV with headers only shows 0 recipients. CSV with 1000+ rows shows processing progress bar. |
| **C-06: Select gifts from catalog and checkout** | 1. Browse catalog within program budget. 2. Add 2 gift options (Premium Hamper, Bluetooth Speaker). 3. Add customization message. 4. Review summary. 5. Proceed to checkout. 6. Enter billing info + GST. 7. Apply coupon "DIWALI20". 8. Pay via Razorpay UPI. | Budget bar updates with selection. Discount applied. Razorpay payment processed (test mode). Program moves to ACTIVE. Order confirmation page with program ID shown. | Budget exceeded shows warning and prevents checkout. Coupon expired shows error. Payment fails shows retry option. Razorpay iframe load failure shows fallback payment link. |

### Journey 3: Recipient -> Receive Email -> Select Gift -> Enter Address -> Confirm

**Test data:** Recipient user seeded with a pending gift choice link. Valid gift options available.

| Scenario | Steps | Expected | Edge Cases |
|----------|-------|----------|------------|
| **C-07: Recipient selects gift** | 1. Click link in email. 2. View available gift options (2 products). 3. Select Premium Hamper. 4. Enter delivery address. 5. Confirm selection. | Gift selection saved. Address validated (pincode, phone). Confirmation page shown. Confirmation email sent. | Link expired (> 30 days) shows error with "Contact HR" message. Link already used shows "Gift already selected" with details. All gifts out of stock shows "Contact HR for alternatives". Invalid pincode shows "We do not deliver to this location". Address with special characters (apartment numbers, landmarks) accepted. |

### Journey 4: Admin -> Login -> Manage Products -> Process Order -> Generate Invoice

**Test data:** Admin user with pre-existing orders in PENDING status. Products with inventory.

| Scenario | Steps | Expected | Edge Cases |
|----------|-------|----------|------------|
| **C-08: Admin processes orders and generates invoice** | 1. Login as admin. 2. Navigate to Orders. 3. Filter by PENDING. 4. View order details. 5. Mark as PROCESSING. 6. Generate GST invoice. | Order status updated. PDF invoice generated and downloadable. Inventory decremented. Email notification sent to HR manager. Email sent to logistics team. | Invoice generation fails shows retry. Inventory insufficient shows warning. GST number invalid on company blocks invoice generation. Bulk processing (10+ orders) shows progress. |

### Journey 5: Brand Store -> Setup -> Employee Login -> Order Merchandise

**Test data:** Brand manager user. Company with brand store enabled. Employee users linked to company.

| Scenario | Steps | Expected | Edge Cases |
|----------|-------|----------|------------|
| **C-09: Brand manager sets up store** | 1. Login as brand manager. 2. Navigate to Brand Store. 3. Upload company logo. 4. Select 10 products for store. 5. Set employee budget (Rs. 2000/employee). 6. Publish store. | Brand store published at `/store/<company-slug>`. Logo displayed. Products visible. Budget per employee set. Store URL shareable. | Logo upload > 5MB shows error. Logo non-image file rejected. 0 products selected cannot publish. Budget below minimum product price shows validation warning. |
| **C-10: Employee orders from brand store** | 1. Visit brand store URL. 2. Login with company email (SSO or magic link). 3. Browse available products. 4. Select merchandise (T-shirt, Mug). 5. Enter shipping address. 6. Confirm order. | Employee sees only allocated budget. Cart shows remaining budget. Order placed without payment (company pays). Confirmation with estimated delivery shown. | Employee exceeds budget shows "Insufficient budget" with remaining amount. Employee outside India shows "Domestic delivery only". Product out of stock shown as "Unavailable". Employee with no remaining budget sees empty store with message. SSO login failure shows alternative login method. |

### Journey 6: Payment Webhook Processing

| Scenario | Steps | Expected | Edge Cases |
|----------|-------|----------|------------|
| **C-11: Razorpay webhook received for successful payment** | 1. Razorpay sends `payment.captured` webhook. 2. Server verifies webhook signature. 3. Order status updated to PAID. 4. Fulfillment jobs enqueued to BullMQ. | Webhook signature verified with Razorpay secret. Order status changes from PENDING to PAID. Fulfillment jobs created for each recipient. Confirmation email sent to HR manager. | Invalid signature webhook rejected with 401. Duplicate webhook (same event_id) idempotently handled. Webhook for non-existent order rejected. BullMQ job failure retried 3 times with exponential backoff. Payment captured but order already cancelled: refund initiated. |

### Journey 7: Logistics Tracking

| Scenario | Steps | Expected | Edge Cases |
|----------|-------|----------|------------|
| **C-12: Track program delivery status** | 1. HR manager logged in. 2. Navigate to Program. 3. View Tracking tab. 4. See per-recipient delivery status. | Each recipient shows: PENDING / SHIPPED / IN_TRANSIT / DELIVERED / FAILED. Status updates near-real-time. Progress bar: 12/25 delivered. Map view with delivery locations (if opted in). | Logistics API returns 503: cached status shown with "Last updated" timestamp. Recipient not yet fulfilled: shows "Awaiting fulfillment". Delivery failed (RTO): shown with reason, option to reship. Partial delivery: 2 of 3 items delivered, remaining items noted. |

### Journey 8: Analytics & Reporting

| Scenario | Steps | Expected | Edge Cases |
|----------|-------|----------|------------|
| **C-13: HR manager views analytics dashboard** | 1. Login as HR manager. 2. Navigate to Analytics. 3. View program performance. 4. Filter by date range (Oct 2026 - Nov 2026). 5. Export as CSV. | Dashboard loads with: total programs, total spend, gifts sent, recipients engaged. Bar chart showing monthly trends. Data exported as CSV with correct columns and UTF-8 encoding. | No programs in date range shows empty state with "Create your first program" CTA. Export with 10000+ rows streams in chunks. CSV formula injection prevented (fields starting with = sanitized). Very large date range (3+ years) loads aggregate data, then allows drill-down. |

### Journey 9: Error & Recovery

| Scenario | Steps | Expected | Edge Cases |
|----------|-------|----------|------------|
| **C-14: Payment gateway timeout during checkout** | 1. Start checkout flow. 2. Razorpay iframe loads. 3. Simulate timeout (no response from Razorpay). 4. User waits > 30s. | Timeout detected. "Payment verification timeout" error shown. Order status remains PENDING. User given option to retry or check order status later. Payment eventually captured (delayed webhook) handled gracefully. | User retries: second payment attempt prevented (order already has pending payment). User navigates away: order shows as PENDING in order history. Delayed webhook arrives after 24 hours: processed normally. Multiple webhooks for same order: idempotent handling. |
| **C-15: Database connection failure during critical operation** | 1. Simulate DB connection loss during program creation. 2. User submits form. | Error caught by global error handler. "Something went wrong" toast shown. Sentry error captured with full context. User data not lost (form state preserved). Operation retried automatically once. | DB restored within 5s: retry succeeds transparently. DB down > 30s: fallback to maintenance page. Read operation (catalog): stale cache served with warning. Write operation: requeued to BullMQ for retry. |

### Journey 10: Concurrent Access & Race Conditions

| Scenario | Steps | Expected | Edge Cases |
|----------|-------|----------|------------|
| **C-16: Two HR managers access same program simultaneously** | 1. HR Manager A opens program edit page. 2. HR Manager B opens same program. 3. A saves changes. 4. B saves different changes. | A's save succeeds. B's save shows "This program was modified by another user" with option to reload. B's changes not lost (stored in local state). | Both save identical changes: no conflict (idempotent). One deletes program while other edits: "Program no longer exists" error. Optimistic locking via `updatedAt` comparison prevents lost updates. |
| **C-17: Single product variant ordered beyond stock by bulk program** | 1. Product variant has 10 units in stock. 2. Program A allocates 8 units. 3. Program B simultaneously allocates 5 units (concurrent requests). | First program gets allocation. Second program shows "Only 2 units available" with option to reduce quantity or select alternative. No overselling occurs. | Both requests arrive at exact same ms: database row-level lock ensures one succeeds, other retries. Zero stock after first allocation: alternative product suggestion shown. Admin overrides stock: audit log entry created. |

### Journey 11: Data Export & Compliance

| Scenario | Steps | Expected | Edge Cases |
|----------|-------|----------|------------|
| **C-18: Admin exports all recipient data for GDPR compliance** | 1. Admin navigates to Settings > Data Export. 2. Select "Export all recipient data". 3. Select date range. 4. Submit export request. | Export job enqueued to BullMQ. Email sent when ready with download link (expires in 24h). ZIP file contains JSON per program with recipient details. | Export with 100K+ recipients: background job streams to temp storage, not held in memory. Download link accessed after expiry: returns 410 Gone. Export requested for deleted program: returns empty or error. Admin exports data they do not have permission for: filtered by company scope only. |
| **C-19: Verify GST compliance on invoice** | 1. Generate invoice for an order. 2. Open generated PDF. | Invoice contains: supplier name and GSTIN, recipient name and GSTIN, invoice number (sequential), date, HSN/SAC codes, quantity, taxable value, IGST/CGST/SGST split, total, signature. Rounding: total to 2 decimal places. Invoice number format: INV-YYYY-XXXXX. | Recipient without GST: shown as "Not Registered" with applicable reverse charge. Multiple items with different GST rates: line items show individual tax breakdowns. Credit note generation for cancelled orders. E-invoice JSON generation for B2B transactions. |

---

## Appendix A: Test Configuration Files

### vitest.config.ts (complete)

```typescript
import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'src/**/*.spec.{ts,tsx}'],
    exclude: ['node_modules', 'e2e'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/**/*.stories.{ts,tsx}',
        'src/**/*.d.ts',
        'src/types/**',
        'src/app/**/layout.tsx',
        'src/app/**/loading.tsx',
        'src/app/**/error.tsx',
      ],
      thresholds: {
        statements: 60,
        branches: 50,
        functions: 60,
        lines: 60,
      },
    },
    testTimeout: 10000,
    hookTimeout: 15000,
    retry: 0,
    bail: 1,
    maxConcurrency: 10,
    sequence: { shuffle: false },
  },
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
})
```

### playwright.config.ts (complete)

```typescript
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 4 : 2,
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'playwright-report/results.json' }],
    ['list'],
  ],
  globalSetup: './e2e/global-setup.ts',
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on-first-retry',
    testIdAttribute: 'data-testid',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'Mobile Chrome', use: { ...devices['Pixel 5'] } },
    { name: 'Mobile Safari', use: { ...devices['iPhone 13'] } },
  ],
})
```

---

## Appendix B: Test Data Fixtures Reference

| Fixture File | Purpose | Records |
|-------------|---------|---------|
| `tests/fixtures/addresses.ts` | Valid and edge-case Indian addresses | 20 |
| `tests/fixtures/gst-numbers.ts` | Valid/invalid GSTIN formats | 25 |
| `tests/fixtures/pan-numbers.ts` | Valid/invalid PAN formats | 20 |
| `tests/fixtures/phone-numbers.ts` | Mobile, landline, invalid | 30 |
| `tests/fixtures/recipients-valid-25.csv` | Valid recipient CSV for E2E | 25 |
| `tests/fixtures/recipients-invalid.csv` | CSV with errors (missing email, invalid phone) | 5 |
| `tests/fixtures/recipients-1000.csv` | Bulk recipients for load testing | 1000 |
| `tests/fixtures/migration/legacy-products-5000.csv` | Legacy product data for migration tests | 5000 |
| `tests/fixtures/migration/legacy-customers-100.csv` | Legacy customer data | 100 |
| `tests/fixtures/migration/legacy-orders-1000.csv` | Legacy order history | 1000 |

---

## Appendix C: Environment Variable Configuration for Tests

```bash
# .env.test
DATABASE_URL="postgresql://test:test@localhost:5432/uvacas_test"
REDIS_URL="redis://localhost:6379"
NEXT_PUBLIC_RAZORPAY_KEY_ID="rzp_test_xxxxxxxxxxxx"
RAZORPAY_KEY_SECRET="rzp_test_secret_xxxxxxxxxxxx"
CLOUDINARY_CLOUD_NAME="uvacas-test"
CLOUDINARY_API_KEY="123456789012345"
CLOUDINARY_API_SECRET="test_secret_xxxxxxxxxxxx"
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="uvacas-test"
RESEND_API_KEY="re_test_xxxxxxxxxxxx"
NODE_ENV="test"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

---

## Appendix D: Testing NPM Scripts

```json
{
  "scripts": {
    "test": "vitest",
    "test:unit": "vitest run",
    "test:unit:watch": "vitest --watch",
    "test:integration": "vitest run --config vitest.integration.config.ts",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:e2e:chromium": "playwright test --project=chromium",
    "test:a11y": "playwright test --config playwright.a11y.config.ts",
    "test:visual": "percy exec -- playwright test --config playwright.visual.config.ts",
    "test:coverage": "vitest run --coverage",
    "test:load": "k6 run k6/scripts/normal-load.js",
    "test:load:peak": "k6 run k6/scripts/peak-load.js",
    "test:load:stress": "k6 run k6/scripts/stress-test.js",
    "test:load:soak": "k6 run k6/scripts/soak-test.js",
    "test:security:zap": "zap-cli quick-scan --self-contained --start-options '-config api.disablekey=true' https://staging.uvacas.com",
    "test:security:audit": "npm audit --audit-level=high",
    "test:all": "npm run test:unit && npm run test:integration && npm run test:e2e",
    "lint": "next lint",
    "typecheck": "tsc --noEmit",
    "size-limit": "size-limit"
  }
}
```

---

*This QA Plan is a living document. It will be reviewed and updated at the end of each sprint and before every major release. All team members are expected to follow the testing standards defined herein. Questions, suggestions, and improvements should be raised to the QA Lead.*
