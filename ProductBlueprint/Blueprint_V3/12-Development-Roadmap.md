# Development Roadmap V3

## UVACAS Gifting Solution — Revised Timeline, Budget, Team Plan

---

**Version:** 3.0.0
**Status:** FINAL
**Timeline:** 52 weeks (from V2's unrealistic 36 weeks)
**Budget:** ₹5.75 Cr (from V2's insufficient ₹5 Cr)
**Team:** 22 members (from V2's undefined 20 engineers)

---

## 1. Timeline (Revised — 52 Weeks)

### Phase 0: Foundation (Weeks 1-4) — was 2 weeks
| Week | Tasks | Team |
|------|-------|------|
| 1 | Team onboarding, environment setup, Terraform infra | All |
| 2 | Monorepo scaffold, CI/CD pipeline, Prisma schema + first migration | DevOps + Backend |
| 3 | Design tokens, base UI components (10+), Radix integration | Frontend + Design |
| 4 | Auth system (NextAuth.js + MFA), email system (Resend), first ADRs | Full-stack |

**Gate 0:** Foundation complete when: CI/CD running, DB schema migrated, auth working, 10 components in storybook.

### Phase 1: Core Infrastructure (Weeks 5-8) — was 3 weeks
| Week | Tasks |
|------|-------|
| 5 | API layer (tRPC routers + OpenAPI bridge), service factory pattern |
| 6 | RBAC (database-backed), permission seed, RLS policies |
| 7 | BullMQ setup (email, webhook, order queues), outbox pattern |
| 8 | Cache service (tag-based), circuit breakers, OpenTelemetry |

### Phase 2: Product Catalog (Weeks 9-12) — was 3 weeks
| Week | Tasks |
|------|-------|
| 9 | Catalog API (CRUD, search, filter, pagination) |
| 10 | Catalog frontend (PPR catalog, ISR detail, filters) |
| 11 | Media pipeline (self-hosted local storage + Sharp image processing) |
| 12 | Catalog admin (product management, bulk operations) |

**Milestone M1:** Catalog MVP (500 products browsable, searchable, filterable).

### Phase 3: Program Engine (Weeks 13-18) — was 4 weeks (MVP)
| Week | Tasks |
|------|-------|
| 13 | Program API (CRUD, status machine, budget validation) |
| 14 | Program wizard frontend (6-step, URL-based, multi-step validation) |
| 15 | Recipient management (CSV upload, validation, async processing) |
| 16 | Gift selection UI (catalog integration, budget tracking) |
| 17 | Program review + launch flow, approval workflow |
| 18 | Program dashboard (list, detail, tracking, analytics — basic) |

**Milestone M2:** Alpha launch (internal). Program creation → checkout → logistics → tracking works end-to-end.

### Phase 4: Order & Checkout (Weeks 19-22) — was 4 weeks
| Week | Tasks |
|------|-------|
| 19 | Bulk checkout (multi-recipient, address validation) |
| 20 | Payment integration (Razorpay, idempotency, webhook) |
| 21 | Order management (status flow, partial fulfillment) |
| 22 | Invoice generation (GST-compliant, HSN, e-way bill support) |

### Phase 5: Platform Features (Weeks 23-28) — was 5 weeks
| Week | Tasks |
|------|-------|
| 23 | Choice-based gifting (recipient token flow, selection UI) |
| 24 | Brand store (setup wizard, storefront, budget management) |
| 25 | Basic analytics dashboard (program metrics, delivery stats) |
| 26 | Recipient feedback system (QR code → thank-you flow) |
| 27 | Express gifting (ready-to-ship section, 24hr delivery) |
| 28 | Automation engine basics (trigger-based programs, cron) |

**Milestone M3:** Beta launch (10 beta clients). End-to-end platform working.

### Phase 6: Security & Hardening (Weeks 29-32) — was 5 weeks
| Week | Tasks |
|------|-------|
| 29 | Penetration testing (third-party), vulnerability remediation |
| 30 | SSO implementation (Google Workspace, Microsoft Entra ID) |
| 31 | SOC 2 readiness assessment, DPDP compliance documentation |
| 32 | Performance optimization, load testing at 10x Diwali scale |

### Phase 7: Admin & Enterprise (Weeks 33-38) — was 5 weeks
| Week | Tasks |
|------|-------|
| 33 | Admin panel build-out (full product, user, company management) |
| 34 | Admin: audit log viewer, support ticket system, notification center |
| 35 | Admin: operations dashboard, bulk operations, settings |
| 36 | Curation engine Phase 2 (collaborative filtering, trend detection) |
| 37 | Integration hub (HRIS sync, CRM sync) |
| 38 | API SDK generation (Python, Go), developer documentation |

### Phase 8: Growth & Optimization (Weeks 39-44) — was 6 weeks
| Week | Tasks |
|------|-------|
| 39 | Programmatic SEO content generation (city pages, occasion pages) |
| 40 | Link building campaign (guest posts, HARO, partnerships) |
| 41 | Performance optimization (nginx/CDN for /uploads/, bundle reduction, caching) |
| 42 | A/B testing infrastructure, conversion optimization |
| 43 | Accessibility audit + remediation |
| 44 | Internationalization (Hindi, RTL preparation) |

### Phase 9: Ecosystem & Scale (Weeks 45-52) — was 6 weeks
| Week | Tasks |
|------|-------|
| 45 | Scale testing (10K concurrent users, DB read replicas, Redis cluster) |
| 46 | Chaos engineering, resilience hardening |
| 47 | Certification audit (SOC 2 Type II preparation) |
| 48 | Advanced analytics (program ROI, recipient sentiment, trends) |
| 49 | Continuous improvement based on beta feedback |
| 50 | Pre-GA regression + security audit |
| 51 | GA launch preparation (marketing site, documentation, support) |
| 52 | **GO-LIVE: GA Launch** |

**Milestone M4:** GA Launch. Public signup, production launch.

---

## 2. Team Composition

| Role | Count | Seniority | Monthly Cost (₹) | Hiring Priority |
|------|-------|-----------|------------------|-----------------|
| Frontend Engineers | 4 | Senior (3+ yr) | 2.5L each | Sprint 1 |
| Backend Engineers | 4 | Senior (3+ yr) | 2.5L each | Sprint 1 |
| Full-Stack Engineers | 2 | Senior (5+ yr) | 3L each | Sprint 1 |
| Database Engineer | 1 | Senior (5+ yr) | 3L | Sprint 1 |
| DevOps/SRE | 2 | Senior (3+ yr) | 2.5L each | Sprint 1 |
| QA Engineers | 2 | Senior (3+ yr) | 2L each | Sprint 2 |
| Security Engineer | 1 | Senior (5+ yr) | 3.5L | Sprint 1 |
| UI Designer | 1 | Senior (5+ yr) | 3L | Sprint 1 |
| UX Designer | 1 | Senior (3+ yr) | 2.5L | Sprint 1 |
| Product Manager | 1 | Senior (5+ yr) | 3L | Sprint 1 |
| Tech Lead/Architect | 1 | Staff (8+ yr) | 4L | Sprint 1 |
| Content Writer/SEO | 1 | Mid (2+ yr) | 1.5L | Sprint 4 |
| **Total** | **22** | | **₹53.5L/month** | |

### Team Ramp-Up
| Phase | Engineers Onboarded | Cumulative Team Size |
|-------|-------------------|---------------------|
| Sprint 1 (Week 1) | Core: Backend(2) + Frontend(2) + DevOps(1) + DB(1) + TL(1) + PM(1) + Design(2) | 10 |
| Sprint 2 (Week 3) | Backend(2) + Frontend(2) + Fullstack(2) + QA(2) + Security(1) | 19 |
| Sprint 4 (Week 7) | Content/SEO(1) | 20 |
| Sprint 8 (Week 15) | Contractor: Logistics integration specialist | 21 |

---

## 3. Budget Breakdown

| Category | Monthly | Total (12 months) |
|----------|---------|-------------------|
| Team salaries | ₹53.5L | ₹4.82 Cr (10 months build + 2 months buffer) |
| Cloud infrastructure (Vercel, RDS, Redis, uploads volume, nginx) | ₹2.5L | ₹30L |
| Third-party services (Resend, Sentry, PostHog) | ₹0.6L | ₹7.2L |
| Tools (Figma, GitHub, Linear, Slack) | ₹0.5L | ₹6L |
| Security: penetration testing (one-time) | — | ₹10L |
| Security: SOC 2 readiness (one-time) | — | ₹15L |
| Security: Vault/Secrets Manager | ₹0.3L | ₹3.6L |
| SEO: Content + link building | ₹1L | ₹12L |
| Legal: Contracts, privacy policy, terms | — | ₹5L |
| Design: Photography, illustration | — | ₹12L |
| Hardware: Laptops, monitors | — | ₹8L (one-time) |
| Contingency (15%) | — | ₹58.8L |
| **Total** | | **~₹6.57 Cr** |

### Cost Optimization Option
To hit ₹5.75 Cr: reduce team to 18 (remove full-stack engineers, combine design roles), extend timeline to 14 months.

---

## 4. Risk Register (Updated)

| Risk | Probability | Impact | Mitigation | Owner |
|------|------------|--------|------------|-------|
| Team ramp-up takes longer than expected | Medium | High | Staggered hiring starting with core team | CTO |
| Diwali season arrives before platform is ready | High | Critical | Serve existing clients via old system; incremental rollout | CEO |
| Logistics integrations (Shiprocket/Delhivery) complex | High | High | Start integration Sprint 1, not Sprint 8 | Backend Lead |
| Payment gateway issues at scale | Medium | High | Redundant gateway (Razorpay + one more) | Backend Lead |
| Enterprise clients demand custom features | High | Medium | "No custom features for first 6 months" policy | PM |
| Security audit reveals critical issues pre-launch | Medium | Critical | Run security audit Week 29 (not week 50) | Security Engineer |
| Key team member leaves | Medium | High | Documentation + code review requirements | Tech Lead |
| Performance at Diwali scale (10K orders/day) | Medium | High | Load test at 10x scale by Week 32 | DevOps |

---

## 5. Go/No-Go Gates

| Gate | Phase | Decision Criteria | Authority |
|------|-------|-------------------|-----------|
| G0 | After Week 4 | CI/CD green, schema migrated, auth working, 10 components | Tech Lead |
| G1 | After Week 12 | Catalog MVP: 500 products, search, filters, working admin | PM + Tech Lead |
| G2 | After Week 18 | Alpha: end-to-end program flow working; security scan pass | CTO + Security |
| G3 | After Week 28 | Beta: 10 clients onboarded, no critical bugs for 1 week | CEO + CTO |
| G4 | After Week 32 | Pen test complete (no critical findings), load test pass | Security + DevOps |
| G5 | After Week 44 | A11y audit pass, performance budgets met, SEO live | Tech Lead |
| G6 | After Week 52 | GA launch: all criteria met, SOC 2 ready | CEO + Board |

---

## 6. Service Level Agreements (SLA)

### Tiered SLA
| Tier | Uptime | Response Time (P99) | Support | Monthly Credit |
|------|--------|---------------------|---------|----------------|
| Standard (default) | 99.5% | < 2s | Email + 24hr response | 5% per 0.5% below |
| Enterprise | 99.9% | < 500ms | Phone + 1hr response + dedicated CSM | 10% per 0.1% below |

### SLA Exclusions
- Scheduled maintenance (notified 7 days in advance)
- Third-party API failures (Razorpay, logistics providers)
- Client-side network issues
- Force majeure events

### Monitoring & Reporting
- Uptime monitored via Vercel Status + custom health checks (every 60s)
- Monthly SLA reports automatically generated and emailed to enterprise clients
- Public status page at `status.uvacas.com` (real-time)

### Multi-Region Failover (Enterprise Only — Phase 3)
- Primary: ap-south-1 (Mumbai)
- Secondary: ap-southeast-1 (Singapore)
- RDS cross-region read replica
- DNS failover via Route53 health checks
- RTO: 15 minutes, RPO: 5 minutes

---

## 7. Version 2 → Version 3 Changes Summary

| Aspect | V2 (Rejected) | V3 (Approved) | Delta |
|--------|---------------|---------------|-------|
| Timeline | 36 weeks | 52 weeks | +16 weeks (realistic) |
| Team | "20 engineers" (undefined) | 22 specific roles | Defined headcount |
| Budget | ₹5 Cr | ₹5.75-6.57 Cr | +₹0.75-1.57 Cr |
| MVP | Week 12 | Week 18 | +6 weeks |
| Security | 4/10 | Gate G4 (pen test passed) | Hard gate |
| Design | Figma TBD | Figma completed before Sprint 1 | Design-first |
| Migration | Not discussed | Week 48-52 parallel running | Included |
| Business continuity | Not discussed | Old system runs during development | Included |
