# Architecture Decision Records

## ADR-001: API Strategy — tRPC + OpenAPI Bridge

**Status:** ACCEPTED
**Date:** 2026-07-05

### Context
The platform needs type-safe APIs for the first-party Next.js frontend AND a public API surface for third-party SDK consumers (Python, Go, etc.).

### Decision
Use **tRPC** as the primary API layer for first-party consumption. Layer an **OpenAPI** bridge (`trpc-openapi`) on top for third-party SDK consumers.

### Rationale
- End-to-end type safety eliminates client-server contract drift — the #1 source of bugs in B2B platforms
- tRPC's procedure-based routing maps cleanly to the domain model (auth, catalog, programs, orders)
- OpenAPI bridge provides: Swagger docs, client SDK generation, cURL-able endpoints
- Dual surface is an acknowledged cost — tested explicitly in CI (both tRPC caller and HTTP routes)

### Trade-offs
- Two API surfaces to test and monitor (mitigated: OpenAPI routes are auto-generated from tRPC routers)
- Protocol-level debugging requires OpenAPI bridge (mitigated: curl works on OpenAPI routes)
- Transport coupling (mitigated: tRPC supports multiple adapters)

### Consequences
- All new routers registered in both tRPC and OpenAPI
- OpenAPI schema validated in CI (no breaking changes without version bump)
- Version prefix required from day one (`/api/v1/...`)
- OpenAPI spec auto-generated at `/api/v1/openapi.json` by build pipeline
- Developer portal at `developers.uvacas.com` with Swagger UI, SDK code examples, changelog
- All endpoints return standard rate limit headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- Deprecated endpoints return `Sunset` and `Deprecation` headers with migration guide URL
- SDK generation script (`python`, `go`, `curl`) in CI pipeline using `openapi-generator`

---

## ADR-002: Database Hosting — AWS RDS PostgreSQL 16

**Status:** ACCEPTED
**Date:** 2026-07-05

### Context
The platform requires: RLS for multi-tenant isolation, pgcrypto for PII encryption, table partitioning, custom extensions (PostGIS future), and full DBA control.

### Decision
Use **AWS RDS PostgreSQL 16** with Provisioned IOPS.

### Rationale
- RLS is essential for defense-in-depth multi-tenancy — Supabase RLS is limited and less performant
- pgcrypto extension for column-level encryption not available on all managed platforms
- Table partitioning + BRIN indexes require full PostgreSQL control
- RDS provides: automated backups, Multi-AZ failover, read replicas, performance insights
- Supabase would require workarounds for: custom extension installation, migration rollback, connection pool tuning

### Trade-offs
- More operational overhead than Supabase (mitigated: IaC with Terraform)
- Higher minimum cost (~$50/mo vs $25/mo for Supabase Pro)
- No built-in JS client SDK (mitigated: Prisma abstracts this)

### Consequences
- Terraform module for RDS creation (instance class, storage, backup, monitoring)
- PgBouncer for connection pooling (transaction mode)
- Read replica for analytics queries
- Automated snapshot before every migration

---

## ADR-003: Monorepo Tool — Turborepo + pnpm

**Status:** ACCEPTED
**Date:** 2026-07-05

### Context
Multiple packages (frontend, backend, shared types, design system, database, email templates, admin panel) need coordinated builds, shared configs, and incremental compilation.

### Decision
Use **Turborepo** with **pnpm workspaces**.

### Rationale
- Turborepo's remote caching dramatically speeds CI (shared cache across team members)
- pnpm's strict dependency isolation prevents phantom dependencies
- Native TypeScript support without Nx's Java dependency
- Turborepo's task orchestration (depends-on graph) matches our build pipeline requirements

### Consequences
- `turbo.json` defines the pipeline graph
- `pnpm-lock.yaml` committed, `pnpm audit` in CI
- Shared ESLint/TypeScript/Prettier configs in `packages/config/`
- All packages use `workspace:*` protocol for internal dependencies

---

## ADR-004: State Management — Zustand + TanStack Query

**Status:** ACCEPTED
**Date:** 2026-07-05

### Context
The frontend needs: server state (API data), client state (UI, navigation, wizard), URL state (filters, pagination), and form state.

### Decision
- **Server State:** TanStack Query v5 (React Query) — cache, refetch, optimistic updates, prefetching
- **Client State:** Zustand — auth, UI theme, notification preferences, cart
- **URL State:** `useSearchParams` + custom hooks for filter/pagination encoding
- **Form State:** React Hook Form + Zod

### Rationale
- Zustand over Jotai: simpler API, no provider needed, better DevTools, easier store composition
- TanStack Query is the standard for server cache — optimistic updates, prefetching, stale-while-revalidate
- Clear separation prevents mixing server and client concerns

### Consequences
- All stores in `features/*/stores/` (no root-level stores except ui, notification, cart)
- Query key factory pattern for all queries (prevents key collisions)
- No localStorage for auth tokens (httpOnly cookies only)
- Zustand persist middleware ONLY for theme (not cart — cart is server-backed)

---

## ADR-005: CSS Strategy — Tailwind v4 + Radix UI

**Status:** ACCEPTED
**Date:** 2026-07-05

### Context
The design system requires: utility-first rapid development, accessible component primitives, design token integration, zero runtime CSS.

### Decision
**Tailwind CSS v4** for styling with **Radix UI** for accessible component primitives.

### Rationale
- Tailwind v4 CSS-first configuration enables design tokens as CSS custom properties
- Radix UI provides WCAG-compliant primitives (Dialog, Popover, Select, DropdownMenu, Toast)
- Zero runtime CSS (unlike styled-components) — critical for performance budgets
- Tailwind's `@theme` directive maps to our design token JSON

### Consequences
- No CSS modules, no styled-components, no emotion
- Design tokens in `tailwind.config.ts` from `tokens.json`
- `cn()` utility for className merging (clsx + tailwind-merge)
- Radix components are wrapped with `'use client'` in shared component library
- Container queries via Tailwind v4's `@container` support

---

## ADR-006: Testing Stack — Vitest + Playwright + k6

**Status:** ACCEPTED
**Date:** 2026-07-05

### Context
The testing strategy needs: fast unit tests, comprehensive integration tests, cross-browser E2E, visual regression, load testing, and accessibility automation.

### Decision
- **Unit/Integration:** Vitest (ESM-native, faster than Jest)
- **E2E:** Playwright (cross-browser, mobile emulation, visual comparison)
- **Load:** k6 (scriptable, CI-integratable, low overhead)
- **A11y:** axe-core + Playwright integration
- **Visual:** Playwright snapshot testing (no Percy — reduces third-party dependency)

### Rationale
- Vitest is ESM-native and runs 2-3x faster than Jest for this stack
- Playwright covers all testing needs (E2E + visual + a11y + mobile) without separate tools
- k6 handles 10,000+ concurrent virtual users for Diwali-scale load testing

### Consequences
- Coverage thresholds enforced in CI: statements 80%, branches 75%, functions 80%, lines 80%
- Test factories with @faker-js/faker for test data generation
- TestContainers for PostgreSQL integration tests
- No test database mocks — real PostgreSQL in test containers

---

## ADR-007: Queue Strategy — BullMQ + Single ioredis Client

**Status:** ACCEPTED
**Date:** 2026-07-05

### Context
The platform uses queues for: email delivery, webhook dispatch, order processing, CSV import, report generation, scheduled jobs. V2 had dual Redis clients (Upstash for cache, ioredis for BullMQ).

### Decision
Single **ioredis** client for both caching and BullMQ. No Upstash Redis. Redis Sentinel for high availability.

### Rationale
- Single Redis simplifies infrastructure, reduces cost, eliminates dual-client confusion
- ioredis supports Sentinel, Cluster, TLS, and all Redis features
- BullMQ requires ioredis — using the same client for cache means cache can manage queue-related keys
- Eliminates the "Redis KEYS blocks other operations" problem (KEYS on one client blocks the other client if shared instance)

### Consequences
- `REDIS_URL` environment variable with `rediss://` (TLS) protocol
- Sentinel configuration for HA
- Cache tag-based invalidation (no KEYS, no SCAN — Redis Sets with SREM/SMEMBERS)
- Separate BullMQ Queue instances for: email, webhook, order-processing, csv-import, report-generation

---

## ADR-008: Email Provider — Resend

**Status:** ACCEPTED
**Date:** 2026-07-05

### Context
Transactional email delivery for: account verification, password reset, order confirmation, shipping updates, recipient notifications.

### Decision
**Resend** for transactional email with **React Email** for type-safe email templates.

### Rationale
- Resend has highest deliverability for Indian ISPs (Gmail, Rediff, Yahoo India)
- React Email enables type-safe, testable email components with Tailwind styling
- Resend's webhook support enables delivery tracking (opens, clicks, bounces)
- No SendGrid — Resend's API is simpler and deliverability is better for Indian market

### Consequences
- Email templates in `packages/email/` as React components
- Resend API key in Vault, not environment variables
- Bounce/ complaint webhook handling via dedicated webhook queue
- Email tracking pixel for open rates (with privacy notice)

---

## ADR-009: Rendering Strategy — ISR + PPR + CSR Hybrid

**Status:** ACCEPTED
**Date:** 2026-07-05

### Context
Different page types have different rendering needs: marketing (SEO), catalog (product browsing), app (authenticated), admin (internal).

### Decision

| Page Type | Strategy | Rationale |
|-----------|----------|-----------|
| Marketing (home, about, solutions) | ISR (60s revalidation) | SEO-critical, content changes hourly at most |
| Catalog (/gifts) | PPR (static shell + dynamic filters) | Products change infrequently, filters are client-side |
| Product Detail | ISR (60s revalidation) | Price/stock might change, SEO-critical |
| Program Wizard | CSR (full client) | Heavy interactivity, multi-step, no SEO |
| Dashboard | CSR (shell + data fetching) | Auth-protected, personalized, no SEO |
| Auth (login, register) | CSR (static shell + client form) | Zero SEO value, why SSR? |
| Blog | ISR (300s revalidation) | Content-driven, SEO-critical |
| Admin | CSR (full client) | Internal tool, no SEO |

### Rationale
- Plain SSR is wasteful — every render hits the server unnecessarily
- PPR enables "static where possible, dynamic where needed" — catalog renders at near-static speed
- CSR for auth pages eliminates cold start penalty on login/register

### Consequences
- ESLint rule preventing SSR on auth pages
- PPR requires Next.js 15 canary or stable PPR support
- ISR on-demand revalidation via webhook (product update → revalidate product page + catalog)
- Loading skeletons per route group

---

## ADR-010: Authentication — Auth.js v5 + TOTP MFA

**Status:** ACCEPTED
**Date:** 2026-07-05

### Context
Enterprise B2B platform requiring: email/password auth, SSO/OIDC, MFA, session management, API key auth.

### Decision
**Auth.js v5** with JWT strategy (httpOnly cookies) + **TOTP MFA** (speakeasy) + OIDC providers.

### Key Implementation Details
- JWT stored in httpOnly, Secure, SameSite=Strict cookie — never accessible to JavaScript
- Access token: 15 min expiry, refresh token: 7 days with rotation
- MFA: speakeasy for TOTP generation/verification, QR code for setup, 10 backup codes
- Session fingerprint: HMAC(userAgent + IP + stored device token)
- Account lockout: 5 failed attempts → 15 minute lock (incrementing), stored in Redis
- SSO: Google Workspace + Microsoft Entra ID (OIDC), SAML 2.0 for custom IdP

### Consequences
- MFA enrollment flow: settings → QR scan → verify code → backup codes → enabled
- Passwordless reset: crypto.randomBytes(32), 15 min expiry, single-use
- API keys: crypto.randomBytes(32) → hex, store SHA-256 hash, scope permissions
- SCIM for automatic user provisioning/deprovisioning (future)

---

## ADR-011: File Storage — Self-Hosted Local Storage with Future S3 Compatibility

**Status:** ACCEPTED
**Date:** 2026-07-05

### Context
Product images, brand logos, gift photos, blog images, user uploads. Needs transformation, optimization, local serving. Must avoid third-party dependency for core file storage.

### Decision
**Self-hosted local file storage** with Sharp-based image processing pipeline. No third-party image service (Cloudinary removed). Adapter pattern for future S3-compatible storage swap.

### Key Implementation Details
- All uploads processed server-side: validation → SHA-256 dedup → Sharp processing → local filesystem write
- FileStorage interface abstracts storage backend: `LocalFileStorage` (current) implements it; `S3FileStorage` (future) can be swapped in without changing business logic
- Image processing pipeline (Sharp): WebP generation, thumbnail creation, responsive size variants
- Module-based directory structure: `/uploads/{module}/{uuid}.{ext}`
- Files stored as flat UUID-based filenames; metadata (original name, path, dimensions, hash) stored in PostgreSQL `media` table
- NEVER store images as BYTEA or Base64 in the database
- SHA-256 hash deduplication: if uploaded file hash matches existing, return existing media record

### Consequences
- File validation (type, size, magic bytes) enforced server-side before any processing
- Virus scanning on upload (ClamAV cron job scanning new files)
- Rate limiting on upload endpoint (10/min/user)
- Orphan file detection cron: compares filesystem against `media` table FK references; flags unreferenced files
- Storage usage analytics exposed via admin API
- Automatic cleanup of orphan files (configurable retention period)
- Persistent volume required for production deployment
- Nginx CDN or similar needed in front of `/uploads/` for performant static serving
- Backup strategy for uploads directory (separate from database backups)
- Provider pattern with DI — see ADR-016 for full specification

---

## ADR-016: Media Storage Strategy — Provider Pattern

**Status:** ACCEPTED
**Date:** 2026-07-05

### Context
The platform manages media files (product images, brand logos, blog photos, uploads). Storage backend requirements change over time: start with local filesystem, later migrate to S3, MinIO, or Cloudinary. Business logic must never depend on the storage implementation — swapping providers must require zero code changes.

### Decision
**StorageProvider interface** with dependency injection. All business logic depends only on the interface, never on the filesystem or any provider SDK directly.

### StorageProvider Interface
```typescript
interface UploadOptions {
  mimeType?: string
  visibility?: 'public' | 'private'
  metadata?: Record<string, string>
}

interface UploadResult {
  path: string
  url: string
  size: number
  mimeType: string
  metadata?: Record<string, string>
}

interface FileMetadata {
  size: number
  mimeType: string
  lastModified: Date
  etag?: string
  metadata?: Record<string, string>
}

interface VariantOptions {
  formats: ('webp' | 'avif' | 'thumbnail')[]
  sizes: { width: number; height?: number; fit?: 'cover' | 'inside' | 'contain' }[]
}

interface VariantResult {
  variants: { format: string; width: number; height: number; path: string; url: string }[]
}

interface StorageProvider {
  upload(buffer: Buffer, path: string, options?: UploadOptions): Promise<UploadResult>
  delete(path: string): Promise<void>
  move(source: string, destination: string): Promise<void>
  copy(source: string, destination: string): Promise<void>
  exists(path: string): Promise<boolean>
  getUrl(path: string): string
  getMetadata(path: string): Promise<FileMetadata>
  generateVariants(sourcePath: string, options: VariantOptions): Promise<VariantResult>
}
```

### Provider Implementations

| Provider | Status | Notes |
|----------|--------|-------|
| `LocalStorageProvider` | **Current** | Filesystem storage via `fs/promises`. Uses Sharp for variant generation. |
| `S3Provider` | Future | AWS S3-compatible, uses `@aws-sdk/client-s3` |
| `MinIOProvider` | Future | Self-hosted S3-compatible, uses same SDK as S3 |
| `CloudinaryProvider` | Future | Third-party image CDN, uses Cloudinary SDK for upload/transform |
| `AzureBlobProvider` | Future | Azure Blob Storage, uses `@azure/storage-blob` |
| `GoogleCloudStorageProvider` | Future | GCP Cloud Storage, uses `@google-cloud/storage` |

### Resolution via Environment

```typescript
// Provider selected at startup — zero business logic change to swap
const STORAGE_PROVIDER_MAP = {
  local:     () => new LocalStorageProvider({ basePath: process.env.UPLOADS_PATH }),
  s3:        () => new S3Provider({ bucket: process.env.S3_BUCKET, region: process.env.S3_REGION }),
  minio:     () => new MinIOProvider({ endpoint: process.env.MINIO_ENDPOINT, bucket: process.env.MINIO_BUCKET }),
  cloudinary:() => new CloudinaryProvider({ cloudName: process.env.CLOUDINARY_CLOUD_NAME }),
  azure:     () => new AzureBlobProvider({ container: process.env.AZURE_CONTAINER }),
  gcp:       () => new GoogleCloudStorageProvider({ bucket: process.env.GCP_BUCKET }),
} as const

function createStorageProvider(driver: string): StorageProvider {
  const factory = STORAGE_PROVIDER_MAP[driver as keyof typeof STORAGE_PROVIDER_MAP]
  if (!factory) throw new Error(`Unknown storage provider: ${driver}`)
  return factory()
}
```

### Dependency Injection (Composition Root)

```typescript
// src/server.ts — single composition root
const storageProvider = createStorageProvider(process.env.STORAGE_DRIVER ?? 'local')
const imageProcessor = createImageProcessor(storageProvider)
const mediaService = createMediaService({ storage: storageProvider, processor: imageProcessor, prisma, logger })

// Injected to tRPC context
const ctx = { storageProvider, mediaService, /* ... */ }

// Business services receive StorageProvider interface — never LocalFileStorage directly
function createProductService(deps: { storage: StorageProvider; /* ... */ }) {
  return {
    async addProductImage(productId: string, buffer: Buffer, filename: string) {
      // Only uses StorageProvider interface — no filesystem access
      const result = await deps.storage.upload(buffer, `products/${productId}/${filename}`)
      await deps.prisma.productImages.create({ data: { productId, path: result.path } })
      return result
    },
  }
}
```

### LocalStorageProvider Implementation
```typescript
class LocalStorageProvider implements StorageProvider {
  constructor(private config: { basePath: string }) {}

  async upload(buffer: Buffer, path: string, options?: UploadOptions): Promise<UploadResult> {
    const fullPath = join(this.config.basePath, path)
    await mkdir(dirname(fullPath), { recursive: true })
    await writeFile(fullPath, buffer)
    return {
      path,
      url: this.getUrl(path),
      size: buffer.length,
      mimeType: options?.mimeType ?? 'application/octet-stream',
      metadata: options?.metadata,
    }
  }

  async delete(path: string): Promise<void> {
    await unlink(join(this.config.basePath, path)).catch(() => {})
    // Also delete variants (auto-detected by pattern)
    const dir = dirname(join(this.config.basePath, path))
    const baseName = basename(path, extname(path))
    const files = await readdir(dir)
    await Promise.all(
      files
        .filter(f => f.startsWith(baseName))
        .map(f => unlink(join(dir, f)).catch(() => {})),
    )
  }

  async move(source: string, destination: string): Promise<void> {
    const src = join(this.config.basePath, source)
    const dst = join(this.config.basePath, destination)
    await mkdir(dirname(dst), { recursive: true })
    await rename(src, dst)
  }

  async copy(source: string, destination: string): Promise<void> {
    const src = join(this.config.basePath, source)
    const dst = join(this.config.basePath, destination)
    await mkdir(dirname(dst), { recursive: true })
    await copyFile(src, dst)
  }

  async exists(path: string): Promise<boolean> {
    return access(join(this.config.basePath, path)).then(() => true).catch(() => false)
  }

  getUrl(path: string): string {
    return `/uploads/${path}`
  }

  async getMetadata(path: string): Promise<FileMetadata> {
    const stat = await stat(join(this.config.basePath, path))
    const ext = extname(path).toLowerCase()
    const mimeMap: Record<string, string> = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.pdf': 'application/pdf' }
    return {
      size: stat.size,
      mimeType: mimeMap[ext] ?? 'application/octet-stream',
      lastModified: stat.mtime,
    }
  }

  async generateVariants(sourcePath: string, options: VariantOptions): Promise<VariantResult> {
    const results: VariantResult['variants'] = []
    const original = join(this.config.basePath, sourcePath)
    const dir = dirname(sourcePath)
    const baseName = basename(sourcePath, extname(sourcePath))
    const image = sharp(original)
    const metadata = await image.metadata()

    for (const fmt of options.formats) {
      for (const size of options.sizes) {
        const width = Math.min(size.width, metadata.width ?? size.width)
        const height = size.height ? Math.min(size.height, metadata.height ?? size.height) : undefined
        // Skip if source is smaller than requested size (no upscale)
        if (metadata.width && size.width > metadata.width && fmt !== 'thumbnail') continue

        const variantName = fmt === 'thumbnail'
          ? `${baseName}_thumb.jpg`
          : `${baseName}_${width}${fmt === 'webp' ? '.webp' : '.avif'}`

        const variantPath = join(dir, variantName)
        const fullVariantPath = join(this.config.basePath, variantPath)

        let pipeline = image.clone()
        if (fmt === 'thumbnail') {
          pipeline = pipeline.resize(size.width, size.height ?? size.width, { fit: size.fit ?? 'cover', position: 'centre' }).jpeg({ quality: 70 })
        } else if (fmt === 'webp') {
          pipeline = pipeline.resize(width, height, { fit: size.fit ?? 'inside', withoutEnlargement: true }).webp({ quality: 80 })
        } else if (fmt === 'avif') {
          pipeline = pipeline.resize(width, height, { fit: size.fit ?? 'inside', withoutEnlargement: true }).avif({ quality: 70 })
        }

        await pipeline.toFile(fullVariantPath)
        results.push({
          format: fmt,
          width: size.width,
          height: height ?? size.width,
          path: variantPath,
          url: this.getUrl(variantPath),
        })
      }
    }

    return { variants: results }
  }
}
```

### Enforcement Rules
1. **No direct filesystem access in business services** — lint rule `no-restricted-imports` blocks `fs` module outside `storage/providers/`
2. **No `sharp` imports outside `LocalStorageProvider`** — variant generation is a storage concern, not a business concern
3. **All media operations go through `MediaService`** — which delegates to `StorageProvider`
4. **New providers implement the full interface** — partial implementations throw `NotImplementedError`
5. **Provider selection at startup only** — `STORAGE_DRIVER` is read once, never changed at runtime

### Rationale
- Business logic for product images, blog photos, and brand logos should not change when storage backend changes — they only need `storage.upload(buffer, path)`
- The `generateVariants` method is on the provider because optimization strategy varies by provider (Cloudinary does it server-side, local needs Sharp, S3 needs Lambda)
- DI at composition root makes testing trivial: inject `MockStorageProvider` in tests
- Environment-based resolution means zero config changes in CI/CD — just change the env var
- The provider pattern is proven at every major platform (AWS CDK, Terraform providers, NextAuth adapters)

### Consequences
- All future storage providers must implement the full `StorageProvider` interface
- Migration between providers: read from old provider's `getUrl`, upload to new provider's `upload`, update `media.file_path` in DB
- Testing: `MockStorageProvider` in unit tests, `LocalStorageProvider` in integration tests, target provider in E2E
- Monitoring: each provider implementation logs latency and error rates with the provider name tag
- Complexity: provider interface adds abstraction layer (mitigated: only one interface, no decorator chains)

---

## ADR-012: Error Handling — Unified Error Hierarchy

**Status:** ACCEPTED
**Date:** 2026-07-05

### Context
V2 had duplicate error handlers, unused custom error classes, no process-level handlers, no graceful shutdown.

### Decision
Single error hierarchy used consistently across ALL layers:

```
AppError
├── NotFoundError (code: NOT_FOUND)
├── ValidationError (code: BAD_REQUEST)
├── AuthorizationError (code: FORBIDDEN)
├── AuthenticationError (code: UNAUTHORIZED)
├── ConflictError (code: CONFLICT)
├── RateLimitError (code: TOO_MANY_REQUESTS)
├── ExternalServiceError (code: BAD_GATEWAY)
└── InternalError (code: INTERNAL_SERVER_ERROR)
```

### Key Implementation Details
- Services throw `AppError` subclasses — NEVER throw TRPCError directly
- tRPC errorFormatter converts AppError to TRPCError
- Global error converter for non-tRPC routes
- `process.on('unhandledRejection')` logs + Sentry
- `process.on('uncaughtException')` logs + Sentry + exit(1)
- Graceful shutdown: SIGTERM → stop accepting → drain → close connections

---

## ADR-013: Observability — OpenTelemetry + Sentry + Loki

**Status:** ACCEPTED
**Date:** 2026-07-05

### Context
Platform needs: distributed tracing across services, centralized logging, error monitoring, metrics, performance tracking.

### Decision
- **Tracing:** OpenTelemetry (auto-instrumentation for Prisma, Redis, HTTP, BullMQ)
- **Errors:** Sentry (with performance monitoring, tracesSampleRate: 0.1)
- **Logs:** Pino structured JSON → Grafana Loki (via Promtail)
- **Metrics:** Prometheus (custom metrics + BullMQ queue depth) → Grafana
- **Analytics:** PostHog (product analytics, feature flags, session recording)

### Key Implementation Details
- AsyncLocalStorage for correlation ID propagation across all async boundaries
- OpenTelemetry spans for: database queries, Redis operations, BullMQ job processing, HTTP external calls
- Pino logger includes: requestId, userId, companyId, serviceName, duration from AsyncLocalStorage
- Sentry alerting rules: error rate > 1%, p95 latency > 1s, 5+ failed logins in 5 min

---

## ADR-014: Multi-Tenant Isolation — RLS + Application-Level

**Status:** ACCEPTED
**Date:** 2026-07-05

### Context
Platform hosts multiple companies. Data leakage between tenants is unacceptable.

### Decision
**Defense-in-depth:** Row-Level Security (RLS) at database level + application-level company scoping.

### Implementation
```sql
-- Enable RLS on all tenant-scoped tables
ALTER TABLE programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Policy: users see only their company's records
CREATE POLICY tenant_isolation ON programs
  USING (company_id = current_setting('app.current_company_id')::UUID);

-- Super admins bypass
CREATE POLICY super_admin_access ON programs
  USING (current_setting('app.current_user_role') = 'SUPER_ADMIN');
```

### Rationale
- Even if a developer writes a query missing `WHERE company_id = ?`, RLS prevents data leakage
- Application-level scoping remains as first line of defense
- RLS is the second layer — defense-in-depth

### Consequences
- Every request sets `app.current_company_id` and `app.current_user_role` via Prisma middleware
- Migration scripts exempt (run as super admin)
- RLS policies tested explicitly in integration tests

---

## ADR-015: PII Encryption — pgcrypto Column-Level

**Status:** ACCEPTED
**Date:** 2026-07-05

### Context
PII fields (phone, email, address, GST, PAN) must be encrypted at rest. Key management must be secure.

### Decision
**pgcrypto** extension for column-level encryption with **PBKDF2** key derivation.

### Implementation
```sql
-- Encrypted column
ALTER TABLE users ADD COLUMN phone_encrypted BYTEA;

-- Derive key with PBKDF2 (not raw SHA-256)
-- Salt stored alongside encrypted data (in a separate `encryption_metadata` column)
-- 100,000 iterations of PBKDF2-HMAC-SHA256

-- Prisma middleware transparently encrypts on write, decrypts on read
```

### Rationale
- Column-level encryption protects against database backup exposure, DBA access, and SQL injection
- PBKDF2 with 100K iterations provides key stretching (V2 used raw SHA-256 — weak)
- Prisma middleware makes encryption transparent to application code
- Key stored in Vault, never in environment variables or code

### Consequences
- Cannot query encrypted columns by plaintext (search by hash for dedup)
- Indexed for exact match (equality only — no LIKE queries on encrypted data)
- Masked in logs and audit trails
- Key rotation procedure documented in runbook
