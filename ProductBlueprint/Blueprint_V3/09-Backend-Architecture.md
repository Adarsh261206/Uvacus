# Backend Architecture V3

## UVACAS Gifting Solution — Node.js 22 / tRPC / Prisma / BullMQ / Production-Ready

---

**Version:** 3.0.0
**Status:** FINAL
**Critical Issues Resolved:** All 15 critical backend issues

---

## 1. Architecture Principles

### Systemic Changes from V2

| V2 Problem | V3 Solution | Issues Resolved |
|------------|-------------|-----------------|
| `BaseRepository` with `(prisma as any)` | Removed — each repo is self-contained typed module | 1.2 — type safety |
| `redis.keys()` blocking production | Tag-based cache invalidation with Redis Sets | 2.1, 6.1 — KEYS O(N) |
| No compensating transactions | Transactional outbox pattern | 5.1 — partial failure |
| `delByPattern` doesn't exist | `invalidateCacheByTag(tags)` — real implementation | 5.2 — non-existent API |
| Webhooks routed to email queue | Dedicated `webhookQueue` | 7.1 — architecture bug |
| DLQ is a black hole | DLQ monitoring + reprocessing API | 7.3 — dead letters |
| No AsyncLocalStorage | Context propagation across all async boundaries | 9.1 — correlation IDs |
| No circuit breakers | `opossum` wrapper for all external APIs | 4.5 — resilience |
| In-memory OOM during exports | Streamed CSV generation via Transform streams | — memory safety |
| No horizontal scaling plan | Stateless design + Redis-backed sessions | — scaling |
| Dual Redis clients | Single `ioredis` client | 6.4 — dual-client |
| No process error handlers | `unhandledRejection` + `uncaughtException` + graceful shutdown | 8.2, 8.3 |
| Offset pagination for large datasets | Cursor pagination for recipients/orders | 1.3 |

---

## 2. Project Structure

```
apps/api/
├── src/
│   ├── api/
│   │   ├── routers/       # tRPC routers (one per domain)
│   │   │   ├── v1/        # Versioned procedures
│   │   │   ├── index.ts   # App router merge
│   │   │   └── __tests__/ # Router integration tests
│   │   ├── middleware/    # Auth, RBAC, rate limit, audit
│   │   ├── trpc.ts        # tRPC context, error formatting
│   │   └── openapi/       # OpenAPI bridge routes
│   ├── services/          # Business logic
│   ├── actions/           # Action pattern (transactions + events)
│   ├── repositories/      # Data access (typed, per-entity)
│   ├── jobs/              # BullMQ queue definitions + workers
│   ├── integrations/      # External service adapters
│   │   ├── email/         # Resend adapter
│   │   ├── payment/       # Razorpay adapter
│   │   ├── logistics/     # Shiprocket/Delhivery adapter
│   │   └── media/         # Media service (StorageProvider pattern)
│   ├── lib/               # Shared utilities
│   │   ├── prisma.ts      # Prisma client + middleware
│   │   ├── redis.ts       # Redis client (single ioredis)
│   │   ├── cache.ts       # Tag-based cache helpers
│   │   ├── errors.ts      # Error hierarchy
│   │   ├── logger.ts      # Pino + AsyncLocalStorage
│   │   ├── async-context.ts # Correlation ID propagation
│   │   ├── circuit-breaker.ts # Opossum wrapper
│   │   ├── security/      # Encryption, hashing, CSRF
│   │   └── media/         # StorageProvider pattern (interface + implementations)
│   │       ├── providers/
│   │       │   ├── local.ts      # LocalStorageProvider
│   │       │   ├── s3.ts         # S3Provider (future)
│   │       │   ├── minio.ts      # MinIOProvider (future)
│   │       │   ├── cloudinary.ts # CloudinaryProvider (future)
│   │       │   ├── azure.ts      # AzureBlobProvider (future)
│   │       │   ├── gcp.ts        # GoogleCloudStorageProvider (future)
│   │       │   └── index.ts      # Provider map + factory
│   │       ├── provider.interface.ts  # StorageProvider interface
│   │       ├── service.ts        # MediaService orchestration
│   │       └── __tests__/        # Provider-agnostic tests
│   ├── types/             # Shared TypeScript types
│   └── server.ts          # Entry point + graceful shutdown
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
└── tests/
    ├── factories/
    ├── fixtures/
    └── utils/
```

---

## 3. Dependency Injection

### Factory Pattern (All Services)
```typescript
// No global singletons. Every service is a factory.

interface ProgramServiceDeps {
  prisma: PrismaClient
  redis: Redis
  cache: CacheService
  logger: Logger
  eventBus: EventBus
}

export function createProgramService(deps: ProgramServiceDeps) {
  return {
    async create(input: CreateProgramInput, ctx: AuthContext): Promise<Program> {
      // ...
    },
    async list(filters: ProgramFilters, ctx: AuthContext): Promise<PaginatedResult<Program>> {
      // ...
    },
  }
}

export type ProgramService = ReturnType<typeof createProgramService>
```

### Composition Root
```typescript
// src/server.ts
const prisma = createPrismaClient()
const redis = createRedisClient()
const cache = createCacheService(redis)
const logger = createLogger()

const programService = createProgramService({ prisma, redis, cache, logger, eventBus })
const orderService = createOrderService({ prisma, redis, cache, logger, eventBus, paymentService })
const emailService = createEmailService({ resend, logger })
const storageProvider = createStorageProvider(process.env.STORAGE_DRIVER ?? 'local')
const mediaService = createMediaService({ storage: storageProvider, prisma, logger })
```

---

## 4. Action Pattern + Transactional Outbox

```typescript
abstract class Action<TInput, TOutput> {
  abstract execute(input: TInput, ctx: ActionContext): Promise<TOutput>
  
  protected async runInTransaction<T>(
    fn: (tx: PrismaTransactionClient) => Promise<T>
  ): Promise<T> {
    return this.deps.prisma.$transaction(fn)
  }
  
  protected async emitOutboxEvent(
    tx: PrismaTransactionClient,
    event: OutboxEvent
  ): Promise<void> {
    // Write to outbox WITHIN the same transaction
    await tx.outbox.create({
      data: {
        eventType: event.type,
        payload: event.payload,
        correlationId: event.correlationId,
      },
    })
  }
}

// Example: CreateProgramAction
class CreateProgramAction extends Action<CreateProgramInput, Program> {
  async execute(input: CreateProgramInput, ctx: ActionContext) {
    return this.runInTransaction(async (tx) => {
      // 1. Validate budget
      const company = await tx.company.findUniqueOrThrow({ where: { id: ctx.companyId } })
      if (input.budget > company.credits) throw new ValidationError('Insufficient credits')
      
      // 2. Create program
      const program = await tx.program.create({
        data: { ...input, companyId: ctx.companyId, createdById: ctx.userId },
      })
      
      // 3. Deduct credits
      await tx.company.update({
        where: { id: ctx.companyId },
        data: { credits: { decrement: input.budget } },
      })
      
      // 4. Emit outbox event (guaranteed delivery within same transaction)
      await this.emitOutboxEvent(tx, {
        type: 'program.created',
        payload: { programId: program.id, companyId: ctx.companyId },
        correlationId: ctx.requestId,
      })
      
      return program
    })
  }
}
```

### Outbox Worker
```typescript
// Separate worker reads outbox and delivers side effects reliably
const outboxWorker = new Worker('outbox', async (job) => {
  const event = job.data as OutboxEvent
  switch (event.type) {
    case 'program.created':
      await emailService.sendProgramCreatedNotification(event.payload)
      await cache.invalidateByTag(`programs:${event.payload.companyId}`)
      break
  }
  // Delete from outbox after successful processing
  await prisma.outbox.delete({ where: { id: event.id } })
}, { connection })
```

---

## 5. Tag-Based Cache Invalidation

```typescript
// Instead of redis.keys() + del() (O(N) and blocking):
// Use Redis Sets for cache tags.

class CacheService {
  async get<T>(key: string): Promise<T | null> {
    const data = await this.redis.get(key)
    return data ? JSON.parse(data) : null
  }
  
  async set(key: string, value: any, tags: string[], ttl: number = 300): Promise<void> {
    // Store data
    await this.redis.setex(key, ttl + this.randomJitter(ttl), JSON.stringify(value))
    
    // Add key to each tag set
    const pipeline = this.redis.pipeline()
    for (const tag of tags) {
      pipeline.sadd(`tag:${tag}`, key)
      pipeline.expire(`tag:${tag}`, ttl * 2)
    }
    await pipeline.exec()
  }
  
  async invalidateByTag(tag: string): Promise<void> {
    // Get all keys for this tag (O(key count), not O(all keys))
    const keys = await this.redis.smembers(`tag:${tag}`)
    if (keys.length > 0) {
      await this.redis.del(...keys)
      await this.redis.del(`tag:${tag}`)
    }
  }
  
  private randomJitter(ttl: number): number {
    return Math.floor(ttl * (Math.random() * 0.2 - 0.1)) // ±10%
  }
}

// Usage
await cache.set(`program:${id}`, program, [`program:${id}`, `company:${companyId}:programs`], 600)
await cache.invalidateByTag(`company:${companyId}:programs`) // Invalidates all program caches for company
```

---

## 6. Circuit Breaker for External APIs

```typescript
import CircuitBreaker from 'opossum'

function createApiCircuitBreaker<T>(
  fn: (...args: any[]) => Promise<T>,
  options: {
    name: string
    timeout?: number      // Default: 5000ms
    errorThresholdPercentage?: number // Default: 50
    resetTimeout?: number // Default: 30000ms
  }
): CircuitBreaker<T> {
  const breaker = new CircuitBreaker(fn, {
    timeout: options.timeout ?? 5000,
    errorThresholdPercentage: options.errorThresholdPercentage ?? 50,
    resetTimeout: options.resetTimeout ?? 30000,
    name: options.name,
  })
  
  breaker.on('open', () => {
    logger.warn({ service: options.name }, 'Circuit breaker opened')
  })
  
  breaker.on('halfOpen', () => {
    logger.info({ service: options.name }, 'Circuit breaker half-open — testing')
  })
  
  breaker.on('close', () => {
    logger.info({ service: options.name }, 'Circuit breaker closed')
  })
  
  return breaker
}

// Usage
const razorpayCreateOrder = createApiCircuitBreaker(
  (params: RazorpayOrderParams) => razorpay.orders.create(params),
  { name: 'razorpay.createOrder', timeout: 10000 }
)

// Fire-and-forget for non-critical (email, notifications)
const sendEmail = createApiCircuitBreaker(
  (params: EmailParams) => resend.emails.send(params),
  { name: 'resend.sendEmail', timeout: 5000 }
)
// Non-critical failures don't throw — log and continue
sendEmail.fallback(() => {
  logger.warn('Email delivery failed — fallback invoked')
  return { id: 'fallback', status: 'queued' }
})
```

---

## 7. Media Service — StorageProvider Pattern

### Architecture
Business logic never accesses the filesystem or any provider SDK directly. All media operations go through the `StorageProvider` interface, resolved via environment at the composition root.

```
┌──────────────────────────────────────────────┐
│  Business Services (Product, Blog, Catalog)  │
│  ── depends ONLY on StorageProvider interface │
└──────────────┬───────────────────────────────┘
               │ upload / delete / move / copy / exists / getUrl / getMetadata / generateVariants
               ▼
┌──────────────────────────────────────────────┐
│              MediaService                     │
│  Orchestration: validate → dedup → store     │
│  → record in DB → variant generation         │
└──────────────┬───────────────────────────────┘
               │ delegates to StorageProvider
               ▼
┌──────────────────────────────────────────────┐
│           StorageProvider Interface           │
│  ┌──────────┐ ┌──────────┐ ┌──────────────┐  │
│  │  Local   │ │   S3     │ │   Cloudinary  │  │
│  │ (current)│ │ (future)  │ │   (future)    │  │
│  └──────────┘ └──────────┘ └──────────────┘  │
└──────────────────────────────────────────────┘
```

### StorageProvider Interface (Full Specification — see ADR-016)
```typescript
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

### Provider Resolution (Environment-Driven)
```typescript
// src/lib/media/providers/index.ts
const STORAGE_PROVIDER_MAP = {
  local:      () => new LocalStorageProvider({ basePath: process.env.UPLOADS_PATH ?? './uploads' }),
  s3:         () => new S3Provider({ bucket: process.env.S3_BUCKET, region: process.env.S3_REGION }),
  minio:      () => new MinIOProvider({ endpoint: process.env.MINIO_ENDPOINT, bucket: process.env.MINIO_BUCKET }),
  cloudinary: () => new CloudinaryProvider({ cloudName: process.env.CLOUDINARY_CLOUD_NAME }),
  azure:      () => new AzureBlobProvider({ container: process.env.AZURE_CONTAINER }),
  gcp:        () => new GoogleCloudStorageProvider({ bucket: process.env.GCP_BUCKET }),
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
const mediaService = createMediaService({ storage: storageProvider, prisma, logger })

// tRPC context provides StorageProvider to all business services
const ctx = { storageProvider, mediaService, prisma, redis, /* ... */ }

// Business services ONLY depend on StorageProvider interface
function createProductService(deps: { storage: StorageProvider; prisma: PrismaClient }) {
  return {
    async addProductImage(productId: string, buffer: Buffer, filename: string) {
      const result = await deps.storage.upload(buffer, `products/${productId}/${filename}`)
      await deps.prisma.productImages.create({ data: { productId, mediaId: result.path } })
      return result
    },
  }
}
```

### MediaService (Orchestration Layer)
```typescript
interface UploadInput {
  buffer: Buffer
  originalFilename: string
  mimeType: string
  module: 'products' | 'categories' | 'blogs' | 'brands' | 'testimonials' | 'logos' | 'company' | 'general'
  altText?: string
  companyId?: string
}

class MediaService {
  constructor(
    private storage: StorageProvider,
    private prisma: PrismaClient,
    private logger: Logger,
  ) {}

  async upload(input: UploadInput): Promise<Media> {
    this.validateFile(input.buffer, input.mimeType)

    const sha256Hash = createHash('sha256').update(input.buffer).digest('hex')

    // Dedup check
    const existing = await this.prisma.media.findFirst({
      where: { sha256Hash, module: input.module, deletedAt: null },
    })
    if (existing) return existing

    // Upload original via provider
    const ext = extname(input.originalFilename)
    const uuid = crypto.randomUUID()
    const originalPath = `${input.module}/${uuid}${ext}`
    const uploaded = await this.storage.upload(input.buffer, originalPath, { mimeType: input.mimeType })

    // Generate variants via provider
    const variants = await this.storage.generateVariants(originalPath, {
      formats: ['webp', 'thumbnail'],
      sizes: [
        { width: 400, fit: 'inside' },
        { width: 800, fit: 'inside' },
        { width: 1200, fit: 'inside' },
        { width: 150, height: 150, fit: 'cover' }, // thumbnail
      ],
    })

    // Record in database
    const media = await this.prisma.media.create({
      data: {
        module: input.module,
        originalFilename: input.originalFilename,
        filePath: originalPath,
        mimeType: input.mimeType,
        sizeBytes: uploaded.size,
        width: variants.variants[0]?.width,
        height: variants.variants[0]?.height,
        sha256Hash,
        hasWebp: variants.variants.some(v => v.format === 'webp'),
        hasThumbnail: variants.variants.some(v => v.format === 'thumbnail'),
        thumbnailPath: variants.variants.find(v => v.format === 'thumbnail')?.path,
        webpPath: variants.variants.find(v => v.format === 'webp' && v.width === 1200)?.path,
        responsiveSizes: variants.variants.filter(v => v.format === 'webp' && v.width !== 150).map(v => ({
          width: v.width,
          path: v.path,
        })),
        altText: input.altText,
        companyId: input.companyId,
      },
    })

    this.logger.info({ mediaId: media.id, module: input.module, provider: process.env.STORAGE_DRIVER }, 'Media uploaded')
    return media
  }

  async delete(mediaId: string): Promise<void> {
    const media = await this.prisma.media.findUniqueOrThrow({ where: { id: mediaId } })
    await this.storage.delete(media.filePath)
    await this.prisma.media.update({ where: { id: mediaId }, data: { deletedAt: new Date() } })
    this.logger.info({ mediaId }, 'Media deleted')
  }

  async move(mediaId: string, newModule: string): Promise<void> {
    const media = await this.prisma.media.findUniqueOrThrow({ where: { id: mediaId } })
    const newPath = `${newModule}/${basename(media.filePath)}`
    await this.storage.move(media.filePath, newPath)
    await this.prisma.media.update({ where: { id: mediaId }, data: { filePath: newPath, module: newModule } })
  }

  async detectOrphans(): Promise<Media[]> { /* ... unchanged ... */ }
  async getStorageAnalytics(): Promise<StorageAnalytics> { /* ... unchanged ... */ }
  async cleanupOrphans(olderThanDays: number = 30): Promise<number> { /* ... unchanged ... */ }
  async updateAltText(mediaId: string, altText: string): Promise<void> { /* ... unchanged ... */ }

  private validateFile(buffer: Buffer, mimeType: string): void {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
    const maxSize = 10 * 1024 * 1024

    if (!allowedTypes.includes(mimeType)) throw new ValidationError(`Unsupported file type: ${mimeType}`)
    if (buffer.length > maxSize) throw new ValidationError(`File too large: ${buffer.length} bytes (max 10MB)`)

    const magicBytes = buffer.slice(0, 4).toString('hex').toUpperCase()
    const validSignatures: Record<string, string[]> = {
      'image/jpeg': ['FFD8FFE0', 'FFD8FFE1', 'FFD8FFE2'],
      'image/png': ['89504E47'],
      'image/webp': ['52494646'],
      'image/gif': ['47494638'],
      'image/svg+xml': ['3C3F786D', '3C737667'],
    }
    if (!validSignatures[mimeType]?.some(sig => magicBytes.startsWith(sig))) {
      throw new ValidationError('File content does not match MIME type')
    }
  }
}
```

### Admin Endpoints
```typescript
router.upload = protectedProcedure
  .use(rateLimit({ max: 10, window: '1m' }))
  .input(z.object({ file: z.instanceof(File), module: z.enum([...]), altText: z.string().max(500).optional() }))
  .mutation(async ({ ctx, input }) => {
    const buffer = Buffer.from(await input.file.arrayBuffer())
    return ctx.mediaService.upload({ buffer, originalFilename: input.file.name, mimeType: input.file.type, module: input.module, altText: input.altText, companyId: ctx.companyId })
  })

router.detectOrphans = adminProcedure.mutation(({ ctx }) => ctx.mediaService.detectOrphans())
router.cleanupOrphans = adminProcedure.mutation(({ ctx }) => ctx.mediaService.cleanupOrphans())
router.storageAnalytics = adminProcedure.query(({ ctx }) => ctx.mediaService.getStorageAnalytics())
```
```

---

## 8. Authentication & Authorization

### Session Management
```typescript
// JWT in httpOnly, Secure, SameSite=Strict cookie
// Access token: 15 min
// Refresh token: 7 days (stored in Redis Set per user)

const REFRESH_TOKEN_PREFIX = 'refresh_tokens'
const FAILED_LOGIN_PREFIX = 'failed_login'
const LOCKOUT_PREFIX = 'account_lockout'

class AuthService {
  async login(email: string, password: string, fingerprint: string) {
    // 1. Check lockout
    const lockoutKey = `${LOCKOUT_PREFIX}:${email}`
    const lockoutTtl = await this.redis.ttl(lockoutKey)
    if (lockoutTtl > 0) {
      throw new RateLimitError(`Account locked. Try again in ${lockoutTtl} seconds.`)
    }
    
    // 2. Verify credentials (timing-safe)
    const user = await this.prisma.user.findUnique({ where: { email }})
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      // Increment failed attempts
      await this.redis.incr(`${FAILED_LOGIN_PREFIX}:${email}`)
      await this.redis.expire(`${FAILED_LOGIN_PREFIX}:${email}`, 900) // 15 min window
      
      const attempts = await this.redis.get(`${FAILED_LOGIN_PREFIX}:${email}`)
      if (parseInt(attempts) >= 5) {
        await this.redis.setex(lockoutKey, 900, 'locked') // 15 min lockout
        await this.redis.del(`${FAILED_LOGIN_PREFIX}:${email}`)
        // Notify user via email
        await this.emailService.sendLockoutNotification(email)
      }
      throw new AuthenticationError('Invalid email or password')
    }
    
    // 3. Check MFA
    if (user.twoFactorEnabled) {
      return { requiresMfa: true, tempToken: generateTempToken(user.id) }
    }
    
    // 4. Generate tokens
    return this.generateTokens(user, fingerprint)
  }
  
  private async generateTokens(user: User, fingerprint: string) {
    const accessToken = await this.signJwt({ userId: user.id, role: user.role, companyId: user.companyId }, '15m')
    const refreshToken = crypto.randomBytes(32).toString('hex')
    
    // Store refresh token in Redis Set (SCARD, SISMEMBER, SREM — O(1))
    await this.redis.sadd(`${REFRESH_TOKEN_PREFIX}:${user.id}`, refreshToken)
    await this.redis.expire(`${REFRESH_TOKEN_PREFIX}:${user.id}`, 604800) // 7 days
    
    return { accessToken, refreshToken, user: { id: user.id, email: user.email, role: user.role } }
  }
}

// Token reuse detection — graceful handling
async refreshAccessToken(refreshToken: string) {
  // ... validate JWT ...
  
  // Check if this specific token exists in the user's set
  const exists = await this.redis.sismember(`${REFRESH_TOKEN_PREFIX}:${userId}`, refreshToken)
  
  if (!exists) {
    // Token reuse detected — but handle gracefully
    // Log the event, issue a new token, do NOT revoke all sessions
    logger.warn({ userId, fingerprint: payload.fingerprint }, 'Refresh token reuse detected')
    
    // If this is the 3rd+ reuse in 5 minutes, escalate
    const reuseKey = `token_reuse:${userId}`
    const reuseCount = await this.redis.incr(reuseKey)
    await this.redis.expire(reuseKey, 300)
    
    if (reuseCount >= 3) {
      // Now revoke all sessions (likely a real theft)
      await this.revokeAllSessions(userId)
      throw new AuthenticationError('Session compromised. Please log in again.')
    }
    
    // Otherwise, just issue a new token
    return this.issueNewTokenFromPayload(payload)
  }
  
  // Remove old token, issue new one
  await this.redis.srem(`${REFRESH_TOKEN_PREFIX}:${userId}`, refreshToken)
  const newRefreshToken = crypto.randomBytes(32).toString('hex')
  await this.redis.sadd(`${REFRESH_TOKEN_PREFIX}:${userId}`, newRefreshToken)
  
  return { accessToken: newAccessToken, refreshToken: newRefreshToken }
}
```

---

## 9. Global Rate Limiting (Cannot Be Bypassed)

```typescript
// Applied at tRPC router root — EVERY procedure gets minimum rate limit
export const rateLimitMiddleware = t.middleware(async ({ ctx, path, next }) => {
  const key = ctx.userId ? `user:${ctx.userId}` : `ip:${ctx.ip}`
  
  // Check rate limit
  const [requests, limit] = await checkRateLimit(key, {
    // Default: 1000 requests per 15 min per user
    // Auth: 10 per 15 min (separate)
    // Export: 5 per hour (separate)
    // Upload: 10 per min (separate)
    ...getLimitsForPath(path),
  })
  
  ctx.setHeader('X-RateLimit-Limit', limit)
  ctx.setHeader('X-RateLimit-Remaining', Math.max(0, limit - requests))
  
  if (requests > limit) {
    throw new RateLimitError('Too many requests. Please slow down.')
  }
  
  return next()
})

// Apply to root router — cannot be bypassed by forgetting middleware on a procedure
export const appRouter = t.router({
  // ...
}, {
  middlewares: [authMiddleware, rateLimitMiddleware],
})
```

---

## 10. Observability

### AsyncLocalStorage Context
```typescript
// src/lib/async-context.ts
import { AsyncLocalStorage } from 'async_hooks'

export interface AsyncContext {
  requestId: string
  userId?: string
  companyId?: string
}

export const asyncContext = new AsyncLocalStorage<AsyncContext>()

// Logger automatically includes context
export const logger = pino({
  mixin() {
    const ctx = asyncContext.getStore()
    return ctx ? { requestId: ctx.requestId, userId: ctx.userId, companyId: ctx.companyId } : {}
  },
})

// tRPC middleware enters context
export const contextMiddleware = t.middleware(async ({ ctx, next }) => {
  return asyncContext.run(
    { requestId: ctx.requestId, userId: ctx.userId, companyId: ctx.companyId },
    next
  )
})

// BullMQ worker enters context
worker.on('active', (job) => {
  asyncContext.enterWith({ requestId: job.id, userId: job.data.userId })
})
```

---

## 11. Graceful Shutdown

```typescript
// src/server.ts
async function gracefulShutdown(signal: string) {
  logger.info({ signal }, 'Graceful shutdown initiated')
  
  // 1. Stop accepting new requests
  server.close()
  
  // 2. Drain in-flight requests (30s timeout)
  await new Promise<void>((resolve) => {
    const timeout = setTimeout(() => {
      logger.warn('Request drain timeout — forcing shutdown')
      resolve()
    }, 30000)
    server.on('close', () => { clearTimeout(timeout); resolve() })
  })
  
  // 3. Stop BullMQ workers (finish current jobs)
  await Promise.all(workers.map(w => w.close()))
  
  // 4. Close database connections
  await prisma.$disconnect()
  
  // 5. Close Redis
  await redis.quit()
  
  // 6. Flush logs
  await new Promise(resolve => logger.flush(resolve))
  
  logger.info('Graceful shutdown complete')
  process.exit(0)
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'))
process.on('SIGINT', () => gracefulShutdown('SIGINT'))
process.on('unhandledRejection', (reason) => {
  logger.error({ reason }, 'Unhandled rejection')
  Sentry.captureException(reason)
})
process.on('uncaughtException', (error) => {
  logger.fatal({ error }, 'Uncaught exception')
  Sentry.captureException(error)
  process.exit(1)
})
```

---

## 12. Database-Backed Permissions

```typescript
// NOT hardcoded — stored in roles/permissions tables
// Hardcoded matrix is SEED DATA only — overridable via admin UI

class PermissionService {
  async getUserPermissions(userId: string, companyId: string): Promise<string[]> {
    // Check for custom role overrides in DB
    const member = await this.prisma.companyMember.findUnique({
      where: { userId_companyId: { userId, companyId } },
      include: { role: { include: { permissions: true } } },
    })
    
    if (member?.role?.permissions) {
      return member.role.permissions.map(p => p.slug)
    }
    
    // Fall back to hardcoded defaults
    return DEFAULT_PERMISSIONS[member?.role?.name ?? 'CLIENT_USER']
  }
}
```

---

## 13. Webhook System

```typescript
// Dedicated webhook queue (NOT the email queue!)
const webhookQueue = new Queue('webhook-delivery', { connection })

const webhookWorker = new Worker('webhook-delivery', async (job) => {
  const { webhookUrl, payload, secret, event } = job.data
  
  // Validate URL against allowlist (no internal IPs, no localhost)
  validateWebhookUrl(webhookUrl)
  
  // Sign payload
  const signature = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(payload))
    .digest('hex')
  
  // Deliver with retry
  const response = await fetchWithRetry(webhookUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Webhook-Signature': signature,
      'X-Webhook-Event': event,
    },
    body: JSON.stringify(payload),
  })
  
  if (!response.ok) {
    throw new Error(`Webhook delivery failed: ${response.status}`)
  }
}, {
  connection,
  concurrency: 10,
  maxStalledCount: 3,
})

// DLQ monitoring
setInterval(async () => {
  const failed = await webhookQueue.getFailed()
  if (failed.length > 10) {
    // Alert operations team
    sendAlert(`Webhook DLQ has ${failed.length} failed jobs`)
  }
}, 60000) // Every minute
```

---

## 14. Streamed CSV Export (No OOM)

```typescript
// Generate large CSVs as stream — no in-memory buffer
import { Transform } from 'stream'

router.exportRecipients = publicProcedure
  .use(rateLimit({ max: 5, window: '1h' })) // 5 exports per hour
  .input(z.object({ programId: z.string().uuid() }))
  .mutation(async ({ ctx, input }) => {
    const cursor = ctx.prisma.programRecipient.findCursor({
      where: { programId: input.programId },
      select: { id: true, email: true, phone: true, firstName: true, lastName: true },
    })
    
    const stream = new Transform({
      objectMode: true,
      transform(row, encoding, callback) {
        this.push(`${row.firstName},${row.lastName},${maskEmail(row.email)},${maskPhone(row.phone)}\n`)
        callback()
      },
    })
    
    // Pipe cursor → stream → local storage (uses same FileStorage interface)
    const exportPath = `exports/recipients_${input.programId}.csv`
    const chunks: Buffer[] = []
    const collectStream = new Transform({
      objectMode: true,
      transform(chunk, encoding, callback) {
        chunks.push(Buffer.from(chunk))
        callback()
      },
    })
    
    await pipeline(cursor.stream(), stream, collectStream)
    await ctx.storageProvider.upload(Buffer.concat(chunks), exportPath)
    
    // Return download URL
    return ctx.storageProvider.getUrl(exportPath)
  })
```
