# AI Constitution V3

## UVACAS Gifting Solution — Code Quality Rules, Review Standards, Enforcement

---

**Version:** 3.0.0
**Status:** FINAL

---

## 1. Overview

This document defines the rules, standards, and enforcement mechanisms for ALL code written in the UVACAS platform — whether by humans or AI coding assistants. Every rule is enforced in CI (not aspirational).

### Enforcement Mechanisms
1. **CI Pipeline Gates** — Block merge if rules are violated
2. **Pre-commit Hooks (Husky + lint-staged)** — Block commit if rules violated
3. **AI Assistant Instructions** — Cursor rules / Copilot instructions file
4. **Code Review Checklist** — Mandatory PR template

---

## 2. Code Quality Gates (CI-Enforced)

### Gate 1: TypeScript Compilation
```bash
# CI Step
tsc --noEmit --strict
# Fails if: any 'any' type, strict mode violation, or type error
```

### Gate 2: Linting
```bash
# CI Step
next lint --max-warnings 0
# Fails if: any ESLint warning or error
```

### Gate 3: Testing
```bash
# CI Step
vitest run --coverage
# Fails if: coverage below thresholds (statements 80%, branches 75%, functions 80%, lines 80%)
```

### Gate 4: Build
```bash
# CI Step
next build
# Fails if: build fails, bundle size exceeds budget
```

### Gate 5: Bundle Size
```bash
# CI Step
npx bundlesize
# Fails if: main JS bundle > 120KB gzipped, CSS > 30KB gzipped
```

### Gate 6: Accessibility
```bash
# CI Step (Playwright)
npx playwright test --grep @a11y
# Fails if: any WCAG AA violation
```

---

## 3. TypeScript Rules (Strict Mode)

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "exactOptionalPropertyTypes": false,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "isolatedModules": true
  }
}
```

### Additional Rules
- No `any` types — use `unknown` and narrow
- No `// @ts-ignore` — use `// @ts-expect-error` with reason comment
- No `as` type assertions without comment explaining why
- Function return types must be explicit (except simple event handlers)
- Enums are `const enum` or string union types

---

## 4. React/Next.js Rules

```javascript
// ESLint configuration
{
  "rules": {
    "react/jsx-no-target-blank": "error",
    "react/jsx-key": ["error", { "checkFragmentShorthand": true, "checkKeyMustBeforeSpread": true }],
    "react/jsx-no-useless-fragment": "error",
    "react/self-closing-comp": "error",
    "react-hooks/rules-of-hooks": "error",
    "react-hooks/exhaustive-deps": "warn",
    "@next/next/no-html-link-for-pages": "error",
    "@next/next/no-img-element": "error",
    "@next/next/no-sync-scripts": "error",
    "@next/next/google-font-display": "error",
    "@next/next/inline-script-id": "error",
    "@next/next/no-css-tags": "error",
    "@next/next/no-before-interactive-script-outside-document": "error",
    "@next/next/no-head-element": "error"
  }
}
```

---

## 5. AI Coding Assistant Instructions

### For Cursor / Copilot
```markdown
You are coding for UVACAS, a corporate gifting platform.

CONSTRAINTS:
- TypeScript strict mode — no `any` types
- Use `unknown` and narrow instead of `any`
- Named exports preferred (no `export default`)
- React 19 — `forwardRef` is deprecated, use `ref` as prop
- Server Components by default; `'use client'` only when necessary
- Every interactive component must have `aria-*` attributes
- No `useEffect` for data fetching (use TanStack Query)
- No `useState` for URL state (use `useSearchParams`)
- No `console.log` — use `logger.info`/`warn`/`error`
- Tests required for all business logic (co-located `.test.ts`)
- No barrel files at `components/ui/` level
- All functions must have explicit return types
```

---

## 6. Pull Request Review Checklist

```markdown
## PR Review Checklist

### Functional
- [ ] Does the code do what it claims to do?
- [ ] Are edge cases handled (empty state, error state, loading state)?
- [ ] Are there any race conditions?

### Code Quality
- [ ] No `any` types
- [ ] No `console.log`, `debugger`, or commented code
- [ ] Functions < 50 lines (ideally < 30)
- [ ] Components < 300 lines (ideally < 150)
- [ ] Meaningful variable/function names
- [ ] No dead code or unused imports

### Security
- [ ] Input validated on all user inputs (Zod schema)
- [ ] No secrets or keys in code
- [ ] CSRF protection on mutations
- [ ] Rate limiting on new endpoints
- [ ] Auth check on protected routes

### Performance
- [ ] Bundle size impact < 10KB (or approved)
- [ ] No render-blocking resources added
- [ ] Images optimized (WebP, srcset, lazy loading)
- [ ] Server Components preferred over Client Components

### Accessibility
- [ ] Keyboard navigable
- [ ] Focus indicators visible
- [ ] ARIA labels on interactive elements
- [ ] Color contrast WCAG AA verified

### Testing
- [ ] Unit tests for business logic
- [ ] Integration tests for API endpoints
- [ ] Component tests for interactive UI
- [ ] E2E tests for critical user journeys

### Documentation
- [ ] API changes documented
- [ ] Environment variables documented
- [ ] Complex logic has inline comments
```

---

## 7. Technical Debt Detection

```typescript
// Auto-detected in CI:
// 1. Todo comments: grep for TODO, FIXME, HACK, XXX
// 2. Duplicate code: > 10 lines identical across files
// 3. Large functions: > 50 lines
// 4. Large components: > 300 lines
// 5. Deep nesting: > 4 levels of indentation
// 6. Complex conditions: > 3 boolean operators in one expression
// 7. Too many props: > 7 props on a component
// 8. Missing tests: files with business logic but no .test.ts file
```

---

## 8. Decision Framework

When facing ambiguous decisions during implementation, prioritize in this order:

1. **User Experience** — Does this make the user's life easier?
2. **Security** — Does this introduce a vulnerability?
3. **Performance** — Does this make the page slower?
4. **Maintainability** — Will the next developer understand this?
5. **Time to Ship** — Can we ship a simpler version first?

If you cannot decide between two approaches, choose the one that:
- Produces less code
- Has better test coverage
- Is easier to revert
