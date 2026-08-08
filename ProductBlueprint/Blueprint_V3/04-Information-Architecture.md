# Information Architecture V3

## UVACAS Gifting Solution — Sitemap, User Journeys, Page Specifications

---

**Version:** 3.0.0
**Status:** FINAL

---

## 1. Site Architecture Overview

```
uvacas.com/
├── /                    — Homepage (ISR, 60s revalidate)
├── /gifts               — Product catalog (PPR: static shell + dynamic filters)
│   ├── /by-occasion/[occasion] — Occasion pages (ISR)
│   ├── /by-city/[city]        — City pages (ISR, programmatic)
│   ├── /by-category/[slug]    — Category pages (ISR)
│   └── /[product-slug]       — Product detail (ISR, 60s revalidate)
├── /solutions            — Solutions overview (ISR)
│   ├── /employee-gifting      — Employee gifting solution (ISR)
│   ├── /client-gifting        — Client gifting solution (ISR)
│   ├── /event-gifting         — Event gifting solution (ISR)
│   └── /partner-gifting       — Partner gifting solution (ISR)
├── /resources            — Content hub (ISR, 300s revalidate)
│   ├── /blog/[slug]           — Blog posts (ISR)
│   ├── /guides/[slug]         — Gifting guides (ISR)
│   └── /case-studies/[slug]   — Case studies (ISR)
├── /pricing              — Pricing page (ISR)
├── /about                — About us (ISR)
├── /contact              — Contact sales (CSR)
├── /for-businesses       — Enterprise landing (ISR)
│
├── /login                — Login (CSR, static shell)
├── /register             — Register (CSR, static shell)
├── /forgot-password      — Password reset (CSR)
│
├── /dashboard            — App shell (CSR, authenticated)
│   ├── /overview             — Dashboard home
│   ├── /programs             — Program list
│   │   ├── /new              — Program wizard (multi-step, CSR)
│   │   ├── /[id]             — Program detail
│   │   │   ├── /recipients   — Recipient management
│   │   │   ├── /gifts        — Gift selection
│   │   │   ├── /tracking     — Delivery tracking
│   │   │   └── /analytics    — Program analytics
│   │   └── /templates        — Program templates
│   ├── /orders               — Order management
│   │   └── /[id]             — Order detail
│   ├── /catalog              — Product management
│   ├── /recipients           — Recipient database
│   ├── /brand-store          — Brand store management
│   │   └── /setup            — Store setup wizard
│   ├── /analytics            — Program analytics dashboard
│   ├── /settings             — Account settings
│   │   ├── /profile          — User profile
│   │   ├── /billing          — Billing & invoices
│   │   ├── /team             — Team management
│   │   ├── /integrations     — Integrations (HRIS, CRM)
│   │   └── /security         — Security settings (MFA, SSO)
│   └── /help                 — Help center
│
├── /gift/[token]         — Recipient choice page (ISR, token-gated)
│
├── /admin                — Admin panel (separate app)
│   ├── /users               — User management
│   ├── /companies            — Company management
│   ├── /products             — Product management
│   ├── /categories           — Category management
│   ├── /orders               — All orders
│   ├── /analytics            — Platform analytics
│   ├── /content              — CMS (blog, pages)
│   ├── /settings             — Platform settings
│   └── /audit-log            — Audit log viewer
│
└── /api                  — API endpoints (tRPC + OpenAPI)
    └── /v1                  — Versioned API
```

---

## 2. User Journeys (Critical Paths)

### Journey 1: First-Time Buyer (Priya — HR Manager)
1. **Discovery:** Google search "corporate diwali gifts" → finds `/gifts/by-occasion/diwali`
2. **Validation:** Browses catalog (5-10 products), reads pricing page
3. **Trial:** Clicks "Contact Sales" → fills form → gets onboarding call
4. **Account:** Receives invite email → registers → completes company profile
5. **First Program:** Creates program via wizard (15 minutes)
6. **Success:** Uploads 100 recipients → selects gifts → launches → gifts delivered
7. **Repeat:** Checks analytics → sees 4.5/5 satisfaction → creates next program
8. **Advocate:** Refers to peer at another company

### Journey 2: Urgent Order (Meera — Executive Assistant)
1. **Trigger:** CEO says "I need a gift for our top client by tomorrow"
2. **Access:** Opens WhatsApp → messages UVACAS "urgent 1 gift premium ₹5K"
3. **Option A (Platform):** Receives link → quick order flow (3 clicks)
4. **Option B (Service):** UVACAS operations handles via existing phone workflow
5. **Tracking:** Receives WhatsApp notification with tracking link
6. **Completion:** Client receives gift → Meera gets confirmation

### Journey 3: Enterprise SSO User (Rajesh — VP HR)
1. **Discovery:** Vendor evaluation → security team reviews UVACAS
2. **SSO:** Logs in via Google Workspace (first time → JIT provisioning)
3. **Program Setup:** Creates department budget → assigns team members
4. **Delegation:** HR team creates programs within budget limits
5. **Oversight:** Reviews analytics dashboard monthly
6. **Renewal:** Annual contract → negotiating expansion

### Journey 4: Recipient Experience
1. **Notification:** Receives email/SMS/WhatsApp: "You've received a gift from [Company]!"
2. **Choice:** Clicks link → lands on branded page → sees 5 gift options
3. **Selection:** Picks gift → enters delivery address
4. **Tracking:** Receives tracking updates via SMS
5. **Delivery:** Unboxes gift → scans QR code → leaves thank-you note
6. **Feedback:** Giver sees "Amit loved his gift!" notification

---

## 3. Hybrid Workflow: WhatsApp + Platform

Many existing UVACAS clients prefer WhatsApp ordering. V3 explicitly supports this:

### WhatsApp Ordering Flow
1. Client messages UVACAS on WhatsApp
2. Operations team creates a "Service Order" in admin panel
3. System generates order, fulfillment, tracking — indistinguishable from platform orders
4. Client receives WhatsApp updates (instead of app notifications)
5. Client can migrate to full platform at any time

### Technical Implementation
- Service orders use the same `orders` table with `source = 'WHATSAPP'` discriminator
- Admin panel has "Quick Order" flow designed for operations team (1-minute entry)
- All orders route through the same fulfillment pipeline regardless of source

---

## 4. Search Engine Results Page (SERP) Strategy

| Page Type | Target Keyword | SERP Feature | Schema |
|-----------|---------------|--------------|--------|
| Homepage | "corporate gifting platform India" | Sitelinks | Organization, Website |
| Diwali gifts | "diwali gifts for employees" | FAQ snippet | FAQPage, Product |
| City pages | "corporate gifts in Mumbai" | Local pack | LocalBusiness |
| Category | "premium corporate hampers" | Product carousel | Product, Offer |
| Blog | "corporate gifting trends 2026" | Featured snippet | Article |
| Pricing | "corporate gifting pricing India" | Comparison | Product, Offer |

---

## 5. Personalization Strategy

| Context | Personalization Trigger | Content Variation |
|---------|------------------------|-------------------|
| First visit | No company association | Default marketing: "Gifting platform for enterprises" |
| Same company detected | IP/cookie match | "Welcome back! Continue your program setup" |
| Program in progress | Active draft program | "You have a draft program" banner |
| Previous purchases | Past order history | "You ordered X last Diwali — try Y this time" |
| HR role detected | URL parameter / login | Dashboard-focused content |
| Recipient | Choice token URL | Branded recipient experience |

---

## 6. Content Hierarchy Within Pages

### Product Detail Page
```
H1: Product Name ← Primary SEO keyword
├── H2: Description
├── H2: Specifications
│   └── H3: Variants
├── H2: Pricing
├── H2: What's Included
├── H2: Why Choose This Gift
├── H2: ⭐ Reviews (H2)
└── H2: Related Gifts (H2)
```

### Program Wizard Page (Dashboard)
```
H1: Create New Program
├── Step Indicator (1/6)
├── Form Section (varies by step)
│   ├── H2: Program Details
│   ├── H2: Recipients
│   ├── H2: Select Gifts
│   ├── H2: Customization
│   └── H2: Review & Launch
└── Navigation: Back | Next/Launch
```

---

## 7. Error & Edge-Case IA

| Scenario | User Sees | URL |
|----------|-----------|-----|
| Order payment failed | Order detail with "Payment Failed" status + retry button | `/dashboard/orders/[id]?error=payment_failed` |
| Recipient delivery failed | Program tracking → recipient status = "Delivery Failed" | `/dashboard/programs/[id]/tracking` |
| Gift out of stock mid-program | Program wizard: alert + suggested alternatives | `/dashboard/programs/[id]/gifts?stock_issue` |
| CSV import errors | Preview with row-level errors | `/dashboard/programs/new/recipients?step=2` |
| Budget exceeded | Warning with override option | `/dashboard/programs/new/review?budget_exceeded` |
| Account suspended | Login page: "Account suspended — contact support" | `/login?suspended=true` |
| Session expired | Modal: "Session expired — please log in again" | (overlay on current page) |
| Program cancellation | Confirmation dialog → redirect to program list | `/dashboard/programs?cancelled=id` |
