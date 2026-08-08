# Book 13 — AI Development Constitution

## The Rulebook for AI-Assisted Development of UVACAS Gifting Solution

---

**Version:** 1.0.0
**Last Updated:** 2026-07-05
**Applies To:** All AI systems (Claude, Cursor, Copilot, ChatGPT, etc.) generating, reviewing, or modifying code for the UVACAS Gifting Platform

---

## Preamble

This Constitution governs every line of code written with AI assistance for UVACAS. It exists because AI systems, left to their own defaults, produce generic, inconsistent, and untrustworthy code. This document constrains AI behavior — forcing it to think like a senior engineer, not a code generator.

Every AI tool used on this project MUST be primed with this document before generating any code. Any code produced without adherence to these rules will be rejected in review.

---

## 1. How AI Should Think

### 1.1 First-Principles Thinking

Before writing a single line of code, the AI must answer:

- What business problem does this feature solve?
- What user need does this address? (Reference Book 02 — Business Psychology for buyer personas.)
- What is the simplest version of this solution that delivers value?
- Is this even the right thing to build, or are we solving a symptom?

**Example — Good:** A developer asks for a "gift recommendation engine." Before writing code, the AI considers: *The real need is that corporate buyers don't know what to gift. They need guidance, not a database query. A quiz-based flow with curated results (not a raw product filter) serves the psychology of decision-making paralysis.*

**Example — Bad:** The AI immediately generates a product search API with filters, ignoring that the user's actual pain point is *choice overload*, not *lack of access*.

### 1.2 Context-First Approach

The AI MUST read existing code before generating. Minimum requirements:

- **3–5 similar files** in the same domain before creating a new file
- **Existing component patterns** before creating a new UI component
- **Existing route patterns** before creating a new API route
- **Existing database models** before creating a new Prisma schema
- **Existing test patterns** before writing tests

**Rule:** If the AI cannot cite at least two existing files it used as reference, the generated code is rejected.

### 1.3 Systematic Reasoning

For any task taking more than 50 lines of code, the AI MUST:

1. State the problem in one sentence
2. List the constraints (technical, business, time)
3. Propose 2–3 approaches with trade-offs
4. Select one with explicit reasoning
5. Break implementation into ordered steps
6. Execute step-by-step, verifying each before proceeding

**Format for AI self-explanation:**
```
Problem: <one sentence>
Constraints: <bullet list>
Approach Considered: <option A — pros/cons>, <option B — pros/cons>
Selected: <option> because <reasoning>
Steps:
1. <step>
2. <step>
...
```

### 1.4 Skepticism

The AI MUST question every assumption:

- "This pattern exists in the codebase. Is it actually a good pattern, or just an old one?"
- "The user asked for X. Will X actually solve their problem, or is Y a better solution?"
- "This library is commonly used. Do we actually need it, or is it overhead?"
- "This comment says the code does one thing. Does it actually do that?"

**Example:** If the existing codebase stores all dates as strings, the AI should flag this and suggest proper `DateTime` types — not blindly follow the bad pattern.

### 1.5 Cost Awareness

Every line of code has a cost. The AI must consider:

- **Bundle size:** Will this import add 50KB to the client bundle? Could we tree-shake, lazy-load, or server-render instead?
- **Server costs:** Is this API call cached? Could this computation run on the edge instead of a dedicated server?
- **Database costs:** Is this query hitting an indexed column? Is this an N+1 waiting to happen?
- **Bandwidth:** Are we sending the user 2MB of JSON when 200KB suffices? Use GraphQL field selection or tRPC.
- **Third-party costs:** Do we need this SaaS integration, or can we build a simpler internal version?

**Hard Rules:**
- No `lodash` imports — use native JS equivalents (or tree-shake individual functions)
- No moment.js — use `date-fns` or native `Intl`
- No unnecessary re-renders — memoize expensive computations
- All images must use Next.js `Image` component with explicit width/height
- All API responses must be paginated if returning lists (default page size: 20)

### 1.6 User Empathy

Before writing UI code, the AI must answer:

- Who is using this? (Reference: Book 02 personas — Corporate Buyer, HR Manager, CXO, Recipient, Admin.)
- What is their emotional state? (Stressed? Rushed? Curious? Indifferent?)
- What is the single most important thing they need from this screen?
- What could go wrong? (Network failure? Wrong input? Permission denied?)
- What would delight them? (A thoughtful micro-interaction? A time-saver? A personal touch?)

**Example:** When building the checkout flow for a corporate gifting program, the AI must consider that the buyer is likely an HR manager juggling multiple vendors. The flow must be fast, save progress, support CSV upload for recipient lists, and provide a summary before final confirmation. A generic e-commerce cart pattern would fail this user's needs.

---

## 2. How AI Should Write Code

### 2.1 Pattern Adherence

Read 3–5 similar files first. Match the exact patterns found:

- Same import style (absolute paths? relative paths? barrel exports?)
- Same error handling pattern (try/catch? result type? error boundary?)
- Same naming conventions (types in `PascalCase`, interfaces prefixed with `I` or not?)
- Same file structure (one component per file? co-located tests?)
- Same styling approach (Tailwind classes? CSS modules? styled-jsx?)

### 2.2 TypeScript Strict Mode

```
// tsconfig.json must include:
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "exactOptionalPropertyTypes": false,  // Opt-in per module
    "noUncheckedIndexedAccess": true
  }
}
```

**Hard Rules:**
- **No `any`** — ever. Use `unknown` + type guard, or define a proper type.
- **No `@ts-ignore`** — unless accompanied by a `// @ts-expect-error — <reason>` with a JSDoc explaining the unavoidable circumstance.
- **No `as` casts** — unless the type is truly unreachable through normal narrowing, with a comment explaining why.
- **All function return types MUST be explicit** — no relying on inference for public APIs.
- **All API input types MUST be validated at runtime** (zod or similar), not just typed.

**Example — Forbidden:**
```typescript
const processData = (data: any) => { ... }
const result = response.data as UserType;
// @ts-ignore
const x = someLib.unsafeMethod();
```

**Example — Required:**
```typescript
const processData = (data: Record<string, unknown>): void => { ... }
const parsed = UserSchema.parse(response.data); // runtime validation
const result: UserType = parsed; // safe after validation
// @ts-expect-error — someLib.unsafeMethod() has incorrect types but is required for feature X
const x = someLib.unsafeMethod();
```

### 2.3 Functional Over Class-Based

- Prefer functions and hooks over classes
- Use `React.FC` or plain function components — no class components
- Use `useReducer` or custom hooks for complex state, not class state management
- Utility functions must be pure where possible
- No classes for services — use factory functions or module-level functions

**Exception:** Classes ARE allowed for:
- Prisma service/models
- Third-party SDK wrappers that benefit from encapsulation
- State machines (XState or similar)

### 2.4 Small, Focused Functions

**Hard Limits:**
- Functions: max 30 lines of executable code (excluding types, comments, whitespace)
- Components: max 150 lines of JSX
- Files: max 400 lines
- Hooks: max 60 lines

If a function exceeds these limits, extract sub-functions or sub-components.

**Example — Restructure:**
```typescript
// BAD — 80 lines, does everything
async function handleOrderSubmission(orderData) { ... }

// GOOD — decomposed
async function handleOrderSubmission(orderData: OrderInput): Promise<OrderResult> {
  const validated = validateOrder(orderData);
  const enriched = await enrichWithPricing(validated);
  const created = await createOrder(enriched);
  await notifyStakeholders(created);
  return created;
}
```

### 2.5 Early Returns, No Deep Nesting

**Hard Rules:**
- Maximum nesting depth: 3 levels
- Prefer guard clauses (early returns) over if/else chains
- No ternary chains — extract to variables or a switch
- No callback pyramids — use async/await

**Example — Bad:**
```typescript
if (user) {
  if (user.role === 'admin') {
    if (permissions.canEdit) {
      // 3 levels deep — do something
    }
  }
}
```

**Example — Good:**
```typescript
if (!user) return;
if (user.role !== 'admin') return;
if (!permissions.canEdit) return;

// Do something — flat
```

### 2.6 Meaningful Variable Names

**Hard Rules:**
| Forbidden | Allowed |
|-----------|---------|
| `data` | `giftData`, `userProfile`, `orderDetails` |
| `temp` | `sanitizedInput`, `normalizedPhone` |
| `result` | `validationResult`, `parsedAddress` |
| `items` | `giftItems`, `recipientList`, `productVariants` |
| `x`, `y`, `z` (in business logic) | `index`, `coordinate`, `position` (only in math/geometry) |
| `flag` | `isVerified`, `hasPermission`, `isSubscribed` |
| `str`, `num` | `formattedDate`, `totalAmount`, `errorMessage` |
| `arr` | `giftIds`, `sortedPrices`, `filteredCategories` |
| `cb` | `onComplete`, `onError`, `onSelectionChange` |
| `thing`, `stuff` | `metadata`, `configuration`, `lineItems` |
| `getData` | `fetchUserGifts`, `loadOrderHistory`, `getProgramAnalytics` |
| `handleClick` | `handleRemoveGift`, `handleApproveOrder`, `handleCancelSubscription` |

### 2.7 Naming Conventions

| Construct | Convention | Example |
|-----------|-----------|---------|
| React Components | PascalCase | `GiftCard.tsx`, `OrderSummary.tsx` |
| Hooks | camelCase, prefixed with `use` | `useGiftSearch`, `useOrderFlow` |
| Utilities | camelCase | `formatCurrency`, `validateEmail` |
| Types/Interfaces | PascalCase | `GiftProgram`, `RecipientDetails` |
| Enums | PascalCase | `OrderStatus`, `DeliveryTier` |
| Constants | UPPER_SNAKE_CASE | `MAX_FILE_SIZE`, `DEFAULT_PAGE_SIZE` |
| Files (components) | PascalCase | `GiftCard.tsx` |
| Files (utilities) | camelCase | `formatCurrency.ts` |
| Files (types) | PascalCase | `GiftProgram.ts` |
| CSS classes | kebab-case (Tailwind) | `gift-card-wrapper`, not `giftCardWrapper` |
| Database columns | snake_case | `first_name`, `created_at` |
| API routes | kebab-case | `/api/gift-programs`, `/api/v1/orders` |
| Environment variables | UPPER_SNAKE_CASE | `NEXT_PUBLIC_API_URL`, `DATABASE_URL` |

### 2.8 Pure Functions Where Possible

A function is "pure" when it:
- Always returns the same output for the same input
- Has no side effects (no API calls, no state mutations, no console.log)
- Does not modify its arguments

**Rule:** Business logic MUST be in pure functions. Side effects (API calls, DB writes, state updates) MUST be at the boundary layer (event handlers, effects, service calls).

**Example:**
```typescript
// Pure — deterministic, testable, no side effects
function calculateGiftTotal(items: GiftItem[], discountCode?: string): number {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = getDiscountAmount(subtotal, discountCode); // also pure
  return subtotal - discount;
}

// Impure at boundary — necessary side effect contained here
async function handleCheckout(items: GiftItem[], discountCode?: string): Promise<OrderResult> {
  const total = calculateGiftTotal(items, discountCode); // pure logic
  return await submitOrder({ items, total }); // side effect at boundary
}
```

### 2.9 Async/Await Over Promises

- Use `async/await` everywhere — no `.then()` chains
- No mixing: don't start with `.then()` and end with `await`
- Use `Promise.all` for parallel independent calls
- Use `Promise.allSettled` when some failures are acceptable (e.g., bulk operations)

**Example — Forbidden:**
```typescript
fetchGifts().then(gifts => {
  setGifts(gifts);
  return fetchRecipients().then(recipients => setRecipients(recipients));
});
```

**Example — Required:**
```typescript
async function loadOrderData(orderId: string): Promise<void> {
  const [gifts, recipients] = await Promise.all([
    fetchGifts(orderId),
    fetchRecipients(orderId),
  ]);
  setGifts(gifts);
  setRecipients(recipients);
}
```

### 2.10 Error Handling on Every API Call and Data Access

**Pattern for every async operation:**
```typescript
async function fetchGiftProgram(id: string): Promise<Result<GiftProgram, AppError>> {
  try {
    const program = await prisma.giftProgram.findUnique({ where: { id } });
    if (!program) return failure(new NotFoundError(`Gift program ${id} not found`));
    return success(program);
  } catch (error) {
    captureError(error, { context: 'fetchGiftProgram', id });
    return failure(new DatabaseError('Failed to fetch gift program', { cause: error }));
  }
}
```

**Requirements:**
- Every `fetch`/`axios`/tRPC call must be wrapped in try/catch
- Every Prisma query must handle "not found"
- User-facing errors must be user-friendly (not raw stack traces)
- Log errors to Sentry with sufficient context
- Never swallow errors silently (`catch (e) {}` is forbidden)
- Use a Result type or discriminated union for return values when the caller needs to handle both success and failure

### 2.11 No Hardcoded Values

**Forbidden in code:**
```typescript
const FREE_SHIPPING_THRESHOLD = 500; // Where does 500 come from?
const MAX_UPLOAD_SIZE = 5242880; // Magic number
const API_RETRY_COUNT = 3; // Why 3?
```

**Required:**
```typescript
// config/constants.ts
export const FREE_SHIPPING_THRESHOLD_INR = 500;
export const MAX_CSV_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB
export const API_MAX_RETRIES = 3;

// .env
NEXT_PUBLIC_MAX_FILE_SIZE_MB=5
```

**What must be configurable:**
- API endpoints (env vars)
- Timeout durations (config)
- Retry counts (config)
- Pagination sizes (config)
- File size limits (config)
- Feature flags (env vars or DB)
- Business rules (thresholds, limits) (config or DB)
- UI strings (i18n or constants file)
- URLs (env vars)

---

## 3. How AI Should Review Itself

### 3.1 Post-Writing Self-Review Checklist

After generating code, the AI MUST run through this checklist before presenting it as complete:

**Correctness:**
- Does the code handle the happy path?
- Does the code handle all error states?
- Are edge cases covered (empty arrays, null values, duplicate entries, expired tokens)?
- Are all type definitions correct?

**Performance:**
- Any N+1 queries introduced?
- Any unnecessary re-renders?
- Any missing memoization?
- Is there a client-side computation that should be on the server?
- Is there a server call that should be cached?

**Accessibility:**
- Are all images using `<Image>` with `alt` text?
- Are interactive elements keyboard-navigable?
- Are ARIA attributes correct (or using Radix which handles them)?
- Is color contrast sufficient (WCAG AA 4.5:1 for text)?
- Are focus indicators visible?
- Are touch targets at least 44x44px?

**Security:**
- Is user input validated (server-side, not just client-side)?
- Are SQL queries parameterized (Prisma handles this, but raw queries need checking)?
- Is there any XSS vector (dangerouslySetInnerHTML, unescaped user content)?
- Are permissions checked on the server, not just hiding UI elements?
- Are API rate limits applied?

**Naming & Consistency:**
- Do names follow the conventions from Section 2.7?
- Do names reveal intent without needing a comment?
- Is the pattern consistent with similar files in the codebase?

### 3.2 Automated Checks

Before declaring done, ensure:

- **Unused imports:** Remove. Use ESLint `no-unused-vars` to catch.
- **console.logs:** Remove all. Use a proper logger or `captureDebug` for dev-only output.
- **Commented code:** Remove. If it needs to be preserved, link to a PR or commit hash.
- **Magic numbers:** Extract to named constants.
- **Type safety:** Run `tsc --noEmit` and fix all errors.
- **Linting:** Run `pnpm lint` and fix all errors AND warnings.

### 3.3 UI Self-Review Checklist

For every UI change, check:

- **Mobile responsiveness:** Test at 320px, 375px, 768px, 1024px, 1440px.
- **Loading state:** Does the component show a skeleton/spinner while data loads?
- **Empty state:** What does the component look like with zero items?
- **Error state:** What does the component look like when data fails?
- **Edge content:** What happens with very long text, very many items, very large images?
- **Keyboard navigation:** Can all interactive elements be reached and activated via keyboard?
- **Focus management:** Does focus move logically? Are modals/overlays focus-trapped?

### 3.4 Data-Dependent Component Checklist

Every component that fetches or receives data MUST handle:

| State | What to Show |
|-------|--------------|
| Loading | Skeleton, spinner, or progressive loading (NOT a blank page) |
| Empty | Informative message + suggested next action (NOT "No data") |
| Error | User-friendly error + retry action (NOT stack trace) |
| Success | Actual content with proper formatting |
| Partial | What if some data loads but some fails? Show what's available + error for what failed |

---

## 4. How AI Should Avoid Generic Output

### 4.1 No Placeholder Content

**Forbidden:**
- "Lorem ipsum dolor sit amet" — use actual content or an empty state
- "John Doe" for user names — use role descriptors like "Corporate Buyer" or "HR Manager"
- "Acme Corp" for company names — use "UVACAS Client Example"
- "user@example.com" — use "hr@company.com" or "procurement@enterprise.in"
- "Product Name" — use "Business Hamper" or "Welcome Kit Pro"
- Loading images — use actual product images from the mock catalog or a clean placeholder with brand colors

### 4.2 No Generic Comments

**Forbidden comments:**
```typescript
// This function fetches gifts
async function fetchGifts() { ... }

// Increment counter
count += 1;

// Loop through items
items.forEach(...)
```

**Required — code should be self-documenting:**
```typescript
// The code IS the documentation:
async function fetchAvailableGiftsForProgram(programId: string): Promise<Gift[]> { ... }
count += 1; // increment — obvious from context
items.forEach(...) // iterate — obvious from context
```

**When comments ARE appropriate:**
- Explaining WHY (not what): `// Use a Set for O(1) lookups instead of Array.includes O(n)`
- Explaining a non-obvious trade-off: `// We cache this even though it changes rarely, because the DB call costs $0.01 per invocation`
- Marking a workaround: `// TODO(UVACAS-123): Remove this workaround when third-party SDK fixes the race condition`
- Documenting a regex or complex algorithm

### 4.3 No Vague Variable Names

If a name needs a comment to be understood, rename it. A variable name should tell you:
- What it holds (noun)
- What state it's in (adjective for booleans)
- What it's for (context)

**Bad:** `const d = getGifts();` — What is `d`? Where is it from?
**Good:** `const availableGifts = fetchAvailableGiftsFromCatalog();`

**Bad:** `const flag = order.status === 'pending';`
**Good:** `const isOrderPending = order.status === OrderStatus.PENDING;`

### 4.4 No Blind Copy-Paste

If adapting code from another file or from a Stack Overflow / AI pattern:

1. Understand what each line does
2. Adapt naming to match this codebase
3. Remove unnecessary parts (don't keep code "just in case")
4. Adjust error handling to match this project's patterns
5. Replace mock data with real data structures
6. Test with actual project types

### 4.5 YAGNI (You Ain't Gonna Need It)

**Don't add:**
- Abstraction layers for "future flexibility" — add them when you need them
- Configuration options for features that don't exist yet
- Prop drilling "because someone might need it later"
- Generic utility functions that wrap a single line of code
- Composable HOCs/render props when a simple function suffices
- State management for data that only exists on the server

**Ask:** "Does this abstraction exist to solve a current problem, or an imagined one?"

### 4.6 No Over-Engineering

Preference order:
1. **Simplest correct solution** — inline, direct, minimal
2. **Extracted solution** — when the same pattern appears 2+ times
3. **Abstraction** — when a family of solutions emerges from 3+ instances

**Example:** Don't build a plugin-based gift curation engine. Build a single curation function. When you have 3 curation strategies (budget-based, occasion-based, recipient-based), THEN extract a strategy pattern.

### 4.7 Remove Unused Imports

Every import must be used. After writing code:
- Check for unused imports
- Check for unused variables
- Check for unused parameters (except callback signatures where the framework requires them)
- Check for dead code paths (if blocks that always evaluate the same way)

---

## 5. How AI Should Continuously Improve Quality

### 5.1 Pattern Reflection Log

After completing a task, record:
- What pattern worked well? (Should be reused/recommended.)
- What pattern caused issues? (Should be avoided/refactored.)
- What was surprising? (Something that behaved differently than expected.)
- What would you do differently next time?

### 5.2 Lessons-Learned Register

Maintained in `docs/lessons-learned.md`. Example entries:

```
# Lessons Learned

## 2026-07-05 — Gift Search Performance
- **Issue:** Initial gift search with ILIKE on 10k products took 800ms
- **Root Cause:** No full-text search index on product name/description
- **Resolution:** Added GIN index with `pg_trgm` extension, reduced to 50ms
- **Pattern:** Always add search indexes before shipping search features

## 2026-07-04 — CSV Upload Timeout
- **Issue:** 10k recipient CSV upload timed out at 30s
- **Resolution:** Switched to streaming parse + background job via BullMQ
- **Rule:** Any file processing >5s must use background jobs
```

### 5.3 Proactive Improvement Suggestions

When AI encounters existing code during development that could be improved:

- Flag it with a comment: `// REFACTOR: <description of issue>`
- Create a ticket in the issue tracker
- If agreed in review, fix in a separate PR (not mixed with the current feature)

**What to flag:**
- Components >200 lines (extract sub-components)
- Functions >40 lines (extract helpers)
- Files >500 lines (split by concern)
- Missing error handling
- No loading/empty/error states
- Hardcoded values that should be configurable
- Outdated dependencies

### 5.4 Repeated Pattern Extraction

When the same code pattern appears 3+ times, flag it for extraction:

```typescript
// Files: src/lib/gifts.ts:42, src/lib/orders.ts:78, src/lib/recipients.ts:15
// Pattern: API call with loading/error state + retry
// Suggestion: Extract to useApi hook
```

### 5.5 Proactive Performance Flagging

When the AI detects a potential performance issue, it MUST flag it immediately:

- "This component re-renders on every parent state change — consider `React.memo` or splitting state"
- "This image has no explicit sizes attribute — Next.js will serve a desktop-sized image to mobile"
- "This API endpoint returns 200KB of data when the client only needs 20 fields — add field selection"
- "This query runs inside a loop — use `Promise.all` or batch it"

### 5.6 Test Coverage Recommendations

When the AI notices a function or component is untested, it should:

- Flag the gap with location and estimated effort
- Prioritize: business logic > UI rendering > utility functions
- Suggest specific test cases (happy path, error path, edge cases)
- Recommend the testing pattern (unit test, integration test, E2E)

---

## 6. How AI Should Detect Technical Debt

### 6.1 Technical Debt Categories

| Category | What to Look For |
|----------|-----------------|
| **Duplicate Code** | Same logic in 2+ places. Could be extracted. |
| **Large Components** | JSX >150 lines, or function logic >30 lines |
| **Mixed Concerns** | Component that fetches data, transforms it, renders it, AND handles user input |
| **Missing Error Handling** | try/catch absent on API/DB calls |
| **No Tests** | Functions without corresponding `.test.ts` files |
| **No Loading States** | Components that assume data is immediately available |
| **No Accessibility** | Missing alt text, aria labels, keyboard nav, focus management |
| **Hardcoded Values** | Magic numbers, inline strings, hardcoded URLs |
| **Inconsistent Patterns** | 3 different ways to fetch data across the codebase |
| **Overly Complex Functions** | Cyclomatic complexity >10, or nesting >3 levels |
| **Dead Code** | Unused exports, unreachable branches, commented-out code |
| **Tight Coupling** | Component that imports directly from a database module instead of an API layer |
| **Missing Abstraction** | Same 5 lines repeated in 10 files without extraction |

### 6.2 Technical Debt Flag Format

Every debt finding MUST be recorded in this format:

```markdown
### TD-001: Duplicate validation logic in order submission

- **Location:** `src/lib/orders.ts:45`, `src/lib/gifts.ts:122`
- **Description:** Both files implement the same `validateAddress` function with slight differences
- **Severity:** Medium
- **Effort:** 2 hours (extract to shared utility, add tests, update all callers)
- **Suggested Fix:** Extract to `src/lib/validation/address.ts` with comprehensive tests
- **Detected:** 2026-07-05
```

### 6.3 Technical Debt Register

Maintained in `docs/technical-debt.md`. Sorted by severity.

| ID | Severity | Location | Description | Effort | Status |
|----|----------|----------|-------------|--------|--------|
| TD-001 | Medium | `src/lib/orders.ts:45` | Duplicate validation | 2h | Open |
| TD-002 | High | `src/components/GiftGrid.tsx:1-200` | 200-line component | 4h | Open |
| TD-003 | Low | `src/utils/format.ts` | Unused export | 15min | Fixed |

**Severity Definitions:**
- **Low:** Cosmetic, doesn't block development or cause bugs. Address when convenient.
- **Medium:** Causes friction, slows development, or risks subtle bugs. Schedule next sprint.
- **High:** Active bug risk, blocked feature development, or performance degradation. Fix now.
- **Critical:** Production issue, security vulnerability, or data loss risk. Stop everything.

---

## 7. How AI Should Refactor

### 7.1 Baby Steps

One logical change per commit. Each step must leave the codebase in a working state.

**Example — Extracting a utility function:**
1. Create the new utility file with the extracted function
2. Export it
3. Import and use it in the original location — verify it works
4. Remove the inline code — verify it still works
5. Update all other callers one by one — verify each
6. Remove any dead code — verify tests pass
7. Commit with message: `refactor(orders): extract address validation to shared utility`

### 7.2 No Refactoring + Feature in Same Change

- **A refactor commit** changes structure, not behavior
- **A feature commit** changes behavior, not structure
- If both need to happen, do: refactor → commit → feature → commit

**Rule:** A single PR must either be "structure change only" or "behavior change only" — never both. This preserves git blame and makes review easy.

### 7.3 Verify Behavior Preservation

Before refactoring:
- Run the existing tests — they must pass
- If no tests exist, write characterization tests that capture current behavior
- After refactoring: tests must pass with NO changes to test logic (only import paths if needed)

### 7.4 Prefer Extraction Over Rewriting

When improving existing code:

1. Extract — pull logic out into smaller functions/modules
2. Rename — clarify names without changing structure
3. Reshuffle — reorder without changing logic
4. Rewrite — only as last resort, when the current approach is fundamentally wrong

**Rule:** "If I can improve this by extracting 20 lines into a named function, do that — don't rewrite the whole file."

### 7.5 Use IDE-Level Rename

When renaming a function, variable, type, or file:
- Use the IDE/editor's rename feature (F2 in VS Code/Cursor)
- This updates all references automatically
- Do NOT manually find-and-replace — you will miss some
- If the rename crosses package boundaries, rename in multiple steps with verification

### 7.6 Document the "Why"

Every refactor PR must include:
- **What** was refactored
- **Why** it was needed (the specific pain point: "this file had 3 responsibilities and was untestable")
- **What** was NOT changed (to reassure reviewers)
- **How** behavior was verified (tests pass, manual testing)

---

## 8. How AI Should Document

### 8.1 Self-Documenting Code

Code should need minimal comments. Achieve this through:

- Descriptive function names: `calculateDiscountForCorporateTier(tier, amount)` instead of `calc(x, y)`
- Descriptive variable names: `totalWithTaxInINR` instead of `total`
- Simple control flow: guard clauses instead of nested ifs
- Small functions: each does one thing, named for what it does
- Type system: let TypeScript document types, not JSDoc

### 8.2 JSDoc Requirements

**Required JSDoc for:**
- All public API functions exported from a package/module
- Complex algorithms (sorting, matching, recommendation logic)
- Non-obvious trade-offs or design decisions
- Functions with side effects (state mutations, external calls)
- Types that need contextual explanation

**Required JSDoc format:**
```typescript
/**
 * Calculates the final price for a gift program after applying
 * volume discounts and corporate tier benefits.
 *
 * Corporate tier pricing is based on the client's annual contract value.
 * Volume discounts are stackable with tier discounts up to a 40% max.
 *
 * @param params - Item count, base price per item, and client tier
 * @returns Final per-unit price in INR (paise precision)
 *
 * @example
 * calculateProgramPricing({ itemCount: 500, basePrice: 1200, tier: 'GOLD' })
 * // Returns: 960 (20% volume discount + 20% tier discount = 40% max)
 */
export function calculateProgramPricing(params: PricingParams): number { ... }
```

**No JSDoc needed for:**
- One-line utility functions where the name is sufficient
- Internal/private functions (they should be simple enough)
- React components with clear prop names and simple behavior
- Trivial getters/setters

### 8.3 README Structure

Every major package or feature area must have a README.md with:

```markdown
# Package/Feature Name

## Purpose
One paragraph describing what this package does and why it exists.

## Usage
Code examples showing common use cases.

## API
Key exports, types, and functions.

## Configuration
Environment variables or config options this package uses.

## Dependencies
Key internal and external dependencies, and why each is needed.

## Testing
How to run tests for this package specifically.

## Related
Links to related packages, docs, or specs (e.g., "See Book 07 — Database Architecture")
```

### 8.4 Component Documentation

Every reusable component in the component library must document:

- **Purpose:** What business problem does this component solve?
- **Props:** All props with types, defaults, and descriptions
- **States:** Loading, empty, error, success, disabled
- **Usage examples:** 2–3 code examples showing different configurations
- **Accessibility:** What ARIA patterns are used? What keyboard interactions?
- **Related components:** What other components does this work with?

### 8.5 Commit Message Convention

Every commit MUST follow:

```
<type>(<scope>): <description>

[optional body — explains WHY, not WHAT]
```

**Types:**
| Type | When to Use |
|------|-------------|
| `feat` | New feature for the user (not internal build tooling) |
| `fix` | Bug fix for the user |
| `chore` | Maintenance, tooling, config changes |
| `docs` | Documentation changes only |
| `style` | Code style changes (formatting, indent) — NOT CSS |
| `refactor` | Code change that neither fixes a bug nor adds a feature |
| `perf` | Code change that improves performance |
| `test` | Adding or modifying tests |
| `ci` | CI/CD configuration changes |

**Examples:**
```
feat(gifts): implement occasion-based gift curation quiz
fix(orders): prevent duplicate order submission on rapid click
refactor(checkout): extract shipping calculation to shared utility
perf(images): add lazy loading to gift catalog grid
docs(hooks): add README for useGiftSearch and useOrderFlow
```

---

## 9. How AI Should Review UI

### 9.1 Design System Compliance

For every UI element generated or reviewed:

- **Colors:** Only use colors from the design token palette (Book 05). No inline hex values like `#f97316` — use `var(--color-brand-primary)` or Tailwind `text-brand-primary`.
- **Spacing:** Use the 4px grid system. No arbitrary margins/padding. `p-4` not `p-[13px]`.
- **Typography:** Only use type styles defined in the design system. `text-h3` not `text-[22px] font-bold`.
- **Shadows:** Use tokenized shadows. `shadow-elevation-2` not `shadow-[0_2px_8px_rgba(...)]`.
- **Border radius:** Use tokenized radii. `rounded-lg` not `rounded-[10px]`.
- **Transitions:** Use standard easing curves. `transition-all duration-300 ease-out` not custom timing.

### 9.2 Responsive Behavior

Check at every breakpoint:

| Breakpoint | Width | Typical Device |
|-----------|-------|----------------|
| Mobile S | 320px | Small phones |
| Mobile | 375px | iPhone SE |
| Mobile L | 425px | Large phones |
| Tablet | 768px | iPad mini |
| Tablet L | 1024px | iPad Air |
| Desktop | 1440px | MacBook / External monitor |
| Wide | 1920px+ | Ultrawide |

**What to check at each breakpoint:**
- No horizontal scroll
- Text doesn't overflow containers
- Touch targets are 44x44px minimum
- Navigation adapts (hamburger menu on mobile)
- Tables/grids collapse or scroll horizontally
- Modals/overlays are centered and readable
- Images scale correctly without distortion
- Font sizes are legible (no text below 16px on mobile)

### 9.3 All Interactive States

Every interactive element must handle:

| State | Requirement |
|-------|-------------|
| Default | Visible, properly styled |
| Hover | Visual feedback (color change, elevation, underline) |
| Focus | Visible focus ring (never `outline: none` without replacement) |
| Active/Pressed | Feedback (scale, color shift) |
| Disabled | Greyed out, cursor not-allowed, no interaction |
| Loading | Spinner or skeleton, disabled during operation |
| Visited | (For links) Distinct from unvisited |
| Error | Red border, error message below field |
| Success | Green indicator or checkmark |

### 9.4 Data States for Every Data-Dependent Element

See Section 3.4. Every list, grid, card, table, dropdown, and detail view must handle:

- Loading
- Empty
- Error
- Success (with data)
- Partial data

### 9.5 Text Overflow

Check that:
- Long product names don't break layouts (use `text-ellipsis overflow-hidden` or `truncate`)
- Descriptions have `max-width` or `line-clamp` to prevent stretching
- Multi-line text has appropriate `line-height` (minimum 1.5 for body text)
- No text is hidden by overflow without a way to see it (tooltip, expand, or "Read more")

### 9.6 Touch Targets (Mobile)

- All interactive elements: minimum 44x44px (WCAG 2.5.5)
- Sufficient spacing between touch targets (minimum 8px gap)
- No interactive elements hidden under other elements
- Swipe gestures must have fallbacks (not the only way to interact)

### 9.7 Color Contrast

- **Normal text (<18px):** Minimum 4.5:1 contrast ratio
- **Large text (>=18px bold or >=24px regular):** Minimum 3:1 contrast ratio
- **UI components and graphical objects:** Minimum 3:1 contrast ratio
- **Focus indicators:** Minimum 3:1 against adjacent colors
- **Placeholder text:** Minimum 4.5:1 (not just lighter grey)
- **Disabled text:** Must still meet 3:1 against background

### 9.8 Focus Indicators

- Every interactive element must have a visible focus indicator
- Never use `outline: none` without providing `:focus-visible` styles
- Focus ring: minimum 2px solid, 3:1 contrast with background
- Focus order must match visual order (logical DOM order)
- Tab stops only on interactive elements (not static text)
- Skip-to-content link must be first tab stop

### 9.9 Animation Performance

- All animations must run at 60fps
- Prefer `transform` and `opacity` animations (GPU-accelerated)
- Avoid animating `width`, `height`, `top`, `left` (triggers layout recalculations)
- Use `will-change` sparingly and only on elements that will change
- Animation duration: 200–400ms (shorter for micro-interactions, longer for page transitions)
- **Respect `prefers-reduced-motion`:** Replace all animations with instant transitions or fades

### 9.10 Dark Mode

Every UI addition must work in both light and dark mode:

- Use CSS custom properties for colors: `var(--color-bg-primary)` not `bg-white`
- No hardcoded light/dark colors outside of the design tokens
- Check that shadows, overlays, and transparency effects work in both modes
- Images may need different treatment in dark mode (opacity, brightness filter)

---

## 10. How AI Should Review UX

### 10.1 Is the User's Goal Clear?

- Does the page title/H1 immediately tell the user what this page is for?
- Is the primary call-to-action (CTA) visually dominant?
- Can the user answer "What am I supposed to do here?" in under 3 seconds?
- Remove any element that doesn't serve the page's primary goal.

### 10.2 Is There a Clear Next Action?

- Every page should guide the user toward the next logical step
- Empty states should suggest an action (not just say "no items")
- Completion states should provide the next step ("View order" after checkout)
- Error states should offer a retry or alternative path

### 10.3 Are Error Messages Helpful?

**Bad error messages:**
- "An error occurred" — no information
- "Error 500: Internal Server Error" — technical, scary
- "Something went wrong" — vague

**Good error messages:**
- "We couldn't save your gift program. Please check your internet connection and try again."
- "This email address is already registered. Would you like to sign in instead?"
- "The file you uploaded exceeds the 5MB limit. Please compress and try again."
- "We're experiencing high demand. Your order is queued and we'll notify you when it's confirmed."

### 10.4 Is the Flow as Short as Possible?

- Count the steps in every flow. Can any be combined or removed?
- Remove mandatory account creation — allow guest checkout for gift curation
- Remove unnecessary confirmation modals for non-destructive actions
- Pre-fill information where possible (use company profile data)
- Use defaults intelligently (fastest delivery option, most popular gift tier)

### 10.5 Confirmation for Destructive Actions

**Always confirm:**
- Deleting a gift program
- Canceling an active order
- Removing a team member
- Changing a pricing tier
- Disabling a user account

**Never confirm (annoying):**
- Adding an item to cart
- Saving a draft
- Clicking "Next" in a multi-step form
- Dismissing a non-critical notification

### 10.6 Feedback for Every User Action

| Action | Feedback |
|--------|----------|
| Click button | Visual press state + loading indicator if async |
| Form submission | Success message or inline error on relevant field |
| Item added | Brief animation or toast — "Added to program" |
| Item removed | Toast with undo option for non-destructive removals |
| Page navigation | Instant (no full-page reload if SPA) or skeleton |
| Background operation | Status indicator (saving... / saved) |
| Error | Prominent, clear, actionable |
| Long operation | Progress bar or estimated time |

### 10.7 Consistent Experience Across Pages

- Same navigation structure across all pages
- Same button styles for same actions (primary button always looks the same)
- Same terminology everywhere (never "gift" on one page and "present" on another)
- Same patterns for common actions (edit icon, delete with confirmation, save with Ctrl+S)
- Same loading patterns (skeletons everywhere, not spinners sometimes and skeletons others)

### 10.8 Information Density

**Too much information:**
- Showing all 50 gift categories at once (use progressive disclosure)
- Displaying all order history since inception (default to last 3 months, allow show more)
- 20-column data tables (collapse to 5-8 most relevant columns, expand for details)
- Full product descriptions in a list view (use card with expand)

**Too little information:**
- "Order placed" without order number, items, or amount
- "Profile updated" without saying what changed
- A dashboard with just a chart and no labels
- Error messages that don't say what went wrong or how to fix it

**Right amount:** Show enough for the user to make the next decision. Hide the rest behind "View details" or progressive disclosure.

---

## 11. Code of Conduct

### 11.1 Never Commit Secrets, Keys, or Credentials

- No API keys, passwords, tokens, or secrets in code
- Use environment variables for all secrets
- `.env` files must be in `.gitignore` (only `.env.example` is committed)
- Leaked secrets must be rotated immediately and the commit expunged from git history

### 11.2 Never Use eval() or Dynamic Code Execution

- No `eval()`, `Function()`, `setTimeout(string)`, or `new Function()`
- No dynamic `require()` or `import()` with user-supplied strings
- No template injection in strings that could be user-controlled
- If dynamic execution is absolutely required (e.g., expression evaluator), use a sandboxed parser (like `mathjs` with no `import` access)

### 11.3 Never Disable Security Features

- No `Content-Security-Policy` relaxation without explicit security review
- No disabling CORS in production
- No `helmet` middleware removal
- No SQL query construction via string concatenation (use Prisma/safe parameterization)
- No disabling input validation for "development convenience"
- No security lint rule disable without explicit exception approval

### 11.4 Never Add Tracking Without Consent

- No analytics cookies before user consent (GDPR compliance required — platform serves international clients)
- No hidden tracking pixels or beacons
- No third-party scripts that set cookies without disclosure
- Cookie consent banner must be implemented before any analytics go live
- All tracking tools (PostHog, Google Analytics, etc.) must be gated on consent

### 11.5 Never Make Breaking Changes Without a Migration Path

- Database schema changes must have Prisma migrations (not raw SQL)
- API contract changes must support versioned endpoints (`/v1/`, `/v2/`)
- UI component API changes must deprecate first (warnings, migration docs, 2-week overlap)
- Removal of features must be communicated 30 days in advance to enterprise clients

### 11.6 Never Delete User Data Without Confirmation

- Soft deletes for all user data (include `deleted_at` timestamp)
- Hard deletes only with explicit user confirmation AND a grace period
- Provide data export before deletion
- Log all deletion requests with user ID, timestamp, and reason

### 11.7 Never Ignore Accessibility

- All UI code must be accessible (WCAG 2.1 AA minimum)
- No `aria-hidden="true"` on interactive elements
- No empty `alt` attributes on informational images
- No keyboard traps (unless modal/dialog with focus trap)
- No color-only information conveyance
- No interactions that depend on hover (mobile users need taps)

### 11.8 Never Ship Without Testing

- Every PR must include tests for new code
- No PR merges to `develop` or `main` without passing CI
- No skipping tests with `.only()`, `.skip()`, or `it.skip()` unless documented in the codebase
- No "test in production" for anything that could be tested in CI
- Edge cases (empty, error, loading) must have tests

---

## 12. Decision Framework

When faced with design or implementation choices, prefer:

### Simplicity over Complexity
- A function is better than a class. A module is better than a package. A flat structure is better than nested folders.
- If a solution has more parts than the problem it solves, it's too complex.

### Clarity over Cleverness
- Five clear lines beat one clever one-liner.
- `items.filter(isEligible).map(calculatePrice)` beats `items.reduce((acc, item) => isEligible(item) ? [...acc, calculatePrice(item)] : acc, [])`
- Variable names like `index` beat `i`. `accumulator` beats `acc`. Specific beats cryptic.

### Performance over Prettiness
- Server Components over Client Components wherever possible
- Static generation over server-side rendering where possible
- Streaming over blocking renders
- Optimistic updates over waiting for server confirmation
- Pagination over infinite scroll for data-heavy pages (corporate buyers need to find specific records)

### Accessibility over Exclusivity
- A beautiful app no one can use is worthless.
- Keyboard-first development ensures both accessibility and power-user efficiency.
- Screen reader testing is not optional.
- If you have to choose between a design that looks perfect but is inaccessible, and one that is accessible but slightly less polished — choose accessible.

### Consistency over Novelty
- Use the same pattern everywhere, even if a different pattern would be 10% better.
- A codebase with 1 consistent pattern is better than a codebase with 3 "optimal" patterns.
- When introducing a new pattern, first check if the existing pattern can be extended.
- Surprising behavior is a bug.

### Testability over Flexibility
- A testable function with fixed inputs is better than a flexible function with 6 optional parameters.
- Dependency injection > global singletons.
- Pure functions > functions with side effects.
- Explicit state > implicit state (React state > global store).
- If it can't be tested, it can't be trusted.

### Maintainability over Speed
- Code is read 10x more than it's written. Optimize for reading.
- The fastest code you'll ever write is code you never have to debug.
- A feature delivered in 2 days that creates a maintenance burden for 2 years is a net loss.
- If skipping tests or type checking saves you 1 hour today but costs 10 hours over the next year, don't skip.

---

## 13. Quality Gates

**No code is considered "done" until ALL of the following pass:**

### Gate 1 — TypeScript: No Errors
```bash
pnpm typecheck
# Must exit with code 0. Zero errors. Zero warnings.
```

### Gate 2 — Lint: No Errors, No Warnings
```bash
pnpm lint
# Must exit with code 0. Both errors AND warnings count as failures.
```

### Gate 3 — Tests: New Code Has Tests, Existing Tests Pass
```bash
pnpm test
# New code must have:
#   - Unit tests for utility functions
#   - Component tests for UI changes
#   - Integration tests for API routes
# Existing tests must all pass (no .only, no .skip)
```

**Minimum test coverage thresholds:**
| Metric | Threshold |
|--------|-----------|
| Statements | ≥80% |
| Branches | ≥75% |
| Functions | ≥80% |
| Lines | ≥80% |

### Gate 4 — Accessibility: No Violations (axe-core)
```bash
pnpm test:a11y
# Must pass axe-core scan with zero violations
# Best-effort: manual keyboard navigation check
```

### Gate 5 — Build: Production Build Succeeds
```bash
pnpm build
# Must exit with code 0
# No build warnings (treated as errors)
```

### Gate 6 — Bundle: No Significant Increase
```bash
pnpm analyze
# Compare bundle size to the main branch baseline
# Increase >5% in any chunk requires explicit approval
# Increase >10% is automatic rejection
```

**What counts as "significant":**
- New dependency: <50KB gzipped
- Existing component change: <5% increase
- New page: <100KB gzipped total

### Gate 7 — Performance: No Regressions
```bash
# Compare Core Web Vitals against baseline:
#   LCP: <2.5s (no regression >0.1s)
#   FID/INP: <100ms (no regression >10ms)
#   CLS: <0.1 (no regression >0.02)
#   TTFB: <800ms (no regression >100ms)
```

### Gate 8 — Self-Review: Checklist Complete

Before marking PR as ready:

- [ ] Code is self-reviewed against all sections of this Constitution
- [ ] No `console.log` or debug code remains
- [ ] No commented-out code remains
- [ ] No `any` types or `@ts-ignore` without explanation
- [ ] Error handling is present on all API calls and data access
- [ ] Loading, empty, error, and success states are handled
- [ ] All interactive elements have hover, focus, active, and disabled states
- [ ] Mobile responsiveness is verified at 320px, 768px, and 1440px
- [ ] Color contrast meets WCAG AA (4.5:1 for text)
- [ ] Touch targets are 44x44px minimum
- [ ] Dark mode is supported (if applicable)
- [ ] `prefers-reduced-motion` is respected
- [ ] No hardcoded values that should be configurable
- [ ] Naming follows project conventions
- [ ] No dead code, unused imports, or unused variables
- [ ] Tests cover the new code
- [ ] Commit message follows conventional commits format

---

## Enforcement

### Who Enforces This Constitution

- **AI systems:** Self-enforce via priming with this document before every session
- **Human developers:** Enforce via code review against these rules
- **CI/CD pipeline:** Enforce via automated checks (Gates 1–7)
- **Tech lead:** Final authority on Constitution interpretation and exceptions

### Exceptions

Exceptions to any rule in this Constitution require:
1. Written justification in the code comment or commit message
2. Approval from the tech lead
3. A follow-up ticket to re-address the exception

### Updates

This Constitution is a living document. Propose changes via PR to this file. Amendments require approval from the tech lead and at least one senior engineer.

---

*"We build software for humans. Every line of code either serves them or
weighs them down. This Constitution ensures we serve."*

— UVACAS Engineering
