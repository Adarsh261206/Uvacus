# Book 12: Development Roadmap

## Master Execution Plan for Building the UVACAS Corporate Gifting Platform — Phase 0 Through Ecosystem Scaling

---

## Table of Contents

1. [Introduction & Guiding Principles](#1-introduction--guiding-principles)
2. [Resource Planning Overview](#2-resource-planning-overview)
3. [Budget Estimation Overview](#3-budget-estimation-overview)
4. [Phase 0: Foundation & Setup (Weeks 1-2)](#4-phase-0-foundation--setup-weeks-1-2)
5. [Phase 1: Core Infrastructure (Weeks 3-5)](#5-phase-1-core-infrastructure-weeks-3-5)
6. [Phase 2: Product Catalog (Weeks 6-8)](#6-phase-2-product-catalog-weeks-6-8)
7. [Phase 3: Gifting Program Engine (Weeks 9-12) — MVP LAUNCH](#7-phase-3-gifting-program-engine-weeks-9-12--mvp-launch)
8. [Phase 4: Brand Store & Choice-Based Gifting (Weeks 13-15)](#8-phase-4-brand-store--choice-based-gifting-weeks-13-15)
9. [Phase 5: Platform Features (Weeks 16-19)](#9-phase-5-platform-features-weeks-16-19)
10. [Phase 6: Enterprise & Scale (Weeks 20-24)](#10-phase-6-enterprise--scale-weeks-20-24)
11. [Phase 7: Growth & Optimization (Weeks 25-30)](#11-phase-7-growth--optimization-weeks-25-30)
12. [Phase 8: Ecosystem (Weeks 31-36+)](#12-phase-8-ecosystem-weeks-31-36)
13. [Milestone Map](#13-milestone-map)
14. [Go/No-Go Gates](#14-gono-go-gates)
15. [Risk Register](#15-risk-register)
16. [Technical Debt Register](#16-technical-debt-register)
17. [Testing Strategy](#17-testing-strategy)
18. [Post-Launch Operations](#18-post-launch-operations)

---

## 1. Introduction & Guiding Principles

### 1.1 Purpose

This document is the single source of truth for all engineering execution on the UVACAS Gifting Platform. Every sprint, every ticket, every deployment, and every architectural decision traces back to a phase defined here. Engineering managers, product managers, lead engineers, and C-suite stakeholders use this roadmap to align resourcing, budgeting, timeline expectations, and go/no-go decisions.

### 1.2 Execution Philosophy

**Build for revenue, not perfection.** Phase 3 (MVP Launch) is the fixed target. Everything before it is infrastructure that enables gifting program creation and order processing. Everything after it is expansion that grows revenue per customer, reduces churn, and opens new markets.

**Ship daily.** From Phase 0 onward, the `main` branch must remain deployable. Feature flags gate incomplete work. Every PR deploys to a preview environment automatically.

**Measure everything.** Before any feature ships, define the success metric. If a feature cannot be measured, it does not ship.

**Debt is intentional.** Technical debt is logged, sized, and scheduled — never ignored. Every phase allocates 15% of engineering capacity to debt reduction from the prior phase.

### 1.3 Technology Stack Reference

| Layer | Technology | Version |
|-------|-----------|---------|
| Monorepo | Turborepo | 2.x |
| Frontend | Next.js (App Router) | 14.x |
| Backend | tRPC + Next.js API Routes | 11.x / 14.x |
| Database | PostgreSQL (Neon) | 16.x |
| ORM | Prisma | 5.x |
| Auth | NextAuth.js | 5.x (Auth.js) |
| Payments | Razorpay | Latest |
| Email | Resend | Latest |
| File Storage | AWS S3 + Cloudinary | Latest |
| Queue | BullMQ + Redis (Upstash) | Latest |
| CI/CD | GitHub Actions | Latest |
| Hosting | Vercel (frontend) + Railway/AWS (workers) | Latest |
| Monitoring | Sentry + DataDog | Latest |
| Design System | Radix UI + Tailwind CSS v4 | Latest |

---

## 2. Resource Planning Overview

### 2.1 Core Team (Full-Time, All Phases)

| Role | Headcount | Phase Active | Monthly Cost (INR) |
|------|-----------|-------------|-------------------|
| Engineering Manager | 1 | 0-36+ | 3,00,000 |
| Senior Full-Stack Engineer | 2 | 0-36+ | 2,50,000 each |
| Frontend Engineer (React/Next.js) | 1 | 0-36+ | 1,80,000 |
| Backend Engineer (Node.js/Postgres) | 1 | 0-36+ | 2,00,000 |
| DevOps Engineer | 1 | 0-8 (contract) | 1,50,000 |
| QA Engineer | 1 | 2-36+ | 1,20,000 |
| Product Designer (UI/UX) | 1 | 0-12 (contract) | 1,50,000 |
| Product Manager | 1 | 0-36+ | 2,50,000 |

### 2.2 Augmented Roles (Per-Phase)

| Role | Headcount | Phase(s) | Engagement | Monthly Cost (INR) |
|------|-----------|---------|------------|-------------------|
| Security Engineer | 1 | 1, 6, 8 | Contract | 2,50,000 |
| Data Engineer | 1 | 5, 6, 7 | Contract | 2,00,000 |
| AI/ML Engineer | 1 | 7 | Contract | 3,00,000 |
| Content Strategist | 1 | 2, 7 | Part-time | 80,000 |
| Technical Writer | 1 | 0, 5, 6 | Part-time | 60,000 |
| Mobile Engineer | 1 | 7 | Contract | 2,00,000 |
| DevOps/SRE | 1 | 6, 8 | Contract | 2,00,000 |

### 2.3 Team Scaling Roadmap

| Phase | Total Headcount | Monthly Burn (INR) | Cumulative (INR) |
|-------|----------------|-------------------|-------------------|
| 0 | 9 | 13,00,000 | 6,50,000 |
| 1 | 10 | 15,50,000 | 12,00,000 |
| 2 | 10 | 15,50,000 | 16,75,000 |
| 3 | 10 | 15,50,000 | 23,25,000 |
| 4 | 9 | 14,00,000 | 27,75,000 |
| 5 | 10 | 15,50,000 | 34,75,000 |
| 6 | 11 | 18,00,000 | 45,75,000 |
| 7 | 12 | 21,00,000 | 58,75,000 |
| 8 | 11 | 19,00,000 | 75,75,000 |

---

## 3. Budget Estimation Overview

### 3.1 Infrastructure Costs (Monthly Recurring)

| Service | Purpose | Monthly Cost (USD) |
|---------|---------|-------------------|
| Vercel Pro | Frontend hosting + preview deploys | 150 |
| Railway Pro | Backend services + workers | 100 |
| Neon Pro | PostgreSQL database | 100 |
| Upstash | Redis + Rate limiting | 50 |
| AWS S3 | File storage (static assets) | 30 |
| Cloudinary | Image transformation + CDN | 100 |
| Resend | Transactional email | 50 |
| Sentry | Error tracking | 100 |
| DataDog | APM + infrastructure monitoring | 200 |
| GitHub Team | Source control + CI/CD minutes | 45 |
| Slack Premium | Team communication | 20 |
| Linear | Project management | 40 |
| Supabase (if needed) | Realtime + storage fallback | 50 |
| **Total Monthly Infra** | | **1,035 USD (~86,000 INR)** |

### 3.2 One-Time Setup Costs

| Item | Cost (USD) | Phase |
|------|-----------|-------|
| Domain registration + SSL | 50 | 0 |
| Design system tooling (Figma) | 150/yr | 0 |
| Logo + brand assets | 500 | 0 |
| SOC 2 readiness assessment | 5,000 | 8 |
| Security penetration test | 3,000 | 8 |
| **Total One-Time** | **8,700 USD** | |

### 3.3 Total Estimated Budget (9 Months to Ecosystem)

| Category | Amount (INR) |
|----------|-------------|
| Team salaries (9 months) | 75,75,000 |
| Infrastructure (9 months) | 7,74,000 |
| One-time costs | 7,22,000 |
| Contingency (15%) | 13,60,000 |
| **Total** | **~1,04,31,000 INR (~$125,000 USD)** |

---

## 4. Phase 0: Foundation & Setup (Weeks 1-2)

### 4.1 Goal

Establish the entire engineering foundation — repository structure, development environment, CI/CD pipeline, code quality tooling, and design system — so that Phase 1 feature development begins with zero friction. Every minute invested here saves hours of context switching and configuration debt later.

### 4.2 Deliverables

**D-0.1: Monorepo Structure**
- Turborepo initialized with three workspaces: `apps/web` (Next.js frontend), `packages/shared` (types, validation, constants), `packages/ui` (design system components)
- `tsconfig` base configuration with strict mode, path aliases (`@/` prefix)
- Workspace dependency graph validated — `apps/web` depends on `packages/ui` and `packages/shared`; `packages/ui` depends solely on `packages/shared`
- Root `package.json` with lint, format, typecheck, build, and dev scripts
- `.nvmrc` pinned to Node.js 20 LTS

**D-0.2: Docker Development Environment**
- `Dockerfile` for production build (multi-stage: deps → build → runner)
- `docker-compose.yml` with services: `postgres` (Neon-compatible), `redis` (Upstash-compatible), `app` (hot-reload)
- `.devcontainer/devcontainer.json` for VS Code Remote Containers
- VS Code workspace settings: `settings.json` (formatOnSave, eslint.validate, tailwindCSS.experimental.classRegex), `extensions.json` (recommended extensions)

**D-0.3: CI/CD Pipeline**
- `.github/workflows/ci.yml`: Triggered on PR to `main` and `develop`. Jobs: lint → typecheck → build → test → preview-deploy
- `.github/workflows/cd.yml`: Triggered on merge to `main`. Jobs: build → migrate → deploy-production
- GitHub Actions cache configured for `node_modules`, `.turbo`, and Next.js `.next` cache
- Preview deployments to Vercel for every PR branch
- Branch protection rules: `main` requires PR approval, status checks pass, linear history

**D-0.4: Code Quality Tooling**
- ESLint flat config with `@typescript-eslint`, `eslint-plugin-react`, `eslint-plugin-react-hooks`, `eslint-plugin-import`, `eslint-plugin-tailwindcss`
- Prettier config: `printWidth: 100`, `singleQuote: true`, `trailingComma: 'all'`, `tabWidth: 2`
- Husky hooks: `pre-commit` (lint-staged), `pre-push` (typecheck + test)
- lint-staged config: `*.{ts,tsx}` → eslint --fix + prettier --write; `*.{json,md,yaml}` → prettier --write
- `.editorconfig` for cross-editor consistency

**D-0.5: Branching Strategy**
- Trunk-based development with short-lived feature branches
- Prefix convention: `feat/`, `fix/`, `chore/`, `refactor/`, `docs/`
- Branch naming example: `feat/program-creation-wizard`
- PR title format: `[PHASE-{N}] {type}: {description}` (e.g., `[PHASE-3] feat: add program creation wizard`)

**D-0.6: Documentation Setup**
- `README.md` with project overview, setup instructions, and architecture diagram reference
- `CONTRIBUTING.md` with branch strategy, PR workflow, and coding standards
- `ARCHITECTURE.md` stubbed with placeholders for each phase deliverable
- `docs/` directory with subdirectories: `api/`, `database/`, `deployment/`, `decisions/` (ADR)
- ADR (Architecture Decision Record) template in `docs/decisions/template.md`
- Initial ADR: "Use Turborepo over Nx" with rationale

**D-0.7: Environment Configuration**
- `.env.example` file documenting all required environment variables with descriptions
- Validated environment variable schema using Zod (`packages/shared/src/env.ts`)
- Per-environment config files: `.env.local`, `.env.staging`, `.env.production`
- Secret management via GitHub Actions secrets + Vercel Environment Variables

**D-0.8: Design System Setup**
- `packages/ui` initialized with Radix UI primitives, Tailwind CSS v4 configuration
- Tailwind theme tokens: colors (UVACAS brand palette), typography (font families, sizes), spacing, breakpoints, shadows
- Base components built: `Button`, `Input`, `Select`, `Modal`, `Toast`, `Typography`, `Card`, `Badge`, `Avatar`
- Storybook initialized in `packages/ui` with stories for all base components
- Figma design tokens synced via `style-dictionary` (token export → Tailwind config)

### 4.3 Dependencies

| Dependency | Type | Notes |
|-----------|------|-------|
| Figma design system | External | Must be designed before token extraction |
| UVACAS brand assets | External | Logo, colors, fonts from marketing |
| Vercel + Neon accounts | External | Must be provisioned by DevOps |
| GitHub organization | External | Repository must be created under UVACAS org |

### 4.4 Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Design tokens not finalized | Medium | High | Use placeholder tokens; swap in Phase 1 |
| Team members unfamiliar with Turborepo | Medium | Medium | Allocate Day 1-2 for guided learning + pair programming |
| Docker performance on ARM Macs | Low | Medium | Use `--platform linux/amd64` fallback; test on CI |
| Tooling version conflicts | Medium | Medium | Pin all versions in root `package.json`; validate matrix in CI |

### 4.5 Success Criteria

- New developer can clone repo, run `pnpm install && pnpm dev`, and see running app at `localhost:3000` within 10 minutes
- CI pipeline passes on PR with lint, typecheck, build, and test
- PR merge to `main` triggers automatic deployment to staging
- All 5 base UI components render correctly in Storybook

### 4.6 Team Composition

| Role | Allocation | Key Responsibility |
|------|-----------|-------------------|
| Engineering Manager | 100% | Drive setup, resolve blockers, approve ADRs |
| Senior Full-Stack Engineer 1 | 100% | Monorepo + CI/CD + Docker |
| Senior Full-Stack Engineer 2 | 100% | Design system + Storybook + UI components |
| Frontend Engineer | 100% | Tailwind config, base components, Figma token extraction |
| Backend Engineer | 50% | Environment config, Prisma init, ADR documentation |
| DevOps Engineer (contract) | 100% | CI/CD, Docker, Vercel/Neon provisioning |
| Product Designer (contract) | 100% | Finalize design tokens, audit base components |
| Product Manager | 100% | Backlog grooming, dependency tracking, success criteria sign-off |

### 4.7 Estimated Timeline

**14 calendar days** (Week 1-2)

| Day | Milestone |
|-----|-----------|
| 1-2 | Monorepo scaffold + Turborepo config + Docker compose |
| 3-4 | CI/CD pipeline + branch protection + preview deploys |
| 5-6 | Code quality tooling (ESLint, Prettier, Husky, lint-staged) |
| 7-8 | Design system toolkit: tokens, Tailwind config, base components |
| 9-10 | Storybook setup + component stories + Figma sync |
| 11-12 | Environment config + ADR documentation + README |
| 13-14 | Integration test + success criteria validation + Phase 0 retrospective |

---

## 5. Phase 1: Core Infrastructure (Weeks 3-5)

### 5.1 Goal

Build the foundational backend services — database, authentication, user management, file storage, email, admin panel, and deployment infrastructure — that every feature in subsequent phases depends on. By the end of this phase, a user can register, log in, upload a file, receive an email, and see a basic admin dashboard.

### 5.2 Deliverables

**D-1.1: Database Schema Creation (Prisma Migrations)**
- Prisma schema with all core models defined (based on Book 7: Database Architecture)
- Initial migration for: `User`, `Company`, `CompanyMember`, `Role`, `Permission`, `Product`, `ProductCategory`, `ProductVariant`, `ProductImage`, `Program`, `ProgramRecipient`, `Order`, `OrderItem`, `Payment`, `Address`, `AuditLog`, `Notification`, `Setting`
- Proper indexing strategy: compound indexes on `(program_id, recipient_email)`, `(company_id, status)`, `(order_id, payment_status)`
- Soft delete via `deleted_at` timestamp on all business entities
- UUID primary keys using `gen_random_uuid()`
- Row Level Security (RLS) policy definitions for multi-tenant isolation
- Migration scripts for seed data (admin user, default roles, permissions)

**D-1.2: Authentication System (NextAuth.js)**
- NextAuth.js v5 configured with credentials provider (email + password)
- Registration flow: email → password → company name → OTP verification
- Login flow: email → password → session creation (JWT, 7-day expiry)
- Password reset flow: email → reset token (15-min expiry) → new password → confirmation email
- Session management: `/api/auth/session` with full user + company context
- Middleware for route protection: `/(app)/*` requires auth, `/(auth)/*` redirects to dashboard
- OAuth provider stubs (Google, LinkedIn) — configured but disabled until Phase 6 SSO

**D-1.3: User & Company Management**
- Registration wizard: step 1 (user details), step 2 (company info: name, GST, PAN, address), step 3 (admin user setup)
- Company verification flow: admin reviews → mark verified → activate subscriptions
- User profile page: edit name, email, avatar, password change, 2FA toggle
- Company settings page: edit company profile, tax info, billing address, logo
- User roles: `SUPER_ADMIN` (UVACAS platform), `COMPANY_ADMIN` (customer), `COMPANY_USER` (customer employee)
- Role-based permissions matrix enforced in tRPC middleware

**D-1.4: File Upload Infrastructure**
- AWS S3 bucket provisioning via Terraform (staging + production)
- Presigned URL generation endpoint: `POST /api/upload/generate-url`
- File validation: type whitelist (jpg, png, gif, svg, pdf), max size (10MB), virus scan via ClamAV
- Cloudinary integration for image transformation: resizing, watermarking, format conversion
- Upload progress tracking via tRPC subscription
- File cleanup cron (weekly): delete orphaned uploads older than 24 hours

**D-1.5: Email System Setup**
- Resend account provisioned with verified sender domain (`gifts.uvacas.com`)
- Email templates: welcome, password reset, OTP, company verification, order confirmation
- Email queue via BullMQ: send confirmation → queue → retry on failure (max 3 attempts)
- Email analytics: open rate, click rate, bounce tracking via Resend webhooks
- Unsubscribe link in all marketing emails (compliance)

**D-1.6: Basic Admin Panel**
- Admin login page (separate from customer auth)
- Admin dashboard widgets: total users, companies, orders, revenue (hardcoded data, live in Phase 5)
- User management table: list, search, filter, suspend/activate
- Company management table: list, search, verify, suspend
- Basic settings page: platform name, support email, maintenance mode toggle
- Admin sidebar navigation: Dashboard, Users, Companies, Settings

**D-1.7: Deployment Infrastructure**
- Vercel project configured for `apps/web` with domain `app.uvacas.com` (staging: `staging.app.uvacas.com`)
- Railway project configured for background workers (email queue, file cleanup, notification cron)
- Neon database provisioned with point-in-time recovery (7-day retention)
- GitHub Environments: `staging` (auto-deploy from `develop`), `production` (manual approval from `main`)
- `vercel.json` with rewrites for API routes, headers (CORS, CSP, HSTS), caching rules
- Status page via `instatus.com` for public system status (uptime, incidents)

### 5.3 Dependencies

| Dependency | From Phase | Notes |
|-----------|-----------|-------|
| Monorepo + CI/CD | Phase 0 | Must be stable before Phase 1 begins |
| Design system components | Phase 0 | Admin panel uses base `Button`, `Input`, `Table`, etc. |
| AWS account with S3 | External | Must be provisioned by DevOps before Week 3 |
| Resend account | External | Domain verification takes 24-48 hours |
| Razorpay test keys | External | Needed for payment model schema (even if unused) |

### 5.4 Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Prisma migration conflicts in team | Medium | High | Single migration owner per week; squash before merge |
| NextAuth.js v5 breaking changes | Medium | High | Pin exact version; join Auth.js Discord for early warnings |
| S3 bucket misconfiguration (public access) | Low | Critical | Terraform module enforces private ACL; CI validates bucket policy |
| Email deliverability issues | Medium | Medium | Use Resend's warm-up process; send test campaigns before launch |

### 5.5 Success Criteria

- User can register, verify email, log in, and access dashboard
- Admin can view list of users and companies, verify a company
- File upload flow works: generate presigned URL → upload to S3 → Cloudinary transforms → URL stored in DB
- Email sent on registration and password reset — delivered within 30 seconds
- Staging environment fully operational with CI/CD pipeline

### 5.6 Team Composition

| Role | Allocation | Key Responsibility |
|------|-----------|-------------------|
| Engineering Manager | 100% | Cross-team coordination, dependency management |
| Senior Full-Stack Engineer 1 | 100% | NextAuth.js + Prisma schema + authentication flows |
| Senior Full-Stack Engineer 2 | 100% | File upload infrastructure + S3 + Cloudinary |
| Frontend Engineer | 100% | Admin panel UI + company management pages |
| Backend Engineer | 100% | Email system + BullMQ queue + user/company APIs |
| DevOps Engineer (contract) | 100% | Vercel + Railway + Neon provisioning + Terraform |
| Product Designer (contract) | 100% | Auth flow screens, admin panel mockups |
| QA Engineer | 50% | Auth flow testing, email delivery validation |
| Product Manager | 100% | User acceptance criteria, Phase 1 demos |

### 5.7 Estimated Timeline

**21 calendar days** (Weeks 3-5)

| Week | Focus |
|------|-------|
| Week 3 | Database schema + migrations + Prisma setup + Auth system (register/login) |
| Week 4 | Password reset + session management + file upload + email system |
| Week 5 | Admin panel (users, companies, settings) + deployment infra + integration testing |

---

## 6. Phase 2: Product Catalog (Weeks 6-8)

### 6.1 Goal

Build the complete product catalog — categories, products, search, filtering, collections, pricing, and initial product seeding — so that the Phase 3 gifting program engine has a rich catalog to draw from. This is the inventory backbone of the platform.

### 6.2 Deliverables

**D-2.1: Category Management**
- Category CRUD: admin creates/edit/deletes categories (max 3 levels deep)
- Category tree component: drag-and-drop reordering, expand/collapse
- Category page: slug-based URL, product count, image, description
- Category SEO: meta title, meta description, Open Graph image per category
- Bulk import categories via CSV (template download → upload → validation → import)

**D-2.2: Product CRUD with Images**
- Product creation form: name, description, SKU, price, compare-at price, cost price, GST %, tags, SEO fields
- Variant system: size, color, material — each variant has its own SKU, price, inventory, and images
- Image management: upload multiple images, reorder, set primary, crop, alt text
- Rich text editor for descriptions (TipTap-based, no HTML allowed, outputs sanitized JSON)
- Product status: Draft, Published, Archived
- Bulk product import via CSV/Excel with validation report (errors: row 5: invalid SKU, row 12: missing price)

**D-2.3: Product Search and Filtering**
- Elasticsearch or Meilisearch integration for full-text search (or PostgreSQL full-text search for MVP)
- Search endpoint: `GET /api/products/search?q=hamper&category=corporate&budget=500-2000&sort=price_asc`
- Faceted filters: category, price range, tags, rating, material, occasion
- Sorting: relevance, price (low-high, high-low), newest, rating, popularity
- Search analytics: track query → results → click → add-to-program funnel
- Autocomplete: debounced dropdown with top 5 results and "View all" link

**D-2.4: Product Detail Pages**
- Product page: image gallery (zoom, swipe), description, variants selector, price display
- Related products section (based on same category + tags)
- Product specifications table (configurable key-value pairs)
- Share buttons: WhatsApp, Email, Copy Link
- SEO metadata: JSON-LD structured data (Product schema), canonical URL, hreflang tags
- Loading skeleton and error states for all product page components

**D-2.5: Collection Management**
- Collection system: curated product groupings (e.g., "Diwali Special", "Welcome Kits", "Wellness Boxes")
- Collections can be manual (select products) or automated (rules: category + price range + tags)
- Collection page with grid layout, filtering, sorting
- Scheduled collections: publish date, end date, auto-archive

**D-2.6: Pricing Engine**
- Tiered pricing rules: quantity-based discounts (1-10: ₹0, 11-50: -5%, 51-200: -10%, 200+: -15%)
- Bulk pricing per variant: each variant can have its own tiered pricing
- GST calculation: 5%, 12%, 18%, 28% slabs mapped to HSN codes
- Gross margin calculator: sell price − (cost price × quantity) − GST − platform fee
- Discount engine: flat discounts, percentage discounts, coupon codes (for later — stub now)

**D-2.7: Initial Product Seeding (1,000+ Products)**
- Seed script that creates 1,000+ products across 15 categories with realistic data
- Product data includes: corporate gifting items (hamper boxes, electronics, home decor, gourmet food, wellness kits, office accessories, eco-friendly gifts, tech gadgets, books, plants, custom merch)
- Each product has: 3-8 variants, 2-5 images, rich descriptions, tags, SEO fields
- CSV source files stored in `packages/shared/src/seed/data/` for reproducibility
- Seed command: `pnpm seed:products` — can be run idempotently

### 6.3 Dependencies

| Dependency | From Phase | Notes |
|-----------|-----------|-------|
| File upload infrastructure | Phase 1 | Product images require S3 + Cloudinary |
| Admin panel | Phase 1 | Product management is an admin feature |
| Database schema (Product, Category) | Phase 1 | Must be stable before Phase 2 begins |
| Company verification flow | Phase 1 | Admin must be able to verify before managing products |

### 6.4 Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Product data quality varies by vendor | High | Medium | Build validation rules; flag products with missing fields |
| Search relevance poor without tuning | Medium | High | Allocate 5 days for search tuning + synonym configuration |
| Product image inconsistencies | Medium | Low | Enforce min resolution (800x800), aspect ratio (1:1), max size |
| Category depth complexity | Medium | Medium | Limit to 3 levels; document edge cases in PRD |

### 6.5 Success Criteria

- Admin can create, edit, publish, archive products and categories
- Product search returns relevant results within 200ms (p95)
- Faceted filter combinations work correctly (category + price + tag)
- Product detail page renders with images, variants, pricing, and related products
- 1,000+ seeded products available for Phase 3 program creation
- CSV bulk import processes 500+ products in under 60 seconds

### 6.6 Team Composition

| Role | Allocation | Key Responsibility |
|------|-----------|-------------------|
| Engineering Manager | 100% | Sprint planning, product data quality review |
| Senior Full-Stack Engineer 1 | 100% | Search infrastructure (Meilisearch/PostgreSQL FTS), API endpoints |
| Senior Full-Stack Engineer 2 | 100% | Product CRUD, variant system, image management |
| Frontend Engineer | 100% | Product detail pages, category tree, search UI, collection pages |
| Backend Engineer | 100% | Pricing engine, bulk import, seed scripts |
| Product Designer (contract) | 50% | Product page mockups, search UX, filter design |
| QA Engineer | 100% | Search accuracy testing, import validation, edge case coverage |
| Product Manager | 100% | Product catalog requirements, vendor coordination for data |

### 6.7 Estimated Timeline

**21 calendar days** (Weeks 6-8)

| Week | Focus |
|------|-------|
| Week 6 | Category management + Product CRUD (backend + admin UI) |
| Week 7 | Search + filtering + product detail pages + collections |
| Week 8 | Pricing engine + bulk import + seed 1,000 products + integration testing |

---

## 7. Phase 3: Gifting Program Engine (Weeks 9-12) — MVP LAUNCH

### 7.1 Goal

Build the core gifting program engine — the heart of the platform. A gifting program is a campaign where a company sends gifts to a list of recipients. This phase delivers the complete end-to-end flow: program creation, recipient management, gift selection, customization, checkout, payment, and order management. This is the MVP launch.

### 7.2 Deliverables

**D-3.1: Program Creation Wizard (Multi-Step)**
- Step 1 — Basics: program name, occasion (birthday, Diwali, onboarding, wellness, anniversary, custom), start date, end date, delivery deadline, notes
- Step 2 — Budget: per-recipient budget range (min-max), total program budget, buffer percentage (10% default for replacements)
- Step 3 — Gifts: gift selection interface (search + filter from product catalog), gift grouping (allow recipient to choose from 2-5 options), replacement gift selection
- Step 4 — Customization: logo placement (embroidery, print, engraving, sticker), message template (per-program or per-recipient), gift wrapping options, unboxing experience notes
- Step 5 — Recipients: upload CSV, manual entry, or sync from HRIS (stub for now)
- Step 6 — Review & Launch: summary of all selections, budget breakdown, recipient count, delivery estimate, launch button
- Progress bar with save-as-draft capability at any step
- Loading, empty, error, and validation states for every step

**D-3.2: Recipient Management**
- CSV upload: template download → upload → column mapping → validation → preview (first 10 rows, errors highlighted) → confirm import
- Manual add: form with name, email, phone, company, department, delivery address (pincode auto-fill via API)
- Bulk edit: select multiple recipients → update field (e.g., delivery date)
- Duplicate detection: match on email + phone within the same program
- Recipient groups: assign tags (VIP, international, HQ, remote) for differentiated gifting
- Recipient status tracking: Pending, Approved, Gift Selected, Customized, Shipped, Delivered, Feedback Pending, Completed

**D-3.3: Gift Selection Within Program**
- Gift browsing interface embedded in program wizard: search, filter by category/price/tags, grid view
- Gift assignment modes:
  - **Single gift**: all recipients get the same gift
  - **Choice-based**: recipient picks from curated options (Phase 4 full flow, basic version here)
  - **Curated**: admin picks per recipient or per group
- Gift grouping: create groups of 2-5 options per recipient (e.g., "Diwali Combo A" and "Wellness Kit B")
- Preview: see what each recipient will receive before launching

**D-3.4: Customization Preview**
- Logo upload flow: upload → crop → position → preview on product mockup
- Mockup generation: overlay logo on product image (Cloudinary URL transformation)
- Message editor: rich text (bold, italic, link) with character limit (500), preview as card
- Gift wrapping selector: options with images, pricing (if additional cost)
- Customization summary: recipients can see their gift with personalization before finalizing

**D-3.5: Checkout and Payment Integration (Razorpay)**
- Razorpay payment gateway integration: standard checkout, link-based, and subscription
- Payment flow: program launch → create Razorpay order → redirect to checkout → success/callback → webhook verification
- Payment methods: credit/debit card, UPI, net banking, wallet, corporate credit card
- Invoice generation: GST-compliant invoice PDF (company name, GSTIN, HSN codes, tax breakdown)
- Payment status tracking: Created, Attempted, Paid, Failed, Refunded, Partially Refunded
- Payment retry logic: failed auto-retry (3 times), manual retry button
- Transaction log in admin panel with Razorpay payment ID linking

**D-3.6: Order Management**
- Orders dashboard: list view with status, company, program, amount, date
- Order status flow: Pending → Confirmed → Processing → Shipped → Delivered → Completed
- Order detail page: items, recipient info, payment info, timeline, notes
- Bulk order actions: confirm selected, mark shipped (CSV upload of tracking numbers)
- Shipping integration: tracking number input, delivery status webhooks (ShipRocket/Delhivery stub)
- Order notes internal: support team can add notes visible only to admin
- Order cancellation flow: before shipped → full refund, after shipped → partial (minus shipping)

**D-3.7: Basic Dashboard**
- Company dashboard: active programs, recent orders, pending actions, quick stats (total spent, gifts sent, recipients reached)
- Program list view: table with name, status, recipient count, budget, progress bar
- Dashboard metrics cards: Total Programs, Active Programs, Total Orders, Total Spent, Delivery Success Rate
- Recent activity feed: notifications about order updates, payment confirmations, recipient feedback
- Empty state: guided onboarding with "Create Your First Program" CTA

### 7.3 Dependencies

| Dependency | From Phase | Notes |
|-----------|-----------|-------|
| Product catalog with 1,000+ products | Phase 2 | Programs cannot be created without products |
| User + Company management | Phase 1 | Companies must be verified before creating programs |
| File upload infrastructure | Phase 1 | Logo upload for customization |
| Payment gateway (Razorpay) account | External | Must be provisioned with test keys by Week 9 |
| Email system | Phase 1 | Order confirmations, shipping updates |
| Admin panel | Phase 1 | Order management lives in admin |

### 7.4 Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Razorpay webhook reliability | Medium | High | Implement idempotency keys + manual reconciliation dashboard |
| CSV upload parsing edge cases | Medium | Medium | Comprehensive parser with per-row validation + preview step |
| Customization preview quality | Medium | Medium | Limit to standardized product templates; no custom mockups |
| Order status edge cases | High | Medium | State machine with explicit transitions; log all transitions |
| MVP scope creep | High | Critical | Freeze scope at Week 9.5; defer any non-critical feature to "v1.1" tag |

### 7.5 Success Criteria

- Company admin can create a complete program end-to-end: define budget → pick gifts → upload recipients → customize → checkout → pay → launch
- Recipient receives email notification with gift details
- Admin can view order, update status, mark shipped, process cancellation
- Payment flows correctly through Razorpay — success, failure, refund all handled
- Basic dashboard shows program metrics with < 2 second load time
- MVP demo to 3 external beta customers by end of Week 12

### 7.6 Team Composition

| Role | Allocation | Key Responsibility |
|------|-----------|-------------------|
| Engineering Manager | 100% | Scope control, beta customer coordination, launch management |
| Senior Full-Stack Engineer 1 | 100% | Program creation wizard (backend + frontend orchestration) |
| Senior Full-Stack Engineer 2 | 100% | Razorpay integration + order management + payment flow |
| Frontend Engineer | 100% | Program creation UI, customization preview, recipient management |
| Backend Engineer | 100% | CSV parsing, recipient management, email notifications, program API |
| Product Designer (contract) | 100% | Wizard UX, customization preview, order management screens |
| QA Engineer | 100% | End-to-end testing of entire program flow, payment testing |
| Product Manager | 100% | Beta customer onboarding, feedback collection, scope management |

### 7.7 Estimated Timeline

**28 calendar days** (Weeks 9-12)

| Week | Focus |
|------|-------|
| Week 9 | Program creation wizard (steps 1-3: basics, budget, gifts) |
| Week 10 | Program creation wizard (steps 4-6: customization, recipients, review) + recipient management |
| Week 11 | Razorpay integration + checkout flow + payment handling + order management |
| Week 12 | Dashboard + integration testing + bug fixes + beta customer launch + MVP release |

---

## 8. Phase 4: Brand Store & Choice-Based Gifting (Weeks 13-15)

### 8.1 Goal

Build the white-label brand store experience where companies get a branded storefront for their employees to browse and select gifts within a budget. This is a high-value feature that differentiates UVACAS from basic gifting platforms — it lets employees feel valued by having choice while controlling costs.

### 8.2 Deliverables

**D-4.1: Brand Store Setup Wizard**
- Step 1 — Branding: company logo, brand colors (primary, secondary, accent), favicon, cover image
- Step 2 — Domain: custom subdomain (`company.gifts.uvacas.com`) or custom domain (`gifts.company.com` with CNAME)
- Step 3 — Theme: layout options (grid, list), font pairing, button style, card style
- Step 4 — Content: welcome message, about section, FAQ, store policies, banner images
- Step 5 — Launch: preview store as employee, publish, invite link generation
- Store settings stored in `brand_store` table: theme JSON blob, domain config, custom CSS overrides

**D-4.2: White-Label Storefront**
- Fully white-labeled store: no UVACAS branding visible (configurable via theme settings)
- Store home page: welcome banner, categories grid, featured collections, "Shop by Occasion"
- Product grid: responsive, filterable, sortable, with quick-add to wishlist
- Product detail page (store version): simplified layout, budget indicator ("Within Your ₹X Budget"), add-to-cart
- Cart: show budget remaining, items count, total vs. budget
- Checkout (store version): simplified — name, delivery address, phone, date preference, message
- Footer: company info, privacy policy, terms, support contact
- Loading, empty, and error states for every page

**D-4.3: Employee Access and Login**
- Employee authentication: magic link (email) or one-time password (SMS)
- No password required — enterprise employees should have zero-friction access
- SSO stub: SAML/OIDC configuration placeholder (full integration in Phase 6)
- Access code flow: company generates invite code → employee enters code → email verification → store access
- Employee profile: name, email, phone, department, delivery address(es), preferences
- Session management: 30-day cookie-based session, no admin capabilities

**D-4.4: Choice-Based Gifting Flow**
- Full choice flow: employee receives notification → logs in → sees their gift options (2-5 curated gifts) → selects → customizes (message, address) → confirms order
- Budget allocation: each employee gets a fixed budget (set by company admin in program)
- Budget display: "You have ₹2,500 to spend. You've used ₹1,200. You have ₹1,300 remaining."
- Gift recommendations: "Based on your selection, you might also like..." (rule-based, not AI — AI comes in Phase 7)
- Multiple recipients: employee can also select gifts for family members (if program allows)
- Confirmation page: order summary, delivery estimate, "Share Your Gift" (WhatsApp/email)

**D-4.5: Budget Management per Employee**
- Budget tiers: per employee, per department, per role, per location
- Rollover rules: use-it-or-lose-it, rollover (with cap), partial rollover
- Budget top-up: company admin can add budget to specific employee mid-program
- Budget audit log: every allocation, deduction, and adjustment tracked with timestamp + actor
- Budget alerts: employee notified when 80%, 90%, 100% of budget used

**D-4.6: Store Analytics**
- Store-specific dashboard for company admin:
  - Visitors: unique employees viewed the store
  - Engagement: gift selections started vs. completed
  - Popular products: top gifts chosen
  - Budget utilization: total allocated vs. total spent
  - Drop-off funnel: store visit → gift selection → checkout → confirmation
- Export reports: CSV/PDF of all selections with employee info, gift choice, budget used
- Real-time notification: company admin gets notified when all employees have chosen

### 8.3 Dependencies

| Dependency | From Phase | Notes |
|-----------|-----------|-------|
| Program engine (complete) | Phase 3 | Brand store is an extension of the program flow |
| Product catalog with images | Phase 2 | Storefront displays products |
| Recipient management | Phase 3 | Employee list imported from program |
| Customization preview | Phase 3 | Message + address per employee |
| Order management | Phase 3 | Orders from store flow into existing system |

### 8.4 Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Custom domain SSL provisioning delay | Medium | Medium | Auto-provision via Vercel; fallback to subdomain |
| Theme engine complexity | Medium | High | Limit to 5 pre-built themes; custom CSS for advanced needs |
| Employee adoption low at launch | Medium | Medium | Include onboarding email sequence + walkthrough video |
| Budget calculation errors | Low | Critical | Unit test every budget scenario; audit log for reconciliation |

### 8.5 Success Criteria

- Company admin can set up a branded store in under 30 minutes
- Employee receives invite, clicks link, logs in with magic link, sees personalized gift options
- Employee selects gift, adds message, enters address, confirms — order created in system
- Company admin dashboard shows real-time store analytics with budget utilization
- 3 beta customers actively using choice-based gifting flow by end of Phase 4

### 8.6 Team Composition

| Role | Allocation | Key Responsibility |
|------|-----------|-------------------|
| Engineering Manager | 100% | Store launch coordination, customer feedback loop |
| Senior Full-Stack Engineer 1 | 100% | White-label storefront architecture, theme engine |
| Senior Full-Stack Engineer 2 | 100% | Choice-based gifting flow, budget management, store APIs |
| Frontend Engineer | 100% | Store UI components, theme application, responsive design |
| Backend Engineer | 100% | Employee auth (magic link), store analytics, admin dashboard |
| QA Engineer | 100% | Cross-browser store testing, budget scenario testing |
| Product Manager | 100% | Beta customer onboarding, employee flow validation |

### 8.7 Estimated Timeline

**21 calendar days** (Weeks 13-15)

| Week | Focus |
|------|-------|
| Week 13 | Brand store setup wizard + white-label storefront (theme engine, pages) |
| Week 14 | Choice-based gifting flow + employee access (magic link) + budget management |
| Week 15 | Store analytics dashboard + integration testing + beta customer onboarding |

---

## 9. Phase 5: Platform Features (Weeks 16-19)

### 9.1 Goal

Transform the MVP into a feature-rich platform with real-time program tracking, comprehensive analytics, recipient feedback, automated notifications, gift automation workflows, team accounts, and a solid API foundation. This phase turns a functional product into a sticky platform that customers rely on daily.

### 9.2 Deliverables

**D-5.1: Program Dashboard with Real-Time Tracking**
- Real-time program dashboard: live status of every program (total recipients, selected, shipped, delivered, feedback received)
- Program progress bar: percentage complete with milestone markers (Launched, Selections In Progress, Shipping, Delivering, Completed)
- Recipient response feed: live scrollable list of recipient actions (selected gift, submitted message, confirmed address)
- Delivery tracking map: pin map showing delivery locations with status colors (Shipped, In Transit, Delivered)
- Program timeline view: chronological log of all program events (creation, payment, shipments, feedback)
- Real-time updates via WebSocket (Socket.io or Pusher)

**D-5.2: Analytics and Reporting**
- **Executive Dashboard**: revenue (MRR, ARR), program growth, customer acquisition cost, lifetime value, churn rate
- **Program Analytics**: per-program metrics (budget utilization, delivery success rate, average gift value, selection completion rate)
- **Product Analytics**: top products, category performance, margin analysis, slow movers
- **Customer Analytics**: company engagement score, program frequency, average program size, NPS trend
- **CSV/PDF Export**: every report view supports export with date range filter
- **Scheduled Reports**: weekly/monthly email reports to company admins (PDF attached)
- **Custom Date Ranges**: all analytics widgets support custom date pickers with comparison to previous period

**D-5.3: Recipient Feedback System**
- Post-delivery feedback email: "How was your gift?" with 1-5 star rating + optional comment
- Feedback form: rating (stars), gift quality, packaging, delivery experience, would-recommend
- Photo upload: recipient can upload photo of received gift (unboxing)
- Feedback analytics: average rating per program, NPS score, sentiment analysis (keyword extraction from comments)
- Feedback dashboard: admin view of all feedback with filters (program, date range, rating)
- Low-rating alerts: notification to company admin + UVACAS support when rating is 1-2

**D-5.4: Automated Email Notifications**
- Email triggers:
  - Program launched → notification to all recipients
  - Gift selected → confirmation to recipient + notification to admin
  - Gift shipped → tracking link to recipient
  - Gift delivered → delivery confirmation + feedback request (after 24 hours)
  - Budget low → admin notified at 80%, 90%, 100%
  - Program nearing end → admin notified 7 days and 1 day before
- Email preference center: recipient can opt out of marketing emails (transactional emails mandatory)

**D-5.5: Gift Automation (Triggers and Workflows)**
- Trigger types: date-based (birthday, anniversary, holiday), event-based (employee onboarding, work anniversary), manual
- Workflow builder (simplified): trigger → condition → action
  - Example: "When employee work anniversary = 5 years → send premium hamper"
  - Example: "Every Diwali → open program with 500 budget per employee"
- Workflow templates: pre-built templates for common triggers (birthday, anniversary, onboarding, Diwali, Christmas)
- Workflow execution log: each trigger → program creation tracked with status (success, failed, skipped)
- Rate limiting: max 10 programs created per automated workflow per day

**D-5.6: Team Accounts and Permissions**
- Multi-user company accounts: COMPANY_ADMIN can invite team members
- Roles per company: Admin, Manager (create/manage programs), Viewer (read-only analytics), Operator (process orders, manage recipients)
- Permission matrix:
  | Feature | Admin | Manager | Viewer | Operator |
  |---------|-------|---------|--------|----------|
  | View programs | ✓ | ✓ | ✓ | ✓ |
  | Create programs | ✓ | ✓ | ✗ | ✗ |
  | Manage recipients | ✓ | ✓ | ✗ | ✓ |
  | Process orders | ✓ | ✗ | ✗ | ✓ |
  | View analytics | ✓ | ✓ | ✓ | ✗ |
  | Manage team | ✓ | ✗ | ✗ | ✗ |
  | Billing settings | ✓ | ✗ | ✗ | ✗ |
- Audit log for all permission changes: who changed what role for whom, when

**D-5.7: API Foundation**
- Public REST API for program management (for partners, Zapier, Make)
- Endpoints:
  - `GET /api/v1/programs` — list programs
  - `POST /api/v1/programs` — create program
  - `GET /api/v1/programs/:id` — program details
  - `POST /api/v1/programs/:id/recipients` — add recipients
  - `GET /api/v1/products` — list products
  - `POST /api/v1/orders` — create order
  - `GET /api/v1/orders/:id` — order details
- API authentication: API key-based (Bearer token in header)
- Rate limiting: 1000 requests/hour per API key
- Response format: JSON:API specification
- API documentation: Swagger/OpenAPI spec generated from tRPC router definitions

### 9.3 Dependencies

| Dependency | From Phase | Notes |
|-----------|-----------|-------|
| Program engine | Phase 3 | Analytics and dashboards depend on program data |
| Brand store | Phase 4 | Employee flows and choice data feed into platform |
| Email system | Phase 1 | Automated notifications depend on existing email infra |
| User accounts | Phase 1 | Team accounts extend the existing user system |

### 9.4 Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Real-time WebSocket scaling | Medium | Medium | Use Pusher for MVP; migrate to Socket.io + Redis when needed |
| Analytics query performance | High | High | Pre-aggregate tables; materialized views for dashboards |
| Workflow engine complexity | Medium | High | Build simple trigger-action model first; defer complex branching |
| API key security | Low | Critical | Keys are hashed in DB; rotate on compromise; IP allowlisting |

### 9.5 Success Criteria

- Company admin can see real-time program progress (recipient selection → shipped → delivered)
- Analytics dashboard loads in under 2 seconds with accurate data
- Recipient receives email when gift is shipped with tracking link
- Automated workflow creates a program from a template (birthday trigger)
- Team member with Viewer role can see analytics but cannot create programs
- External API call creates a program and returns 201 with correct data

### 9.6 Team Composition

| Role | Allocation | Key Responsibility |
|------|-----------|-------------------|
| Engineering Manager | 100% | Platform feature prioritization, team scalability |
| Senior Full-Stack Engineer 1 | 100% | Real-time tracking + WebSocket + program dashboard |
| Senior Full-Stack Engineer 2 | 100% | Analytics + reporting + performance optimization |
| Frontend Engineer | 100% | Dashboard UI, analytics charts, feedback UI |
| Backend Engineer | 100% | Email automation + workflow engine + team accounts + API |
| Data Engineer (contract) | 100% | Analytics pipeline, materialized views, report generation |
| QA Engineer | 100% | Automation testing, API contract testing, performance testing |
| Technical Writer (part-time) | 50% | API documentation, developer portal content |
| Product Manager | 100% | Feature validation, customer feedback integration |

### 9.7 Estimated Timeline

**28 calendar days** (Weeks 16-19)

| Week | Focus |
|------|-------|
| Week 16 | Real-time program dashboard + tracking + WebSocket infrastructure |
| Week 17 | Analytics + reporting (executive, program, product, customer) |
| Week 18 | Email automation + workflow engine + feedback system |
| Week 19 | Team accounts + permissions + public API + API docs + integration testing |

---

## 10. Phase 6: Enterprise & Scale (Weeks 20-24)

### 10.1 Goal

Build the enterprise-grade features that large corporate clients require: CRM and HRIS integrations, SSO, advanced analytics, audit logging, role-based access, custom SLAs, and performance optimization. This phase is what unlocks enterprise contracts with 500+ employee companies.

### 10.2 Deliverables

**D-6.1: CRM Integrations**
- **Salesforce Integration**:
  - OAuth 2.0 client credentials flow for Salesforce API access
  - Contact sync: UVACAS program recipients ↔ Salesforce Contacts (bidirectional)
  - Campaign sync: UVACAS programs ↔ Salesforce Campaigns
  - Opportunity tracking: program value tracked as Salesforce Opportunity
  - Custom object: UVACAS_Program__c for detailed program data in Salesforce
  - Installation package: managed package for one-click installation
- **HubSpot Integration**:
  - OAuth 2.0 integration with HubSpot Marketplace listing
  - Contact sync: program recipients created as HubSpot Contacts
  - Deal sync: program value tracked as HubSpot Deal
  - Workflow extension: HubSpot workflow action "Create UVACAS Program"
  - Custom event: "Gift Sent" tracked in HubSpot contact timeline

**D-6.2: HRIS Integrations**
- **HiBob Integration**:
  - API-based employee sync (daily cron): employees → recipients
  - Automatic program triggers based on work anniversaries, birthdays, onboarding dates from HiBob
  - Employee attribute mapping: department, location, tenure → program eligibility rules
- **BambooHR Integration**:
  - API-based employee sync
  - Custom field mapping for gifting preferences, dietary restrictions
  - "New Hire" trigger: automatic welcome gift program

**D-6.3: SSO Integration**
- SAML 2.0 identity provider support: Okta, Azure AD, OneLogin, Google Workspace
- OIDC support: generic OpenID Connect provider
- SSO setup flow: admin enters IdP metadata URL → UVACAS generates ACS URL + audience URI → test connection → enable
- Just-in-time (JIT) provisioning: user logs in via SSO → account auto-created with role mapping
- Session enforcement: "Require SSO" toggle in company settings (disables email/password login)
- SSO logout: single logout (SLO) support

**D-10.4: Advanced Analytics**
- **Predictive analytics**: churn prediction (ML model based on engagement, program frequency, feedback), gift preference prediction
- **Cohort analysis**: retention cohorts (companies that started in Q1 vs Q2), behavior cohorts (high vs low engagement)
- **Custom report builder**: drag-and-drop metrics + dimensions + filters → saved reports → scheduled delivery
- **Data warehouse export**: export to Snowflake/BigQuery for enterprise customer data lakes
- **Anomaly detection**: alerts on unusual metrics (sudden drop in deliveries, spike in failed payments)

**D-10.5: Audit Logging**
- Comprehensive audit trail: every state change, API call, admin action, and data export logged
- Log categories: Authentication, User Management, Company, Program, Order, Payment, Settings, API
- Log details: actor ID, action, resource type, resource ID, old value, new value, IP address, user agent, timestamp
- Audit log retention: 90 days hot (PostgreSQL), 2 years warm (S3 + Athena), 7 years cold (Glacier)
- Audit log viewer in admin: search, filter by category/actor/resource, date range, export to CSV
- Alerting: "Admin deleted user" → Slack notification to security team

**D-10.6: Role-Based Access for Enterprises**
- Custom role creation: enterprise admin can define custom roles with granular permissions
- Permission granularity: 50+ individual permissions (e.g., `program:create:with-budget-override`, `recipient:export`, `order:cancel`)
- Role hierarchy: inherit permissions from parent roles, override specific permissions
- Access reviews: quarterly access review workflow (list users + roles → review → confirm/revoke)
- Separation of duties: sensitive actions require two-person approval (e.g., refund > ₹50,000)

**D-10.7: Custom SLAs**
- SLA tiers: Bronze (24h response, 48h resolution), Silver (4h response, 24h resolution), Gold (1h response, 4h resolution), Platinum (15min response, 1h resolution)
- SLA tracking: auto-logged incidents from support tickets, escalations, breach notifications
- SLA dashboard: real-time compliance percentage, active breaches, trend
- Automated escalations: breach → notify next tier support → notify customer
- SLA reporting: monthly SLA compliance report (PDF) sent to enterprise customers

**D-10.8: Performance Optimization**
- Database query optimization: identify slow queries via pg_stat_statements, add missing indexes, rewrite N+1 queries
- API response caching: Redis caching layer for frequently accessed endpoints (products, categories, analytics)
- Image optimization: WebP format, responsive image sets, lazy loading, CDN cache headers
- Bundle optimization: code splitting, tree shaking, dynamic imports, route prefetching
- Lighthouse score target: Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95, Best Practices ≥ 95
- Load testing: k6 scripts for critical paths (program creation, checkout, storefront), target 1000 concurrent users

### 10.3 Dependencies

| Dependency | From Phase | Notes |
|-----------|-----------|-------|
| Platform features (analytics, API) | Phase 5 | Enterprise features extend platform features |
| Team accounts | Phase 5 | RBAC depends on team account structure |
| Program engine | Phase 3 | CRM integration connects program data |
| Email system | Phase 1 | SLA breach notifications via email |

### 10.4 Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| CRM API rate limits | Medium | High | Batch syncs, respect rate limits, queue remaining |
| SSO configuration complexity | High | Medium | Document common IdP configs; provide test IdP for validation |
| Performance regression from analytics | High | Medium | Run k6 tests before each deployment; monitor p95 latency |
| Enterprise sales cycle delays | High | Low | Build features speculatively; validate with 1 design partner |

### 10.5 Success Criteria

- Salesforce records created when UVACAS program is launched (contact, campaign, opportunity)
- Employee syncs from HiBob/BambooHR into UVACAS program within 5 minutes
- SSO login works with Okta and Azure AD (tested)
- Custom report builder generates a saved report with selected metrics
- Audit log captures 100% of state changes across all entities
- Load test handles 1000 concurrent users with < 500ms p95 response time
- Lighthouse score targets met on all major pages

### 10.6 Team Composition

| Role | Allocation | Key Responsibility |
|------|-----------|-------------------|
| Engineering Manager | 100% | Enterprise partner coordination, SLA delivery |
| Senior Full-Stack Engineer 1 | 100% | Salesforce + HubSpot integrations, audit logging |
| Senior Full-Stack Engineer 2 | 100% | SSO integration, RBAC system, enterprise permissions |
| Frontend Engineer | 100% | Custom report builder UI, SLA dashboard, admin audit viewer |
| Backend Engineer | 100% | HRIS integrations, performance optimization, Redis caching |
| DevOps/SRE (contract) | 100% | Load testing, CDN optimization, database performance |
| Data Engineer (contract) | 100% | Advanced analytics, data warehouse export, anomaly detection |
| Security Engineer (contract) | 50% | Audit log architecture, SSO security review |
| QA Engineer | 100% | Enterprise integration end-to-end testing, load testing |
| Technical Writer (part-time) | 50% | Integration documentation, SSO setup guides, API reference |
| Product Manager | 100% | Enterprise requirements gathering, design partner management |

### 10.7 Estimated Timeline

**35 calendar days** (Weeks 20-24)

| Week | Focus |
|------|-------|
| Week 20 | Salesforce integration + HubSpot integration |
| Week 21 | HiBob + BambooHR integrations + SSO (SAML + OIDC) |
| Week 22 | Advanced analytics + custom report builder + audit logging |
| Week 23 | RBAC (custom roles, permissions, access reviews) + custom SLAs |
| Week 24 | Performance optimization + load testing + Lighthouse targets |

---

## 11. Phase 7: Growth & Optimization (Weeks 25-30)

### 11.1 Goal

Build the growth engine — AI-powered curation, personalization, A/B testing, SEO, content marketing, referral systems, and a mobile app. This phase is about scaling user acquisition, improving conversion, and creating viral loops. Every feature here has a direct impact on top-line revenue growth.

### 11.2 Deliverables

**D-11.1: AI-Powered Curation Engine**
- **Recommendation model**: collaborative filtering + content-based filtering for gift recommendations
  - "Customers who bought this also bought..." — transaction-based collaborative filtering
  - "Based on recipient profile..." — content-based (age, occasion, relationship, budget)
  - Hybrid model using weighted ensemble
- **Smart gift finder**: natural language input → AI suggests gifts
  - "I need a Diwali gift for my team of 20 under ₹1,000 each with a traditional theme"
  - Results: ranked list of products with reasoning
- **Automated curation**: AI curates a selection of 5 gifts per recipient based on profile + budget
  - Reduces admin time from 30 minutes to 30 seconds per program
- **Model infrastructure**: Python microservice (FastAPI) deployed on Railway, TensorFlow/PyTorch for model serving
  - Model retrained weekly via cron job
  - A/B test framework for comparing recommendation quality (Phase 7 deliverable)

**D-11.2: Advanced Personalization**
- **Recipient preference profiling**: gather preference data from past selections, feedback, direct input
  - Preference dimensions: style (modern/traditional), categories (food, tech, home), price sensitivity
- **Dynamic gift presentation**: reorder gift options based on predicted preference (highest predicted preference first)
- **Personalized email content**: gift recommendations in email based on recipient profile
  - Click-through rate target: ≥ 15% (baseline: 8% for non-personalized)
- **Occasion-specific personalization**: different recommendations for Diwali vs. Birthday vs. Anniversary

**D-11.3: A/B Testing Infrastructure**
- **Experimentation platform**: built-in A/B test framework (Statsig integration or custom)
  - Feature flag system: enable/configure/roll out features by percentage
  - Traffic splitting: 50/50, 75/25, 90/10 splits across any dimension (user, company, program)
- **Metric tracking**: automated tracking of all success metrics (conversion, revenue, engagement, NPS)
  - Primary metric, secondary metrics, guardrail metrics
  - Statistical significance calculation (p < 0.05, minimum detectable effect: 5%)
- **Experiment dashboard**: list all active/completed/draft experiments with results
  - Visualizer: conversion rates, confidence intervals, running time
  - Decision: "Declare Winner" or "Stop — No Significant Difference"
- **Integration points**: program wizard, storefront, emails, pricing page, onboarding flow

**D-11.4: SEO Optimization**
- **Technical SEO**:
  - Server-side rendering (SSR) for all product and category pages (already in Next.js App Router)
  - Dynamic sitemap generation: products, categories, collections, brand stores
  - robots.txt per environment
  - Canonical URLs, hreflang tags, Open Graph tags, Twitter cards
  - Structured data (JSON-LD): Product, Organization, BreadcrumbList, FAQPage
  - Core Web Vitals optimization: LCP < 2.5s, FID < 100ms, CLS < 0.1
- **Content SEO**:
  - Blog section: UVACAS gifting guides, occasion guides, corporate gifting best practices
  - Category landing pages: SEO-optimized content blocks
  - Product page SEO: unique meta descriptions, keyword-rich titles, alt text on images
- **Local SEO**: city-specific pages for major Indian markets (Mumbai, Delhi, Bangalore, Pune, Hyderabad, Chennai, Kolkata)

**D-11.5: Content Marketing System**
- **Blog CMS**: headless CMS (Contentlayer or Sanity) for blog management
  - Categories, tags, authors, featured images, reading time
  - SEO metadata editor per post
  - Content calendar: scheduled publishing
- **Lead generation**: blog → newsletter signup → email nurture sequence → demo request
  - Newsletter signup embedded in blog sidebar and footer
  - "Download Corporate Gifting Guide" content offer
- **Case studies**: customer success story template with metrics
  - Format: challenge → solution → results (with real numbers)
  - PDF download version for sales materials

**D-11.6: Referral/Affiliate System**
- **Customer referral program**: existing customers can refer other companies
  - Referrer gets 1 month free platform fee
  - Referee gets 10% off first program
  - Referral link: `app.uvacas.com/refer?code=REF123`
  - Tracking dashboard: sent, clicked, signed up, active
- **Affiliate program** (Phase 8 refinement):
  - Affiliate dashboard: links, commissions, payouts
  - Commission structure: 5% of program value for first 3 months
  - Affiliate payout: monthly, min ₹5,000 threshold, bank transfer
  - Cookie attribution: 30-day window, last-click attribution

**D-11.7: Mobile App (PWA First, Native Later)**
- **PWA (Progressive Web App)**:
  - Service worker: offline support for store browsing, cached products
  - Web manifest: app icon, splash screen, theme color
  - Push notifications: gift received, order update, delivery notification
  - Add to Home Screen prompt
  - Target: 4.0+ Lighthouse PWA score
- **Native app architecture** (React Native or Flutter):
  - Phase 7: PWA only
  - Native development scheduled for Phase 7 extension (if PWA adoption > 30% of mobile users)
  - Core screens: storefront, gift selection, order tracking, profile

### 11.3 Dependencies

| Dependency | From Phase | Notes |
|-----------|-----------|-------|
| Analytics pipeline | Phase 5 | A/B testing needs analytics data |
| Storefront | Phase 4 | Personalization affects storefront experience |
| Program data (historical) | Phase 3 | AI model needs transaction history from Phase 3+ |
| API foundation | Phase 5 | Referral system needs API endpoints |
| Email system | Phase 1 | Personalized emails, referral emails |

### 11.4 Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| AI model accuracy low at launch | High | High | Start with rule-based recommendations; add ML after 1000+ programs |
| A/B testing statistical errors | Medium | Medium | Use Statsig for proper statistical framework; educate team on peeking |
| Content marketing slow to show ROI | High | Low | Measure leading indicators (blog traffic, email signups) not just MQLs |
| PWA adoption low | Medium | Low | Measure PWA usage; decision point for native investment |

### 11.5 Success Criteria

- AI recommendations selected in 60%+ of programs created post-launch
- Personalized email click-through rate ≥ 15% (vs 8% baseline)
- A/B testing infrastructure running 2+ concurrent experiments by end of Phase 7
- Organic traffic from SEO: 5000+ monthly visitors by 3 months post-launch
- Referral program generates 10%+ of new customer acquisitions
- PWA Lighthouse score ≥ 4.0

### 11.6 Team Composition

| Role | Allocation | Key Responsibility |
|------|-----------|-------------------|
| Engineering Manager | 100% | AI roadmap, experiment prioritization, growth metrics |
| Senior Full-Stack Engineer 1 | 100% | AI curation engine + model serving infrastructure |
| Senior Full-Stack Engineer 2 | 100% | A/B testing infrastructure + personalization engine |
| Frontend Engineer | 100% | SEO optimization + PWA + content CMS UI |
| Backend Engineer | 100% | Referral/affiliate system + content API |
| AI/ML Engineer (contract) | 100% | Recommendation model development + training pipeline |
| Data Engineer (contract) | 50% | A/B test data pipeline + personalization data |
| Content Strategist (part-time) | 100% | Blog content, SEO strategy, case study production |
| Technical Writer (part-time) | 25% | API docs for referral, affiliate documentation |
| QA Engineer | 100% | A/B test validation, SEO audit, PWA testing |
| Product Manager | 100% | Growth metric ownership, experiment design |

### 11.7 Estimated Timeline

**42 calendar days** (Weeks 25-30)

| Week | Focus |
|------|-------|
| Week 25 | AI curation engine: recommendation model training + serving infrastructure |
| Week 26 | AI curation integration + advanced personalization + rule-based fallback |
| Week 27 | A/B testing infrastructure (feature flags, experiment dashboard, metric tracking) |
| Week 28 | SEO optimization (technical + content + local) + blog CMS |
| Week 29 | Referral/affiliate system + content marketing system + case studies |
| Week 30 | PWA implementation + performance optimization + growth metric review |

---

## 12. Phase 8: Ecosystem (Weeks 31-36+)

### 12.1 Goal

Build the UVACAS ecosystem — vendor marketplace, API marketplace for partners, international delivery, multi-language support, compliance certifications, and a comprehensive security audit. This phase positions UVACAS as a platform (not just a product) with network effects and global reach.

### 12.2 Deliverables

**D-12.1: Vendor Marketplace (Third-Party Products)**
- **Vendor onboarding portal**:
  - Vendor registration: company info, GST, product catalog, pricing, shipping capabilities
  - Vendor verification: document upload → admin verify → vendor activated
  - Vendor dashboard: orders received, fulfillment status, earnings, payout history
- **Product listing by vendors**: vendors upload their products to UVACAS marketplace
  - Product auto-approval or manual review (configurable per vendor tier)
  - Vendor sets: price, MOQ, delivery SLA, return policy, commission rate
- **Commission engine**: platform takes commission per product sold
  - Commission models: fixed %, tiered (higher volume = lower %), flat fee
  - Automated commission calculation per order
  - Vendor payout: monthly, min ₹5,000 threshold, auto-triggered
- **Vendor management for admins**:
  - Vendor list: verification, suspension, commission override
  - Vendor performance dashboard: on-time delivery rate, quality rating, cancellation rate
  - Vendor rating system: based on fulfillment performance + admin rating
- **Inventory sync**: vendor updates inventory → UVACAS catalog updated in near real-time

**D-12.2: API Marketplace for Partners**
- **Partner portal**: partners register, get API keys, access documentation, test endpoints
- **API products**:
  - Gift catalog API: search, filter, get product details
  - Program creation API: create and manage gifting programs programmatically
  - Order status API: track orders, get delivery status
  - Recipient management API: bulk import, manage recipients
  - Analytics API: program performance, engagement metrics
- **API monetization**: free tier (1000 requests/month), Pro ($99/month, 50k requests), Enterprise (custom)
- **API usage dashboard**: request count, error rate, latency p50/p95/p99, active keys
- **Webhook system**: partners can subscribe to events (program.launched, order.shipped, gift.delivered)
- **Zapier integration**: UVACAS as Zapier app (trigger: new program, action: create recipient)

**D-12.3: International Delivery Network**
- **International shipping partners**: integration with ShipRocket International, DHL, FedEx, Aramex
- **Country-specific restrictions**: customs rules, prohibited items, duty-free limits per country
  - Database table: `country_shipping_rules( country, max_weight, prohibited_items[], duty_threshold, estimated_delivery_days )`
- **International pricing**: additional shipping costs, currency conversion (INR → USD/AED/SGD/GBP)
  - Display prices in local currency where possible
- **Tracking**: international tracking numbers, multi-carrier tracking updates
- **Delivery SLA**: country-specific delivery estimates shown at checkout
  - "Delivered within 5-7 business days to UAE"
  - "Delivered within 10-14 business days to USA"
- **Top international markets**: UAE (largest Indian expat market), USA, UK, Singapore, Australia, Canada

**D-12.4: Multi-Language Support**
- **i18n framework**: next-intl for internationalization
- **Language packs**: Hindi (primary), Gujarati, Marathi, Tamil, Telugu, Kannada, Bengali
  - All UI strings externalized to JSON locale files
  - Translation management: Lokalise or Crowdin for translation workflow
- **RTL support**: Arabic (+ other RTL languages if expanding to Middle East)
- **Locale-specific formatting**: date formats, currency symbols, number formatting, address formats
- **Content localization**: product descriptions, email templates, blog content
  - Phase 1: machine translation + human review
  - Phase 2: professional translation for top 50 products + all UI
- **Language selector**: stored in user profile, persisted in session

**D-12.5: Compliance Certifications**
- **SOC 2 Type II**:
  - SOC 2 readiness assessment (external auditor)
  - Control implementation: access control, change management, data encryption, availability, confidentiality
  - Evidence collection: automated via Drata or Vanta
  - Audit period: 3-6 months of operational evidence
  - Target: SOC 2 Type II report issued by end of Phase 8
- **ISO 27001**:
  - ISMS (Information Security Management System) documentation
  - Risk assessment + treatment plan
  - Internal audit → external certification audit
  - Can run in parallel with SOC 2 (share 70% of evidence)
- **GDPR compliance**:
  - Data processing agreement (DPA) for EU customers
  - Right to erasure (account deletion endpoint)
  - Data portability (export all user data as JSON)
  - Cookie consent management
- **Indian data localization**: ensure all Indian user data stored in India (Neon regions)
- **Certification timeline**: SOC 2 audit begins Week 32, report by Week 44; ISO 27001 by Week 48

**D-12.6: Advanced Security Audit**
- **Penetration testing**: third-party pen test (Crisp or TAC Security)
  - OWASP Top 10 testing: SQL injection, XSS, CSRF, SSRF, IDOR, authentication bypass
  - API security testing: rate limiting bypass, JWT manipulation, mass assignment
  - Infrastructure testing: S3 bucket permissions, Vercel deployment security, Redis exposure
  - Report + remediation plan → fix critical/high findings → re-test
- **Bug bounty program** (Phase 8+, optional):
  - HackerOne or Bugcrowd private program
  - Scope: web app + API + mobile endpoints
  - Bounties: ₹5,000 - ₹50,000 based on severity
- **Security monitoring enhancements**:
  - WAF (Cloudflare or AWS WAF) if self-hosting
  - IP allowlisting for admin panel
  - Session anomaly detection (new device, new location, new IP)
  - Automated incident response: detected breach → isolate account → notify security team
- **Compliance automation**:
  - Automated evidence collection for SOC 2/ISO 27001
  - Policy violation alerts
  - Quarterly access reviews

### 12.3 Dependencies

| Dependency | From Phase | Notes |
|-----------|-----------|-------|
| API foundation | Phase 5 | API marketplace extends existing APIs |
| Program engine + orders | Phase 3 | Vendor marketplace processes orders |
| File upload infrastructure | Phase 1 | Vendors upload product images |
| Email system | Phase 1 | Vendor notifications, payout confirmations |
| Performance optimization | Phase 6 | Marketplace handles higher traffic volumes |
| Advanced analytics | Phase 6 | Vendor performance dashboards |

### 12.4 Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| SOC 2 audit reveals gaps | Medium | High | Pre-audit readiness check; remediate before full audit |
| International shipping reliability | High | High | Multiple carrier partners; insurance on all shipments |
| Vendor product quality inconsistent | High | Medium | Rating system; quality thresholds; sample checks |
| Translation quality poor for regional languages | Medium | Medium | Professional translation + community review; iterative improvement |
| API marketplace adoption slow | Medium | Low | Free tier; Zapier integration drives initial adoption |

### 12.5 Success Criteria

- 10+ vendors onboarded with active product listings
- API marketplace has 5+ active partners making 10,000+ requests/month
- International delivery available to 10+ countries with reliable tracking
- Platform supports 5+ Indian languages + English
- SOC 2 Type II audit in progress (evidence collection started)
- Penetration test completed with no critical or high findings

### 12.6 Team Composition

| Role | Allocation | Key Responsibility |
|------|-----------|-------------------|
| Engineering Manager | 100% | Compliance timeline management, partner coordination |
| Senior Full-Stack Engineer 1 | 100% | Vendor marketplace + commission engine + vendor portal |
| Senior Full-Stack Engineer 2 | 100% | API marketplace + webhook system + Zapier integration |
| Frontend Engineer | 100% | Vendor dashboard, partner portal, i18n UI, RTL support |
| Backend Engineer | 100% | International shipping integration, multi-language, localization |
| DevOps/SRE (contract) | 100% | Security audit remediation, compliance automation, WAF |
| Security Engineer (contract) | 100% | Penetration testing management, SOC 2/ISO 27001 evidence |
| QA Engineer | 100% | i18n testing, API marketplace testing, vendor workflow testing |
| Technical Writer (part-time) | 50% | API documentation, vendor onboarding guide, compliance docs |
| Product Manager | 100% | Partner ecosystem development, compliance coordination |

### 12.7 Estimated Timeline

**42+ calendar days** (Weeks 31-36, extends beyond for compliance)

| Week | Focus |
|------|-------|
| Week 31 | Vendor marketplace: vendor onboarding + product listing + commission engine |
| Week 32 | Vendor dashboard + admin vendor management + inventory sync |
| Week 33 | API marketplace: partner portal + API key management + usage analytics |
| Week 34 | Webhook system + Zapier integration + API documentation |
| Week 35 | International shipping integration (ShipRocket, DHL, FedEx) + country rules |
| Week 36 | Multi-language support: i18n framework + 5 language packs + RTL |
| Week 37+ | SOC 2 readiness + ISO 27001 ISMS + penetration test |

---

## 13. Milestone Map

| Milestone | Date (from Phase 0 start) | Phase | Significance |
|-----------|--------------------------|-------|--------------|
| **M0: Development Foundation** | Week 2 (Day 14) | 0 | Repo, CI/CD, design system, Docker — dev environment ready |
| **M1: Platform Backbone** | Week 5 (Day 35) | 1 | Auth, DB, file upload, email, admin panel — infra complete |
| **M2: Catalog Live** | Week 8 (Day 56) | 2 | 1,000+ products with search, categories, pricing |
| **M3: MVP LAUNCH 🚀** | Week 12 (Day 84) | 3 | Program creation, payments, orders — customer-ready |
| **M4: Brand Store Live** | Week 15 (Day 105) | 4 | White-label stores, choice-based gifting — enterprise-ready |
| **M5: Platform Maturity** | Week 19 (Day 133) | 5 | Real-time tracking, analytics, automation, team accounts |
| **M6: Enterprise Ready** | Week 24 (Day 168) | 6 | CRM/HRIS/SSO integrations, RBAC, SLAs, audit |
| **M7: Growth Engine** | Week 30 (Day 210) | 7 | AI curation, A/B testing, SEO, referral, PWA |
| **M8: Platform Ecosystem** | Week 36+ (Day 252+) | 8 | Vendor marketplace, API marketplace, international, compliance |

---

## 14. Go/No-Go Gates

Each gate is a decision point where stakeholders review outcomes and decide whether to proceed, pivot, or stop.

### Gate 0: End of Phase 0 (Week 2)

| Criterion | Minimum | Stretch |
|-----------|---------|---------|
| CI pipeline green on 3 consecutive PRs | Required | Required |
| Design system in Storybook with 5 components | Required | 10+ components |
| New dev setup time ≤ 10 minutes | Required | ≤ 5 minutes |
| Docker compose runs on 2 team machines | Required | All machines |

**Go**: Pass all minimum criteria. **No-Go**: CI unstable or setup time > 30 minutes — extend Phase 0 by 1 week.

### Gate 1: End of Phase 1 (Week 5)

| Criterion | Minimum | Stretch |
|-----------|---------|---------|
| Register → verify → login → access dashboard | Required | Required |
| Admin can view users, companies, verify company | Required | Required |
| File upload → S3 → Cloudinary → URL stored | Required | Required |
| Email sent and delivered in < 30 seconds | Required | < 10 seconds |
| Staging env fully operational | Required | Auto-deploy from develop |

**Go**: All minimum criteria met. **No-Go**: Auth flow broken or email not delivering — fix before proceeding.

### Gate 2: End of Phase 2 (Week 8)

| Criterion | Minimum | Stretch |
|-----------|---------|---------|
| Admin creates, edits, publishes products | Required | Required |
| Search returns results in < 200ms | Required | < 100ms |
| 1,000+ products seeded | Required | 2,000+ products |
| CSV import processes 500 products in < 60s | Required | < 30s |

**Go**: Pass. **No-Go**: Search broken or insufficient seed data — resolve before Phase 3.

### Gate 3: End of Phase 3 — MVP LAUNCH (Week 12) 🚀

| Criterion | Minimum | Stretch |
|-----------|---------|---------|
| Complete program creation flow works end-to-end | Required | Required |
| Razorpay payment processes and refunds | Required | 3 payment methods tested |
| Order management: create → confirm → ship → deliver | Required | With tracking integration |
| 3 beta customers with active programs | Required | 5+ beta customers |
| Dashboard loads in < 2 seconds | Required | < 1 second |
| Payment failure recovery works | Required | Auto-retry + manual button |

**Go**: At least 3 beta customers with active paid programs. **No-Go**: Payment or order flow has P0 bug — do not launch publicly.

### Gate 4: End of Phase 4 (Week 15)

| Criterion | Minimum | Stretch |
|-----------|---------|---------|
| Brand store setup completed in < 30 minutes | Required | < 15 minutes |
| Employee logs in with magic link, selects gift | Required | Required |
| Budget management works for all scenarios | Required | Edge cases tested |
| 3 beta stores live with active employee selection | Required | 5+ beta stores |

**Go**: Pass. **No-Go**: Store setup wizard broken or employee flow incomplete.

### Gate 5: End of Phase 5 (Week 19)

| Criterion | Minimum | Stretch |
|-----------|---------|---------|
| Real-time dashboard updates via WebSocket | Required | WebSocket on all program pages |
| All 4 analytics dashboards load < 2s | Required | < 1s for exec dashboard |
| Automated email notifications for all triggers | Required | Delivery tracking > 95% |
| Team accounts with all 4 roles functional | Required | With permissions audit |
| Public API: programs CRUD returns 201 | Required | 5 endpoint minimum |

**Go**: Pass. **No-Go**: Analytics inaccurate (> 5% deviation) or team accounts broken.

### Gate 6: End of Phase 6 (Week 24)

| Criterion | Minimum | Stretch |
|-----------|---------|---------|
| Salesforce integration creates contact + campaign | Required | + opportunity tracking |
| SSO works with Okta and Azure AD | Required | + Google Workspace |
| Audit log captures all state changes | Required | With export |
| k6 load test: 1000 concurrent users, p95 < 500ms | Required | p95 < 200ms |
| Lighthouse: Perf ≥ 85, Acc ≥ 90, SEO ≥ 90 | Required | Perf ≥ 90, Acc ≥ 95, SEO ≥ 95 |

**Go**: All minimums met. **No-Go**: Load test fails or SSO broken with a major IdP.

### Gate 7: End of Phase 7 (Week 30)

| Criterion | Minimum | Stretch |
|-----------|---------|---------|
| AI recommendations selected in 40%+ of new programs | Required | 60%+ |
| A/B testing infra running 2+ experiments | Required | 5+ concurrent experiments |
| SEO organic traffic: 2000+ monthly visitors | Required | 5000+ monthly visitors |
| Referral program live with tracking | Required | 10%+ of new signups from referral |
| PWA Lighthouse ≥ 3.5 | Required | ≥ 4.0 |

**Go**: AI adoption > 40%. **No-Go**: AI model not improving conversion — revert to rule-based, diagnose.

### Gate 8: End of Phase 8 (Week 36+)

| Criterion | Minimum | Stretch |
|-----------|---------|---------|
| 10+ vendors onboarded with active listings | Required | 25+ vendors |
| API marketplace: 5+ partners, 10k+ requests/month | Required | 20+ partners |
| International delivery to 5+ countries | Required | 10+ countries |
| 5+ Indian languages supported | Required | 8+ languages |
| SOC 2 Type II audit in progress | Required | ISO 27001 audit in progress |
| Penetration test: 0 critical, 0 high findings | Required | All medium findings closed |

**Go**: All minimum criteria met. **No-Go**: SOC 2 reveals critical gaps or pen test has critical findings — remediate.

---

## 15. Risk Register

| ID | Risk | Phase(s) | Category | Likelihood | Impact | Score | Mitigation | Owner | Status |
|----|------|---------|----------|-----------|--------|-------|------------|-------|--------|
| R-001 | Key engineer leaves during critical phase (3-4) | 0-8 | People | Low | Critical | 12 | Cross-train all features; document all code; maintain senior + mid pairing | EM | Active |
| R-002 | MVP scope creep delays Phase 3 launch | 3 | Process | High | Critical | 16 | Freeze scope at Week 9.5; defer any non-critical to v1.1 tag | PM | Active |
| R-003 | Payment gateway (Razorpay) integration delays | 3 | External | Medium | High | 12 | Start integration in Week 10; have test keys by Week 9; manual reconciliation as fallback | EM | Active |
| R-004 | Database performance degrades under load (Phase 3+) | 3-8 | Technical | Medium | High | 12 | Index strategy in Phase 1; query monitoring in Phase 3; scaling plan in Phase 6 | Sr. Eng | Active |
| R-005 | Search relevance poor leading to poor UX | 2-3 | Technical | Medium | Medium | 8 | Allocate 5 days for tuning; Meilisearch as dedicated search engine | Sr. Eng | Active |
| R-006 | Email deliverability issues (landing in spam) | 1-8 | External | Medium | Medium | 8 | Resend warm-up; SPF/DKIM/DMARC setup; dedicated IP if needed | DevOps | Active |
| R-007 | SSO configuration complexity for enterprise customers | 6 | Technical | High | Medium | 8 | Document top 3 IdPs; provide test IdP for self-validation; support team training | Sr. Eng | Active |
| R-008 | AI recommendation model accuracy low at launch | 7 | Technical | High | High | 12 | Start with rule-based fallback; set conservative expectations; measure and iterate | AI/ML Eng | Active |
| R-009 | SOC 2 audit reveals significant gaps | 8 | Compliance | Medium | Critical | 12 | Pre-audit readiness in Week 31-32; hire external auditor for readiness assessment | EM | Active |
| R-010 | International shipping reliability (damage, delays) | 8 | External | High | High | 16 | Multiple carrier partners; insurance on all shipments; proactive tracking + notifications | EM | Active |
| R-011 | Team burnout during Phase 3 (crunch time) | 3 | People | Medium | Medium | 8 | No overtime culture; realistic sprint planning; buffer in Week 12 for recovery | EM | Active |
| R-012 | Cloud costs exceed budget | 1-8 | Financial | Medium | Medium | 8 | Cost monitoring dashboard; reserved instances for predictable load; budget alerts | DevOps | Active |
| R-013 | Third-party API deprecations (Razorpay, Resend, Cloudinary) | 1-8 | External | Low | High | 8 | Abstract third-party interactions behind interfaces; monitor changelogs; have alternatives | Sr. Eng | Active |
| R-014 | Data privacy regulation changes (DPDP Act India) | 6-8 | Legal | Medium | High | 12 | Legal counsel for DPDP compliance; data localization; consent management | PM | Monitor |
| R-015 | Vendor marketplace quality control | 8 | Product | High | Medium | 8 | Rating system; quality threshold; sample checks; vendor suspension process | PM | Active |

### Risk Scoring Matrix

Likelihood × Impact: Low (1-4), Medium (5-9), High (10-12), Critical (13-16+)

| Likelihood ↓ Impact → | Low (1) | Medium (2) | High (3) | Critical (4) |
|----------------------|---------|-----------|---------|-------------|
| **High (4)** | 4 | 8 | 12 | **16** |
| **Medium (3)** | 3 | 6 | 9 | 12 |
| **Low (2)** | 2 | 4 | 6 | 8 |
| **Very Low (1)** | 1 | 2 | 3 | 4 |

---

## 16. Technical Debt Register

| ID | Debt Item | Phase Created | Type | Estimated Effort | Impact | Resolution Plan | Target Phase |
|----|----------|-------------|------|-----------------|--------|----------------|-------------|
| TD-001 | No automated end-to-end tests for program creation | 3 | Testing | 5 days | High | Cypress E2E test suite for all program flows | 4 |
| TD-002 | PostgreSQL full-text search lacks relevance tuning | 2 | Performance | 3 days | Medium | Migrate to Meilisearch or tune FTS config | 5 |
| TD-003 | CSV upload parser uses basic CSV parser (edge cases) | 3 | Reliability | 2 days | Medium | Replace with Papa Parse with comprehensive validation | 4 |
| TD-004 | No API rate limiting on public endpoints | 5 | Security | 2 days | High | Add Upstash rate limiter to all public API routes | 6 |
| TD-005 | Admin panel uses hardcoded data for analytics | 1 | Data | 4 days | Medium | Connect to live analytics pipeline | 5 |
| TD-006 | Payment webhooks lack idempotency keys | 3 | Reliability | 1 day | Critical | Implement idempotency key verification | 4 |
| TD-007 | No database migration rollback strategy | 1 | Process | 2 days | Medium | Add Prisma migrate down script + CI rollback step | 4 |
| TD-008 | NextAuth.js session stored in JWT (no DB sessions) | 1 | Security | 3 days | Low | Add option for database sessions for enterprise | 6 |
| TD-009 | Product images not using responsive sizes | 2 | Performance | 2 days | Medium | Add Cloudinary responsive image transformations | 6 |
| TD-010 | Monorepo build times slowing down (5+ minutes) | 0 | Performance | 3 days | Medium | Remote caching (Turborepo + Vercel); split workspace | 7 |
| TD-011 | No database connection pooling for serverless | 1 | Performance | 1 day | High | Configure Prisma with PgBouncer connection pooling | 4 |
| TD-012 | Error messages leak implementation details in API | 5 | Security | 1 day | High | Sanitize error messages; implement consistent error format | 6 |
| TD-013 | No automated database backup restore test | 1 | Reliability | 1 day | Critical | Monthly restore drill; document process | 4 |
| TD-014 | CSS bundle size growing (300KB+) | 0 | Performance | 2 days | Medium | Tree-shake Tailwind; purge unused styles; code-split CSS | 6 |
| TD-015 | Email templates are inline-HTML (no template engine) | 1 | Maintainability | 3 days | Low | Migrate to React Email for type-safe email templates | 5 |

### Technical Debt Policy

- **Critical debt**: Must be resolved within 1 phase of creation
- **High debt**: Must be resolved within 2 phases
- **Medium debt**: Must be resolved within 3 phases
- **Low debt**: Can be resolved when convenient (during refactoring sprints)
- Every phase allocates 15% of engineering capacity to technical debt reduction
- Tech debt is tracked in Linear with `#debt` label and severity tag

---

## 17. Testing Strategy

### 17.1 Testing by Phase

| Phase | Unit Tests | Integration Tests | E2E Tests | Performance Tests | Security Tests | Acceptance Tests |
|-------|-----------|-----------------|-----------|-------------------|---------------|------------------|
| 0 | CI/CD pipeline tests | Docker compose test | — | — | — | Dev setup validation |
| 1 | Auth flows, DB queries, email | Auth API + DB migration | Register → login → dashboard | — | Auth security scan | Auth flow sign-off |
| 2 | Product CRUD, search, pricing | Search API, import pipeline | Admin creates product → appears in search | Search latency (<200ms) | Input validation | Catalog sign-off |
| 3 | Program logic, payment calc | Payment gateway + webhook | Complete program creation → payment → order | Checkout flow load test | Payment flow security | MVP launch sign-off |
| 4 | Budget calc, theme engine | Store setup + employee flow | Store setup → employee selects → order placed | Storefront load test | XSS in store customization | Store sign-off |
| 5 | Analytics queries, email triggers | WebSocket, real-time updates | Dashboard loads → analytics accurate | Dashboard p95 < 2s | API authentication | Platform sign-off |
| 6 | SSO logic, RBAC permissions | CRM/HRIS sync, SAML flow | SSO login → RBAC enforced → audit log | k6: 1000 concurrent users | Pen test scope prep | Enterprise sign-off |
| 7 | Recommendation model (offline) | A/B test infra, referral | AI recommends → user selects → tracked | Model inference < 100ms | PWA security audit | Growth sign-off |
| 8 | Vendor commission calc | International shipping API | Vendor onboards → product sold → delivered | Marketplace load test | Full penetration test | Ecosystem sign-off |

### 17.2 Testing Tools

| Type | Tool | Configuration |
|------|------|-------------|
| Unit testing | Vitest | `packages/*` and `apps/web` — co-located with source (`*.test.ts`) |
| Component testing | Testing Library + Storybook | Interactive stories; axe-core for accessibility |
| Integration testing | Vitest + Supertest | API endpoint testing with test database |
| E2E testing | Playwright | `apps/web/e2e/` — critical paths: program creation, store checkout, admin panel |
| Performance testing | k6 | `tests/performance/` — program creation, search, checkout, storefront |
| Security testing | OWASP ZAP | Weekly scan of staging; full scan before Phase 8 |
| Visual regression | Percy or Chromatic | Storybook visual diffs on every PR |
| Accessibility testing | axe-core + Lighthouse CI | Enforce in CI: max 10 violations per page |
| API contract testing | Zod validation (runtime) + API spec tests | Every endpoint validates input/output against schema |

### 17.3 Testing Cadence

| Frequency | Activity | Owner |
|-----------|----------|-------|
| Every PR | Unit tests + component tests + lint + typecheck | CI |
| Every PR | Visual regression (affected components) | CI (Chromatic) |
| Every PR | API contract validation | CI |
| Every staging deploy | E2E critical path suite (30 min) | CI |
| Daily | E2E full suite (60 min, overnight) | CI (scheduled) |
| Weekly | Performance benchmark comparison | DevOps |
| Weekly | Accessibility scan | DevOps |
| Monthly | Security scan + dependency audit | DevOps / Security |
| Per phase | Penetration test (if Phase 6+) | External auditor |
| Per phase | Load test with target concurrency | DevOps |

### 17.4 Test Environments

| Environment | Purpose | Data | Deploy Frequency |
|------------|---------|------|-----------------|
| `local` | Developer testing | Seed data (100 products) | Manual |
| `review` | PR preview | Seed data (100 products) | Every PR |
| `staging` | Integration testing | Anonymized production data clone | Every merge to `develop` |
| `production` | Live | Real data | Merge to `main` |

### 17.5 Testing Principles

1. **Test behavior, not implementation** — test what the user sees and does, not internal function calls
2. **Every PR must include tests** — no test = no merge (enforced by CI)
3. **Critical paths get E2E coverage** — program creation, checkout, store selection are non-negotiable
4. **Test data is deterministic** — seed data is version-controlled and reproducible
5. **Flaky tests block deployments** — any flaky test must be fixed or quarantined within 24 hours
6. **Performance budgets are enforced** — failing regression = blocked merge

---

## 18. Post-Launch Operations

### 18.1 On-Call Rotation

- **Phase 3-4**: EM + 1 Sr. Engineer on-call (24/7 pager, 30-min response SLA)
- **Phase 5+**: Full rotation schedule: 1 week per engineer, 15-min response SLA for P0 incidents
- **Incident response**: P0 (platform down) → 15-min acknowledgement, 1-hr mitigation target
- **Postmortem**: Within 48 hours of any P0/P1 incident, blameless postmortem published in `docs/postmortems/`

### 18.2 Monitoring & Alerting

- **APM**: DataDog for request tracing, error tracking, database query performance
- **Uptime monitoring**: Instatus public status page + Datadog synthetic checks (5-min intervals)
- **Alert thresholds**:
  - p95 API latency > 500ms → Slack alert
  - Error rate > 1% → Slack + PagerDuty alert
  - Payment failure rate > 5% → PagerDuty critical alert
  - Database CPU > 80% → Slack + PagerDuty
  - Disk space < 20% → Slack alert
- **Business alerts**:
  - 0 orders processed in 4 hours (during business hours) → Slack
  - Payment gateway unreachable > 5 min → PagerDuty
  - Email bounce rate > 5% → Slack

### 18.3 Release Cadence

| Phase | Deploy Frequency | Release Process |
|-------|-----------------|----------------|
| 0-2 | Multiple times per day | Direct merge to main → auto-deploy staging → verify → promote to production |
| 3-4 | Daily | Feature-flagged; merge window 10 AM-4 PM IST |
| 5-6 | Weekly (Tues/Thurs) | Release branch; QA sign-off; canary deploy (10% → 50% → 100%) |
| 7-8 | Bi-weekly | Release branch; QA + PM sign-off; staged rollout over 48 hours |

### 18.4 Versioning Strategy

- **Semantic versioning**: `MAJOR.MINOR.PATCH`
- **Major**: Breaking API changes, database migrations requiring downtime
- **Minor**: New features, backward-compatible API additions
- **Patch**: Bug fixes, security patches, performance improvements
- **Pre-release tags**: `-alpha`, `-beta`, `-rc.1` for staging/testing

---

*This Development Roadmap is a living document. Update it after every phase retrospective to reflect actual timelines, lessons learned, and revised estimates. The Milestone Map and Budget Estimation sections should be recalculated at each Go/No-Go gate.*
