# Implementation Ready

## UVACAS Gifting Solution — Final Readiness Review

---

**Date:** 2026-07-05
**Version:** 3.0.0
**Status:** ✅ READY FOR IMPLEMENTATION

---

## 1. Approved Stack

| Layer | Choice |
|-------|--------|
| Language | TypeScript 5.x (strict mode) |
| Framework | Next.js 15, React 19 |
| API | tRPC + OpenAPI bridge |
| Monorepo | Turborepo + pnpm workspaces |
| Database | AWS RDS PostgreSQL 16 + PgBouncer |
| ORM | Prisma |
| Cache | Redis 7 (single ioredis client) |
| Queue | BullMQ |
| State (Server) | TanStack Query v5 |
| State (Client) | Zustand |
| CSS | Tailwind v4 + Radix UI |
| Email | Resend + React Email |
| Auth | Auth.js v5 + TOTP MFA (speakeasy) |
| File Storage | StorageProvider pattern (LocalStorageProvider) |
| Image Processing | Sharp |
| Testing | Vitest + Playwright + k6 |
| Observability | OpenTelemetry + Sentry + Pino + Loki |
| Hosting | Vercel (frontend), AWS RDS (database) |

## 2. Frozen ADRs (16)

| ADR | Decision | Status |
|-----|----------|--------|
| ADR-001 | tRPC + OpenAPI bridge | ✅ Locked |
| ADR-002 | AWS RDS PostgreSQL 16 | ✅ Locked |
| ADR-003 | Turborepo + pnpm | ✅ Locked |
| ADR-004 | Zustand + TanStack Query | ✅ Locked |
| ADR-005 | Tailwind v4 + Radix UI | ✅ Locked |
| ADR-006 | Vitest + Playwright + k6 | ✅ Locked |
| ADR-007 | BullMQ + single ioredis | ✅ Locked |
| ADR-008 | Resend + React Email | ✅ Locked |
| ADR-009 | ISR + PPR + CSR hybrid | ✅ Locked |
| ADR-010 | Auth.js v5 + TOTP MFA | ✅ Locked |
| ADR-011 | Self-hosted local file storage | ✅ Locked |
| ADR-016 | StorageProvider provider pattern | ✅ Locked |
| ADR-012 | Unified AppError hierarchy | ✅ Locked |
| ADR-013 | OpenTelemetry + Sentry + Loki | ✅ Locked |
| ADR-014 | RLS + Application-level multi-tenant | ✅ Locked |
| ADR-015 | pgcrypto column-level PII encryption | ✅ Locked |

## 3. Build Order

### Sprint 1: Foundation (Weeks 1-4)

```
Phase 1A — Infrastructure & Tooling (Week 1)
  └── Monorepo (Turborepo + pnpm)
  └── CI/CD (GitHub Actions + all 9 gates)
  └── RDS PostgreSQL 16 (Terraform)
  └── Redis (single ioredis)

Phase 1B — Data Layer (Week 2)
  └── Prisma schema (55 tables + RLS + media)
  └── Migration pipeline
  └── Seed data (roles, permissions)

Phase 1C — API & Auth (Week 3)
  └── tRPC setup + error formatting
  └── Auth.js v5 + TOTP MFA
  └── Rate limiting middleware
  └── AsyncLocalStorage context

Phase 1D — Media & Foundation Services (Week 4)
  └── StorageProvider interface
  └── LocalStorageProvider (Sharp)
  └── MediaService orchestration
  └── Upload endpoint + validation
  └── Uploads volume + nginx static serving
  └── OpenTelemetry + Sentry + Pino
  └── Resend + React Email basic templates
  └── First 10 UI components (Button, Input, Card, Modal, etc.)

Gate G0: CI/CD green, schema migrated, auth working, 10 components, media upload working
```

### Subsequent Sprints

```
Sprint 2-3 (Weeks 5-8):  → Catalog API + Frontend + Admin product management
Sprint 4-5 (Weeks 9-12): → Program Engine + Recipient management + Gift selection
Sprint 6-7 (Weeks 13-18):→ Order & Checkout + Payment integration + Invoicing
Sprint 8-9 (Weeks 19-22):→ Brand store + Analytics + Feedback system
Sprint 10-11 (Weeks 23-28):→ Security hardening + Pen testing + SSO
Sprint 12-14 (Weeks 29-38):→ Admin panel + Enterprise features + Curation
Sprint 15-17 (Weeks 39-44):→ SEO content + Link building + Performance + A11y
Sprint 18-20 (Weeks 45-52):→ Scale testing + SOC 2 + GA preparation
```

## 4. Sprint 1 Checklist

### Must Complete (build-blocking)
- [ ] `pnpm init` + Turborepo config + `turbo.json` pipeline graph
- [ ] `packages/config/` (shared ESLint, TypeScript, Prettier)
- [ ] GitHub Actions: lint → typecheck → unit → integration → build → a11y → bundle → security → deploy
- [ ] Terraform: RDS PostgreSQL 16 + PgBouncer + Redis + uploads volume
- [ ] Prisma schema: all 55 tables + RLS policies + `media` table
- [ ] Prisma middleware: PII encryption, RLS context setting
- [ ] `ioredis` client with Sentinel config (single instance)
- [ ] `CacheService` (tag-based invalidation, no KEYS)
- [ ] `AppError` hierarchy + tRPC error formatter
- [ ] `AsyncLocalStorage` context provider
- [ ] `AuthService` (login, register, MFA enrollment, TOTP verify, lockout)
- [ ] Auth.js v5 config (JWT strategy, httpOnly cookies, OIDC providers)
- [ ] `RateLimitMiddleware` (applied at root router)
- [ ] `Pino` logger with AsyncLocalStorage mixin
- [ ] `OpenTelemetry` auto-instrumentation (Prisma, Redis, HTTP)
- [ ] `Sentry` initialization
- [ ] `StorageProvider` interface (upload, delete, move, copy, exists, getUrl, getMetadata, generateVariants)
- [ ] `LocalStorageProvider` (filesystem + Sharp WebP/thumbnail/responsive)
- [ ] `MediaService` (validate → dedup → upload → variants → DB record)
- [ ] Upload tRPC endpoint (rate-limited, magic byte validation)
- [ ] `Resend` client + basic email templates (verify, reset)
- [ ] `packages/ui/` — Button, Input, Select, Card, Modal, Toast, Badge, Avatar, Skeleton, FileUpload
- [ ] Next.js 15 app shell with route groups
- [ ] Nginx config for `/uploads/` static serving

### Must NOT Do in Sprint 1
- [ ] No catalog features (products, categories)
- [ ] No program features
- [ ] No order/payment features
- [ ] No admin panel features
- [ ] No SEO content
- [ ] No analytics dashboards
- [ ] No SSO (Google/Microsoft — Sprint 6)

## 5. Risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| RLS policy mistakes cause data leakage | Critical | Integration tests verify RLS on every tenant-scoped table; test with multiple company contexts |
| PII encryption key rotation untested | High | Key rotation procedure documented in runbook; test in staging before GA |
| Sharp processing blocks event loop | High | Image processing offloaded to BullMQ job queue; keep-alive limits prevent memory spikes |
| Uploads volume fills disk | High | Storage analytics dashboard alerts at 80%; auto-cleanup of orphans; backup rotation |
| ISR stale cache serves out-of-stock during Diwali | High | Real-time inventory check before order submission (bypasses cache); stock reservation at checkout |
| Build times slow as monorepo grows | Medium | Turborepo remote caching; incremental builds; `depends-on` graph optimization |
| PG connection pool exhaustion | Medium | PgBouncer transaction mode; pool_size=25; monitored in Grafana |
| BullMQ Redis key overlap | Medium | Separate key prefixes for queues vs cache (`bull:*` vs `cache:*`) |
| `generateVariants` on corrupt image crashes worker | Medium | Sharp wrapped in try-catch; failed jobs land in DLQ; alerting on DLQ depth > 10 |

## 6. Success Criteria

### Sprint 1
- [ ] `turbo run build` succeeds with zero errors
- [ ] `turbo run lint` passes (TypeScript strict + ESLint)
- [ ] CI pipeline: all 9 gates green
- [ ] Prisma migration runs on fresh RDS with all 55 tables
- [ ] RLS policy: query without company_id returns empty set
- [ ] Auth flow: register → login → MFA enroll → TOTP verify → authenticated session
- [ ] Rate limit: 11th request in 1s returns 429
- [ ] Upload flow: file upload → SHA-256 dedup → Sharp variants → DB record → accessible at `/uploads/`
- [ ] Download flow: `getUrl` returns accessible URL
- [ ] OpenTelemetry span visible in tracing backend
- [ ] 10 UI components built, tested, documented in Storybook

### Project-Wide (pre-GA)
- [ ] Coverage: statements ≥80%, branches ≥75%, functions ≥80%, lines ≥80%
- [ ] A11y: zero axe-core violations on all critical pages
- [ ] CWV: LCP <2.5s catalog, <1.5s marketing, CLS <0.1, INP <200ms
- [ ] Load: 10x Diwali scale with p95 <1s API, zero errors
- [ ] Security: pen test zero critical findings, ASVS Level 2
- [ ] Migration: zero-downtime pattern proven in staging

---

*This document confirms the architecture is consistent, all 16 ADRs are frozen, no critical flaws exist, and implementation may proceed incrementally following the build order and Sprint 1 checklist above.*
