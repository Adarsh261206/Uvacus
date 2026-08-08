# FEATURE RFCS — Engineering Design Documents

## Enterprise Product Review Board — Phase 11

---

## RFC-001: Program Creation Wizard

### Problem
Corporate gifting programs involve multiple steps: defining the program, uploading recipients, selecting gifts, customizing branding, setting budget, and launching. Without guided flow, users abandon mid-process. Current competitors (TapWell) use quote-based systems — no self-service.

### Goals
- Enable HR managers to create a complete gifting program in under 15 minutes
- Reduce abandonment rate during program creation to < 20%
- Support 100-10,000 recipients per program
- Provide clear progress visibility (step X of Y)

### Non-Goals
- Not a full e-commerce checkout (single gift vs. program)
- Not replacing existing quote-based flow initially (hybrid mode)
- Not supporting recurring programs in MVP (Phase 2)

### Architecture

**Frontend:**
- Multi-step form using React Hook Form + Zod
- Steps: Details → Recipients → Gifts → Customization → Review → Launch
- URL-based state (each step has unique URL for deep linking / refresh recovery)
- Progress bar with step navigation (clicking back preserves state)
- Auto-save to local storage (crash recovery)

**Backend:**
- Program Draft entity (temporary, expires in 7 days)
- CreateProgramAction — writes program + recipients + gift selections in single transaction
- BulkRecipientImportAction — CSV validation and parsing via BullMQ (async for > 1000 recipients)
- ProgramCreated event → triggers notification, inventory reservation, budget check

### Database
- `Program` table with status: draft, pending_approval, approved, active, completed, cancelled
- `ProgramDraft` JSONB column for in-progress state (or separate table)
- `ProgramRecipient` with import batch ID for tracking

### API
```
POST /api/programs/draft — Create draft
PUT /api/programs/draft/:id — Update step
POST /api/programs/draft/:id/recipients/import — CSV upload
POST /api/programs/draft/:id/launch — Convert to active program
GET /api/programs/:id — Full program detail with progress
```

### UI (Key Screens)

**Step 1: Program Details**
```
[Program Name] _________________________
[Occasion] ▼ [Diwali, Holi, Welcome, Anniversary, Client Appreciation, Custom]
[Number of Recipients] [___]
[Desired Delivery Date] [📅]
[Total Budget] [₹____]
```

**Step 2: Recipients**
```
Two options: [Upload CSV] [Manual Entry]
CSV template download link
Drag-and-drop zone
Preview table after upload (first 10 rows)
Validation errors: row 5: invalid email, row 12: missing city
```

**Step 3: Gift Selection**
```
Split view: Catalog (left) → Selected gifts (right)
Filter: by budget, category, occasion, for whom
Gift card shows: image, name, price range, min QTY
"Add to program" button → selected list
Per-gift quantity input
"Auto-assign: Best fit per recipient" toggle (Phase 2)
```

**Step 4: Customization**
```
Logo upload → preview on packaging
Color theme selection (3 presets)
Gift message template: "Dear {{name}}, ..."
Preview mockup (real-time)
```

**Step 5: Review & Launch**
```
Summary card: # recipients, gift selected, total cost, per-person cost
Budget vs. actual indicator (green/yellow/red)
"Send for Approval" or "Launch Now" buttons
```

### Edge Cases
- Session timeout during multi-step — auto-save to draft
- CSV with 10,000 recipients — async processing with progress bar
- Budget exceeded — show warning, allow override with approval
- Some recipients in different countries — split shipping logic
- Gift goes out of stock mid-program — notification + alternative suggestion

### Security
- Draft accessible only by creator and company admins
- Recipient data encrypted at rest (PII)
- CSV upload validated for injection attacks
- Budget approval limits enforced server-side

### Performance
- Recipient import: stream CSV processing, 10K recipients < 30 seconds
- Gift selection: lazy load catalog in background
- Mockup generation: cache for repeated logo/theme combinations
- API response < 200ms for step transitions

### Testing
- Unit: all form validation schemas
- Integration: complete 6-step flow with mocked Prisma
- E2E: create program from CSV upload to launch
- Load: 100 concurrent program creations

### Rollout Plan
- MVP: Basic 5-step wizard (without auto-assign)
- Phase 2: CSV import, approval workflow
- Phase 3: Program templates, recurring programs

---

## RFC-002: Choice-Based Gifting System

### Problem
HR managers struggle to select a single gift for all employees — tastes differ. Recipient surveys show 73% higher satisfaction when they can choose their own gift. Loop & Tie proved this model globally; no Indian competitor offers it.

### Goals
- Allow recipients to choose from curated gift options
- Increase recipient satisfaction score to 4.5/5+
- Reduce HR manager's decision anxiety
- Support budgets per recipient tier

### Non-Goals
- Not a full marketplace (recipient chooses from curated set, not entire catalog)
- Not supporting multiple choice rounds (Phase 2)

### Architecture

**Frontend (Recipient Experience):**
- Branded landing page: `gift.uvacas.com/[company]/[program-id]`
- Recipient enters unique code (from email/SMS) to access
- Gallery view of 3-7 curated gift options
- Each option shows: image, description, price (informational), "Select This Gift" button
- Post-selection: address form → gift message → confirmation
- "Send Thank You" note to giver

**Backend:**
- ProgramGiftChoice entity (program_id, recipient_id, gift_options JSONB, selected_option, selected_at)
- ChoiceWindow logic: opens on program launch, closes on deadline
- Auto-assign for recipients who don't choose (default gift)
- SendReminderAction — BullMQ cron for unselected recipients

### Database
- Add `choice_window_open` and `choice_window_close` to Program
- `ProgramRecipient` gets: choice_token (unique), selected_product_id, selected_variant_id, selected_at
- `ProgramGift` becomes: program_id, product_id, quantity, is_optional (recipient can choose)

### API
```
POST /api/choice/:token — Recipient logs in via token
GET /api/choice/:token/options — Get curated gift options
POST /api/choice/:token/select — Select a gift
POST /api/choice/:token/address — Submit delivery address
GET /api/choice/:token/thank-you — Confirmation page
```

### UI (Recipient Flow)

**Step 1: Welcome**
```
You've been gifted by [Company Name]!
Choose the gift that suits you best.
[View Options →]
```

**Step 2: Gift Selection**
```
Card Grid (2-col mobile, 3-col desktop):
┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│   [Image]   │  │   [Image]   │  │   [Image]   │
│             │  │             │  │             │
│ Option A    │  │ Option B    │  │ Option C    │
│ ₹1,200      │  │ ₹950        │  │ ₹1,400      │
│ [Select]    │  │ [Select]    │  │ [Select]    │
└─────────────┘  └─────────────┘  └─────────────┘
```

**Step 3: Address**
```
Where should we deliver?
Name: ______________
Phone: _____________
Address: ___________
City: ______________
Pincode: ___________
```

**Step 4: Thank You**
```
You've selected: [Option A]
Expected delivery by: [Date]
Tracking will be sent to [email/phone]
[Send Thank You to My Employer →]
```

### Edge Cases
- All options out of stock — emergency pool
- Recipient doesn't choose by deadline — auto-assign default
- Recipient entered wrong address — change window (24hrs)
- Budget per recipient differs by tier — filter options accordingly
- Multiple recipients with same delivery address — group shipping optimization

### Security
- Choice tokens: 256-bit random, single-use, expiry 30 days
- Token in URL — ensure it's not logged (no PII in URLs)
- Rate limit: 5 attempts per token (address correction attempts)
- PII collection: minimal, encrypted, retention policy displayed

### Performance
- Gallery load: lazy load images, preload next
- Address validation: India Post API integration
- Token lookup: indexed for fast access (< 10ms)

### Testing
- E2E: complete recipient journey (token → choose → address → confirm)
- Load: 10,000 concurrent recipients in choice window
- Security: token brute force, URL sharing, replay attacks

### Rollout Plan
- MVP: Basic choice flow (fixed options, manual token generation)
- Phase 2: Auto-assign, reminders, group shipping
- Phase 3: Recipient preference learning, AI-assisted curation

---

## RFC-003: Brand Store (White-Label Storefront)

### Problem
Enterprise clients want a branded company store where employees can order merchandise on-demand. Mandaala and TapWell offer this — UVACAS needs it for enterprise deals.

### Goals
- Allow enterprise clients to launch a branded store in < 1 hour
- Support 50-500 products per store
- Employee self-service ordering with budget limits
- Automated fulfillment and analytics

### Non-Goals
- Not a full e-commerce platform (limited to company merchandise)
- Not supporting payment collection from employees initially (company pays)

### Architecture

**Frontend:**
- Store URL: `store.uvacas.com/[company-slug]`
- Company-branded header, colors, logo
- Product catalog with search and filters
- Employee login via email domain or SSO
- Per-employee budget dashboard
- Cart and checkout
- Order history

**Backend:**
- BrandStore entity with theme JSONB (colors, logo, fonts)
- BrandStoreProduct — curated subset of main catalog
- EmployeeBudget — annual/quarterly allocation
- BrandStoreOrder — simplified order flow
- AutoFulfillmentAction — batch orders weekly or at threshold

### Database
- `BrandStore` (id, company_id, slug, name, theme JSONB, is_active)
- `BrandStoreProduct` (id, store_id, product_id, custom_price, is_visible, sort_order)
- `BrandStoreOrder` — simplified: stores employee_id, items, total, status
- `EmployeeBudget` — employee_id, period, allocated, spent, remaining

### API
```
GET /api/stores/:slug — Storefront data (public)
POST /api/stores/:slug/orders — Place order (authenticated employee)
GET /api/stores/:slug/orders/:id — Order status
GET /api/stores/:slug/budget — My budget dashboard
```

### UI (Storefront)

**Store Home:**
```
[Company Logo]  Welcome to [Company] Swag Store
┌──────────────────────────────────────────┐
│  Your Balance: ₹2,500 / ₹5,000 (quarter) │
├──────────────────────────────────────────┤
│  [Product Grid with "Order" buttons]      │
│  Filter by: Category | Size | Price       │
└──────────────────────────────────────────┘
```

### Edge Cases
- Employee exceeds budget — alert, manager approval option
- Out of stock — "Notify me when available"
- Store goes inactive — redirect to main site
- Multiple ship-to addresses for remote employees
- SSO integration — only company email domain allowed

### Security
- Email domain verification for employee access
- Budget enforcement server-side (client-side is FYI only)
- Store admin can suspend individual employee access
- Order limits per day/week to prevent abuse

### Performance
- Storefront cached on CDN (ISR revalidation)
- Budget queries cached in Redis (TTL 5 min)
- Order processing batched to reduce per-order overhead

### Rollout Plan
- MVP: Basic store with manual employee setup, fixed product selection
- Phase 2: SSO integration, budget rollover, approval workflows
- Phase 3: Employee payment option, gift card integration

---

## RFC-004: Curation Engine (AI-Powered Recommendations)

### Problem
HR managers face choice paralysis with 3,000+ products. Most competitors offer search/filter — none offer intelligent curation. This is UVACAS's core differentiation.

### Goals
- Reduce gift selection time from 30 min to < 5 min
- Increase average order value through relevant upselling
- Learn from every interaction to improve recommendations

### Non-Goals
- Not a full ML model initially (Phase 1 = rule-based, Phase 2 = ML)
- Not personalizing per recipient (Phase 3)

### Architecture

**Phase 1 — Rule-Based (MVP):**
- Occasion + Budget + Recipient Count → Filtered product list
- Manual curation tags by UVACAS team (seasonal picks, bestsellers, trending)
- Simple match rules: `occasion:diwali AND budget:500-1000 → 10 curated options`
- Bestseller and trending signals from order data

**Phase 2 — ML-Enhanced (Post-MVP):**
- Collaborative filtering: "Companies similar to yours ordered X"
- Contextual bandits: A/B test gift options, learn which converts
- Purchase history: "Your company ordered X last time — try Y this time"
- Embedding-based similarity: product → similar products

**Phase 3 — Personalization:**
- Recipient-level: "Employees in tech roles prefer gadgets"
- Seasonal trends: "This Diwali, eco-friendly hampers are trending"
- Predictive: "Your program will likely need X gifts — we've pre-curated"

### Database
- `ProductTag` — manual curation tags
- `ProductView` — product view tracking
- `CollectionRule` — rule definitions (occasion + budget → products)
- `EventLog` — all interactions for ML training data

### API
```
POST /api/curation/quiz — Answer 4 questions → curated list
POST /api/curation/recommend — Product context → related items
GET /api/curation/trending — Trending products aggregate
POST /api/curation/feedback — "Not right" → feedback signal
```

### UI

**Curation Quiz:**
```
What occasion? [Diwali ▼]
Who's receiving? [Employees ▼]
Budget per gift? [₹500-₹1,000 ▼]
How many? [500 ▼]

[Curate My Collection →]
```

**Results Page:**
```
We recommend these 12 gifts for your Diwali program.
[Product Grid with "Why this fits" callout per card]
"85% of HR teams chose this for 500+ employee programs"
[View Entire Collection] [Refine Results]
```

### Edge Cases
- No products match rules → fallback to category-based
- New occasion not in system → manual override request
- Trends with insufficient data → conservative defaults
- Budget mismatch → suggest nearest budget bracket

### Performance
- Rule matching: in-memory cache, < 50ms
- Product list: paginated, lazy load images
- Feedback collection: fire-and-forget (non-blocking)

### Testing
- Unit: rule engine logic (100+ test cases for rule combinations)
- Integration: quiz → curated list → budget compliance verified
- A/B test: curated vs. non-curated conversion rates

### Rollout Plan
- MVP: Basic rule-based curation, manual curation tags
- Phase 2: Collaborative filtering, trend detection
- Phase 3: Personalization, predictive curation

---

## RFC-005: Multi-Recipient Order & Bulk Checkout

### Problem
B2B gifting requires ordering for hundreds/thousands of recipients at once. Sending each as a separate order is operationally impossible. CorporateGift.com has multi-recipient checkout — UVACAS needs this from day one.

### Goals
- Support 1-10,000 recipients in a single order
- Validate all addresses before charging
- Provide per-recipient tracking
- Handle mixed products (different gifts for different recipients)

### Non-Goals
- Not supporting per-recipient payment splitting (one PO covers all)
- Not supporting real-time inventory per recipient city (Phase 2)

### Architecture

**Frontend (Bulk Checkout):**
- Recipient list upload (CSV, copy-paste, manual entry)
- Column mapping after upload (name, email, phone, address, city, gift_choice)
- Validation errors displayed inline with row number
- Summary: X recipients, Y unique gifts, Z total cost, W cities
- "Ship to all" / "Ship individually" toggle

**Backend:**
- BulkOrder entity (links to Program or standalone)
- RecipientBatch — group of recipients for async validation
- AddressValidationAction — validates all addresses in parallel
- OrderOptimizer — groups recipients by gift/city for logistics
- BulkOrderSplit — splits into individual shipments for warehouse

### Database
- `BulkOrder` — parent entity for bulk orders
- `BulkOrderItem` — product + quantity per bulk order
- `BulkOrderRecipient` — recipient details + assigned product
- `BulkOrderBatch` — processing batch for async validation

### API
```
POST /api/bulk/validate — Validate recipient list (async)
GET /api/bulk/validate/:batch — Validation results
POST /api/bulk/order — Place bulk order
GET /api/bulk/order/:id — Bulk order status
GET /api/bulk/order/:id/recipients — Per-recipient status
```

### Edge Cases
- CSV encoding issues (UTF-8 BOM, Excel-exported weirdness)
- Duplicate recipients (same email in list)
- Invalid pincodes — flag for correction
- Addresses in different countries — separate logistics
- Some recipients with expired tokens from choice gifting
- Partial validation pass — allow proceeding with warnings

### Performance
- 10,000 recipient validation: < 60 seconds (parallel processing)
- Address validation: batch via India Post API
- Order creation: single transaction for bulk header, batched for recipients
- Tracking: per-recipient tracking via logistics API

### Security
- CSV upload: strip macros, limit file size (10MB), scan for injection
- Recipient PII: encrypted at rest, access-limited
- Bulk download: rate-limited, logged

### Testing
- Load: 10,000 recipient CSV validation and order creation
- Edge cases: empty file, malformed CSV, all invalid addresses
- E2E: upload, validate, fix errors, complete order

### Rollout Plan
- MVP: CSV upload, address validation, single-gift bulk orders
- Phase 2: Multi-gift per recipient, mixed gift options
- Phase 3: Real-time inventory allocation by region

---

## Additional RFCs (Summary)

Each additional major feature follows the same structure. For brevity, these are summarized:

### RFC-006: Gifting Automation Engine
**Purpose:** Auto-trigger gifts on lifecycle events (birthday, anniversary, deal close)
**Key approach:** Rule engine + HRIS sync + BullMQ cron
**Priority:** Phase 2

### RFC-007: Program Analytics & ROI Dashboard
**Purpose:** Show HR teams the impact of their gifting programs
**Key metrics:** Delivery rate, satisfaction score, cost per recipient, engagement lift
**Priority:** Phase 2

### RFC-008: Integrations Hub
**Purpose:** Connect with HRIS (HiBob, BambooHR), CRM (Salesforce, HubSpot), Payment (Razorpay)
**Key approach:** Adapter pattern with encrypted credentials, webhook sync
**Priority:** Phase 3

### RFC-009: Recipient Feedback & Thank-You System
**Purpose:** Close the loop — giver knows gift was received and appreciated
**Key flow:** QR code on packaging → feedback page → notify giver
**Priority:** Phase 1 (differentiator)

### RFC-010: Express/Urgent Gifting Flow
**Purpose:** Admin/Meera persona needs a gift delivered in 24-48 hours
**Key approach:** Dedicated "Ready to Ship" section, pre-stocked inventory in metro cities, premium shipping
**Priority:** Phase 1

---

*These RFCS provide the engineering foundation for each major feature. Every RFC follows the same structure: Problem → Goals → Non-Goals → Architecture → Database → API → UI → Edge Cases → Security → Performance → Testing → Rollout Plan. Each represents a discrete, testable, and deployable unit of value.*
