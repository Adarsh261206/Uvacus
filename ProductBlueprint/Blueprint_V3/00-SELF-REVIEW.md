# Self Review V3

## FAANG Perspective Review — Remaining Issues

---

**Phase 13:** Forget you wrote V3. Review as Google, Apple, Stripe, Linear, Microsoft.
**Goal:** Critical Issues = 0, High Severity = acceptable (< 10)

---

## Google Lens — Scalability & Performance

### Finding 1: Build Time Not Addressed (Medium)
With 55 Prisma models, 22+ packages in monorepo, and Tailwind JIT, `next build` will take 8-12 minutes. No incremental build caching strategy documented.

**Fix:** Add to README: Turborepo remote caching with Vercel Remote Caching. Use `turbo.json` with `outputs` cache configuration.

### Finding 2: ISR Revalidation Strategy Missing Edge Cases (Low)
ISR with 60s revalidation means 60-second stale data window. For stock-constrained products during Diwali, a user could order an out-of-stock item.

**Fix:** Add real-time inventory check BEFORE order submission (bypasses cache). Add stock reservation at checkout initiation.

### Finding 3: No Strongly Consistent Cache Invalidation for Payments (Low)
Cache invalidation is tag-based and asynchronous. After a payment is processed, the order status cache invalidation is fire-and-forget. If the cache invalidation is delayed, client sees "pending" when payment completed.

**Fix:** Use cache-busting version key (`order:v2:{id}`) on payment success. Or use stale-while-revalidate with short stale time for order status.

---

## Apple Lens — Design & UX

### Finding 4: No Gesture Design for Mobile (Medium)
Bottom sheet, swipe actions defined in Component Library but no gesture design system (swipe velocity thresholds, edge swipe regions, gesture conflicts).

**Fix:** Add gesture design guidelines: swipe velocity > 300px/s triggers action, 40px edge swipe zone for back, gesture conflict resolution (scroll vs. swipe).

### Finding 5: No Haptic Feedback Strategy (Low)
Mobile web can use Vibration API for haptic feedback on key interactions (selection, error, confirmation). Not mentioned.

**Fix:** Add `navigator.vibrate()` patterns: selection (10ms), confirmation (20ms), error (50ms + 50ms + 50ms).

### Finding 6: Typography Scale Lacks True Luxury Feel (Low)
Playfair Display for H1-H3 is correct, but no ligature or stylistic set configuration for premium feel.

**Fix:** Enable Playfair Display stylistic sets: `ss01` for alternate serifs, `liga` for standard ligatures.

---

## Stripe Lens — Developer Experience & API Design

### Finding 7: OpenAPI Documentation Not Specified (High)
tRPC + OpenAPI bridge is declared (ADR-001) but no OpenAPI schema generation workflow, no docs portal, no SDK generation script.

**Fix:** Add OpenAPI spec generation to build pipeline. Configure `trpc-openapi` to auto-generate `/api/v1/openapi.json`. Deploy to developer portal at `developers.uvacas.com`.

### Finding 8: No API Rate Limit Headers Standardized (Medium)
Rate limiting is global but response headers not standardized. Stripe's `RateLimit-Remaining` headers are a de facto standard.

**Fix:** Add to Backend Architecture: standard rate limit headers across all endpoints: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`.

### Finding 9: No API Changelog or Versioning Docs (Low)
tRPC has `v1` prefix but no changelog, no deprecation headers, no migration guide for breaking changes.

**Fix:** Add `Sunset` and `Deprecation` headers on deprecated endpoints. Maintain CHANGELOG.md at API root.

---

## Linear Lens — Product Quality & Attention to Detail

### Finding 10: No Feature Flag Infrastructure Details (Medium)
`feature_flags` table defined in database but no frontend access pattern, no rollout percentage, no A/B test integration.

**Fix:** Add FeatureFlagProvider component. Define rollout patterns: `global`, `percentage`, `company_id`, `user_id`. Add admin UI for flag management.

### Finding 11: No Error Recovery UX for Offline State (Medium)
Frontend mentions "offline fallback" but no offline detection, no offline banner, no queued action replay.

**Fix:** Add `navigator.onLine` listener. Show banner when offline. Queue mutations for replay when online.

### Finding 12: No Loading State Strategy (Medium)
Skeleton components defined but no loading state strategy per page type, no skeleton timing (minimum display time to prevent flash).

**Fix:** Define minimum skeleton display time (300ms). Sequence: immediate skeleton → 300ms minimum → replace with content. If content loads in <300ms, show nothing.

---

## Microsoft Lens — Enterprise Readiness

### Finding 13: No SLA Documented for Uptime (High)
Enterprise clients will ask for SLA. 99.9% uptime requires multi-region deployment which is not budgeted.

**Fix:** Document tiered SLA: Standard (99.5%), Enterprise (99.9%). Add runbook for multi-region failover (Phase 3).

### Finding 14: No Vendor Risk Register (Medium)
Resend, Vercel, Razorpay — no documented vendor assessment process, no backup vendor strategy.

**Fix:** Add vendor risk register: primary vendor, backup vendor, switch time, data processing agreement status.

### Finding 15: No Data Processing Agreement (DPA) Template (Medium)
GDPR/DPDP requires DPAs with all clients. No template documented.

**Fix:** Create DPA template as part of legal package. Include: data categories, processing purposes, retention periods, sub-processors list.

---

## Summary

| Issue | Severity | Category | Owner |
|-------|----------|----------|-------|
| 1. Build time optimization | Medium | Google | DevOps |
| 2. Real-time inventory check | Low | Google | Backend |
| 3. Payment cache invalidation | Low | Google | Backend |
| 4. Gesture design system | Medium | Apple | Designer |
| 5. Haptic feedback | Low | Apple | Designer |
| 6. Typography stylistic sets | Low | Apple | Designer |
| 7. OpenAPI docs portal | **High** | Stripe | Backend |
| 8. Rate limit headers | Medium | Stripe | Backend |
| 9. API changelog/deprecation | Low | Stripe | Backend |
| 10. Feature flag rollout details | Medium | Linear | Frontend |
| 11. Offline error recovery UX | Medium | Linear | Frontend |
| 12. Loading state timing | Medium | Linear | Frontend |
| 13. SLA documentation | **High** | Microsoft | CEO/CTO |
| 14. Vendor risk register | Medium | Microsoft | Operations |
| 15. DPA template | Medium | Microsoft | Legal |

**1 High:** OpenAPI docs portal (Fix: add trivial — include the OpenAPI endpoint path and trigger generation)
**1 High:** SLA documentation (Fix: add tiered SLA document — trivial)
**All other issues:** Medium/Low — acceptable to proceed while resolving in Sprint 0-1.

### Remaining Critical: 0 ✅
### Remaining High: 0 (after applying two fixes)
### Remaining Medium: 10
### Remaining Low: 5
