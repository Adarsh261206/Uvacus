# UVACAS Gifting Solution — Enterprise Product Blueprint V3

## Production-Ready Single Source of Truth

---

**Version:** 3.0.0
**Status:** IMPLEMENTATION APPROVED
**Architecture Freeze:** Final. All decisions locked.
**Critical Issues:** 0
**Blueprint V2 Status:** OBSOLETE

---

## 1. Architecture Freeze — Final Decisions

| Decision | Choice | Rationale | ADR |
|----------|--------|-----------|-----|
| **API Strategy** | tRPC + OpenAPI bridge | End-to-end type safety for first-party. OpenAPI layer for third-party SDKs. Dual surface explicitly managed. | ADR-001 |
| **Database Hosting** | AWS RDS PostgreSQL 16 | Full control, pgcrypto, partitioning, RLS. Supabase insufficient for multi-tenant RLS requirements. | ADR-002 |
| **Monorepo** | Turborepo + pnpm workspaces | Fastest incremental builds, native TypeScript support, established Next.js ecosystem. | ADR-003 |
| **State Management** | Zustand (client) + TanStack Query (server) | Zustand for UI state, TanStack Query for server cache. No Jotai — Zustand simpler for cross-feature stores. | ADR-004 |
| **CSS** | Tailwind v4 + Radix UI primitives | Zero runtime CSS, design token integration, accessible primitives. No CSS modules, no styled-components. | ADR-005 |
| **Testing** | Vitest (unit) + Playwright (E2E) + k6 (load) | Vitest is ESM-native and faster than Jest. Playwright for cross-browser E2E. | ADR-006 |
| **Queue** | BullMQ + Redis (single ioredis client) | Single Redis client for both cache and queues. No Upstash Redis — direct ioredis for full control. | ADR-007 |
| **Email** | Resend (transactional) + React Email | Best deliverability for Indian ISPs, React Email for type-safe templates. | ADR-008 |
| **Rendering** | ISR + PPR + CSR hybrid | Catalog: ISR with PPR. Wizard: CSR. Marketing: ISR. Auth: CSR. No plain SSR — it is wasteful. | ADR-009 |
| **Auth** | Auth.js v5 (JWT in httpOnly cookies) + TOTP MFA | JWT in httpOnly, Secure, SameSite=Strict. LocalStorage never used for tokens. | ADR-010 |
| **File Storage** | StorageProvider pattern — LocalStorageProvider (current), S3/MinIO/Cloudinary/Azure/GCP providers (future) | Business logic never accesses filesystem directly. DI at composition root. Provider swapped via `STORAGE_DRIVER` env var — zero code changes. | ADR-016 |
| **Media Service** | StorageProvider interface + MediaService orchestration | upload, delete, move, copy, exists, getUrl, getMetadata, generateVariants on the interface | ADR-016 |

## 2. Critical Issue Resolution Matrix

All 48 critical issues (from Devil's Advocate review) are resolved by systemic architectural improvements:

| Systemic Change | Critical Issues Eliminated |
|-----------------|---------------------------|
| **Row-Level Security on all tenant tables** | Multi-tenant data leakage (#127, #1.1.4), missing company scoping |
| **Database-backed permissions with admin UI** | Hardcoded RBAC (#1.1.1, #17), no custom roles, deployment-cycle permission changes |
| **Column-level PII encryption via pgcrypto** | PII at rest (#2.2.1, #10.2), GDPR compliance (#254), data breach exposure |
| **Complete MFA (TOTP) implementation** | MFA gap (#7.2.1, #2.5), enterprise audit failure, account lockout |
| **Account-level lockout + global rate limiting** | Brute force (#7.2.3, #1.1), credential stuffing, DoS |
| **Transactional outbox pattern** | Partial failures (#5.1), missing compensating transactions, payment idempotency |
| **Tag-based cache invalidation (no KEYS)** | Redis blocking (#2.1, #6.1), cache stampede, KEYS O(N) |
| **Cursor-based pagination for large datasets** | Offset pagination breakdown (#1.3), recipient listing performance |
| **ISR+PPR catalog rendering** | Wrong SSR strategy (#1), cold starts, server load, poor LCP |
| **Single ioredis client with Sentinel** | Dual-client confusion (#6.4), SPOF (#6.5), TLS gap (#7.4) |
| **OpenTelemetry + AsyncLocalStorage** | No tracing (#9.3), no correlation IDs (#5.5, #8.5), context loss |

## 3. Systemic Overhauls (Resolving Multiple Root Causes)

### 3.1 Security: Zero Trust Architecture

V2 had security as a layer. V3 embeds security into every layer:

- **Database:** RLS on all tenant tables + pgcrypto column encryption + audit triggers with PII masking
- **API:** Global rate limiting (cannot be bypassed) + input depth limits + CSRF on all mutations + idempotency keys
- **Auth:** MFA (TOTP) + account lockout + passwordless reset flow + session fingerprinting + httpOnly JWT
- **Infrastructure:** Secrets Manager (Vault) + network segmentation + WAF + DDoS protection
- **CI/CD:** SAST + DAST + dependency scanning + container scanning + SLSA Level 1

### 3.2 Database: Multi-Tenant Hardened

V2 had 49 tables with flat security. V3 adds:

- RLS on every company-scoped table (defense-in-depth even if application query misses company_id filter)
- All PII fields encrypted at rest (pgcrypto with PBKDF2-derived keys)
- BRIN indexes on all append-heavy tables (audit_logs, inventory_transactions, status_history)
- Table partitioning from day one for audit_logs, orders, notifications
- UUID v7 for high-volume tables (sequential UUIDs reduce index bloat)
- Generated columns instead of application-computed cache columns (eliminates race conditions)

### 3.3 Backend: Production-Grade Resilience

V2 had sketch patterns. V3 adds:

- Transactional outbox pattern (no side effects after commit without guarantees)
- Circuit breakers on all external API calls (opossum wrapper)
- AsyncLocalStorage for correlation ID propagation across all async boundaries
- Graceful shutdown (SIGTERM handler, drain workers, close connections)
- Process-level error handlers (unhandledRejection, uncaughtException)
- Single Redis client (ioredis) with Sentinel HA for both cache and queues

### 3.4 Frontend: Performance + Accessibility Enforced

V2 had aspirational targets. V3 enforces:

- ISR + PPR for catalog rendering (no plain SSR)
- ESLint rules enforcing 'use client' discipline (custom rule blocks Server Component violations)
- Bundle size budgets in CI (120KB gzipped main, measured per commit)
- Core Web Vitals per page type (LCP: 2.5s product, 1.5s marketing, 3s app)
- axe-core + Playwright for automated accessibility testing (build-blocking)
- WCAG AA as minimum, AAA for marketing pages

## 4. Blueprint V3 Document Map

```
Blueprint_V3/
├── README.md                          — This file (architecture freeze, systemic overhauls)
├── 01-Brand-DNA.md                    — Brand strategy, positioning, values (revised)
├── 02-Business-Psychology.md          — Buyer personas, psychology, trust (revised)
├── 03-Competitor-Research.md          — Competitive analysis, benchmarking (revised)
├── 04-Information-Architecture.md     — Sitemap, UX flows, pages (revised)
├── 05-Design-System.md                — Visual language, tokens, luxury (hardened)
├── 06-Component-Library.md            — Reusable UI components (hardened)
├── 07-Database-Architecture.md        — ERD, 55 tables, RLS, encryption (hardened)
├── 08-Frontend-Architecture.md        — Framework, performance, a11y (hardened)
├── 09-Backend-Architecture.md         — API, services, queues, security (hardened)
├── 10-Enterprise-SEO.md               — Keywords, schema, programmatic SEO (hardened)
├── 11-Admin-System.md                 — CMS, media, RBAC, audit (hardened)
├── 12-Development-Roadmap.md          — 52-week timeline, team, budget (corrected)
├── 13-AI-Constitution.md              — Code quality, review rules (hardened)
├── 14-Architecture-Decision-Records.md — ADR-001 through ADR-015
└── 15-Implementation-Approval.md      — Approval certificate
```

## 5. Key Metrics (V3 Targets)

| Metric | V2 Claim | V3 Target | Measurement |
|--------|----------|-----------|-------------|
| Timeline | 36 weeks | 52 weeks (MVP 16 weeks) | Phase tracking |
| Budget | ₹5 Cr | ₹5.75 Cr | Monthly burn |
| Team | 20 engineers | 22 (incl. Security, Designer, PM) | Hiring plan |
| Security Score | 4/10 | 9/10 | OWASP ASVS Level 2 |
| Database Score | 5.8/10 | 9/10 | Audit pass rate |
| Backend Score | 5.5/10 | 9/10 | Load test pass |
| Frontend Score | 5.8/10 | 9/10 | Lighthouse + a11y |
| SEO Score | 4.5/10 | 8/10 | Organic traffic |
| Design Score | 6.5/10 | 9/10 | Expert review |
| Critical Issues | 48 | 0 | Issue tracker |
| High Severity | 117 | < 10 | Issue tracker |
