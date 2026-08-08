# Book 09: Backend Architecture

## UVACAS Gifting Solution — Node.js 22 + TypeScript + tRPC + Prisma

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [API Layer](#2-api-layer)
3. [Authentication & Authorization](#3-authentication--authorization)
4. [Service Layer](#4-service-layer)
5. [Repository / Data Access Layer](#5-repository--data-access-layer)
6. [Action Pattern](#6-action-pattern)
7. [Caching Strategy](#7-caching-strategy)
8. [Background Jobs / Queues](#8-background-jobs--queues)
9. [Email System](#9-email-system)
10. [File Upload & Image Processing](#10-file-upload--image-processing)
11. [Logging](#11-logging)
12. [Monitoring & Observability](#12-monitoring--observability)
13. [Security](#13-security)
14. [Error Handling](#14-error-handling)
15. [API Versioning Strategy](#15-api-versioning-strategy)
16. [Webhook System](#16-webhook-system)
17. [Integration Layer](#17-integration-layer)
18. [Data Export](#18-data-export)
19. [Environment Configuration](#19-environment-configuration)
20. [API Documentation](#20-api-documentation)

---

## 1. Architecture Overview

The UVACAS backend follows a **strict layered architecture** with four distinct layers. Every request flows through these layers in sequence — no layer skips another. This ensures separation of concerns, testability, and maintainability as the system scales.

### 1.1 Layer Diagram

```
┌──────────────────────────────────────────────────┐
│                 API Layer (tRPC)                  │
│  Auth → Validation → Rate-Limit → Logging        │
├──────────────────────────────────────────────────┤
│               Service Layer (Business Logic)      │
│  Orchestration → Validation → Computation        │
├──────────────────────────────────────────────────┤
│            Action Layer (Write Operations)        │
│  Authorization → Business Logic → Events         │
├──────────────────────────────────────────────────┤
│           Repository Layer (Data Access)          │
│  Prisma Queries → Cache → Raw SQL (rare)         │
├──────────────────────────────────────────────────┤
│     PostgreSQL 16 │ Redis │ S3 │ Cloudinary       │
└──────────────────────────────────────────────────┘
```

### 1.2 Request Lifecycle

1. HTTP request arrives at the Node.js server (Express or Fastify as tRPC adapter)
2. Request passes through the **middleware chain**: CORS → Helmet → Request ID → Body Parser → Rate Limiter → Auth → Router
3. tRPC router resolves the procedure and runs the **procedure middleware** chain
4. Procedure calls a **Service function** which contains business logic
5. Service optionally delegates to an **Action** for complex write operations
6. Service/Action calls **Repository** methods for data access
7. Response flows back through the layers
8. **Global error handler** catches any thrown exception and normalizes it
9. Structured log entry is written with the result

### 1.3 Folder Structure

```
src/
├── server.ts                    # Entry point — creates HTTP server
├── app.ts                       # Express/Fastify app setup, middleware
├── config/
│   ├── env.ts                   # Environment variable validation
│   ├── constants.ts             # System-wide constants
│   └── logger.ts                # Logger initialization
├── api/
│   ├── trpc.ts                  # tRPC context builder, router merging
│   ├── routers/
│   │   ├── index.ts             # Root router — merges all domain routers
│   │   ├── auth.router.ts
│   │   ├── user.router.ts
│   │   ├── product.router.ts
│   │   ├── program.router.ts
│   │   ├── order.router.ts
│   │   ├── vendor.router.ts
│   │   ├── company.router.ts
│   │   ├── recipient.router.ts
│   │   ├── catalog.router.ts
│   │   ├── analytics.router.ts
│   │   ├── webhook.router.ts
│   │   ├── export.router.ts
│   │   ├── integration.router.ts
│   │   └── admin.router.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts    # JWT verification, session check
│   │   ├── rbac.middleware.ts    # Role & permission check
│   │   ├── rate-limit.middleware.ts
│   │   ├── validate.middleware.ts # Zod schema validation
│   │   └── audit-log.middleware.ts
│   └── schemas/
│       ├── auth.schema.ts        # Zod schemas for auth endpoints
│       ├── user.schema.ts
│       ├── product.schema.ts
│       ├── program.schema.ts
│       ├── order.schema.ts
│       ├── vendor.schema.ts
│       ├── company.schema.ts
│       └── common.schema.ts      # Shared types: pagination, filters
├── services/
│   ├── auth.service.ts
│   ├── user.service.ts
│   ├── product.service.ts
│   ├── program.service.ts
│   ├── order.service.ts
│   ├── vendor.service.ts
│   ├── company.service.ts
│   ├── recipient.service.ts
│   ├── catalog.service.ts
│   ├── analytics.service.ts
│   ├── email.service.ts
│   ├── notification.service.ts
│   ├── export.service.ts
│   ├── webhook.service.ts
│   ├── integration.service.ts
│   └── cache.service.ts
├── actions/
│   ├── create-program.action.ts
│   ├── update-program.action.ts
│   ├── submit-order.action.ts
│   ├── process-payment.action.ts
│   ├── assign-recipient.action.ts
│   ├── invite-company-member.action.ts
│   ├── upload-media.action.ts
│   ├── import-recipients.action.ts
│   └── export-data.action.ts
├── repositories/
│   ├── base.repository.ts        # Generic CRUD repository
│   ├── user.repository.ts
│   ├── product.repository.ts
│   ├── program.repository.ts
│   ├── order.repository.ts
│   ├── vendor.repository.ts
│   ├── company.repository.ts
│   ├── recipient.repository.ts
│   ├── catalog.repository.ts
│   └── integration.repository.ts
├── integrations/
│   ├── base-integration.ts       # Adapter interface
│   ├── hris/
│   │   ├── hibob.adapter.ts
│   │   ├── bamboohr.adapter.ts
│   │   └── zohopeople.adapter.ts
│   ├── crm/
│   │   ├── salesforce.adapter.ts
│   │   └── hubspot.adapter.ts
│   ├── payment/
│   │   ├── razorpay.adapter.ts
│   │   └── stripe.adapter.ts
│   └── logistics/
│       ├── shiprocket.adapter.ts
│       ├── delhivery.adapter.ts
│       └── dunzo.adapter.ts
├── jobs/
│   ├── queue.ts                  # BullMQ queue definitions
│   ├── workers/
│   │   ├── email.worker.ts
│   │   ├── order-processor.worker.ts
│   │   ├── image-optimizer.worker.ts
│   │   ├── report-generator.worker.ts
│   │   ├── data-exporter.worker.ts
│   │   └── reminder.worker.ts
│   └── schedulers/
│       ├── program-reminder.scheduler.ts
│       └── subscription-renewal.scheduler.ts
├── lib/
│   ├── prisma.ts                 # Prisma client singleton
│   ├── redis.ts                  # Redis client (Upstash)
│   ├── cloudinary.ts             # Cloudinary SDK config
│   ├── s3.ts                     # AWS S3 client
│   ├── resend.ts                 # Resend email client
│   ├── errors.ts                 # Custom error classes
│   ├── pagination.ts             # Pagination helpers
│   ├── crypto.ts                 # Encryption, hashing utilities
│   └── webhook.ts                # Webhook signing & verification
├── types/
│   ├── context.ts                # tRPC context type
│   ├── pagination.ts
│   ├── express.d.ts              # Express augmentation
│   └── enums.ts                  # Shared enum types
└── utils/
    ├── slug.ts
    ├── phone.ts
    ├── price.ts
    ├── date.ts
    ├── validators.ts
    └── sanitize.ts
```

---

## 2. API Layer

### 2.1 tRPC Setup

UVACAS uses **tRPC** as the primary API layer for all client-facing endpoints. tRPC provides end-to-end type safety — the frontend imports types directly from the backend package, eliminating manual API client generation and runtime type mismatches.

```typescript
// src/api/trpc.ts
import { initTRPC, TRPCError } from '@trpc/server';
import superjson from 'superjson';
import { ZodError } from 'zod';
import type { Context } from '@/types/context';

const t = initTRPC.context<Context>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError:
          error.cause instanceof ZodError ? error.cause.flatten() : null,
      },
    };
  },
});

export const router = t.router;
export const publicProcedure = t.procedure;
export const middleware = t.middleware;
export const mergeRouters = t.mergeRouters;
```

### 2.2 Context Builder

```typescript
// src/api/trpc.ts (continued)
import { inferAsyncReturnType } from '@trpc/server';
import type { CreateHTTPContextOptions } from '@trpc/server/adapters/standalone';
import type { CreateWSSContextFnOptions } from '@trpc/server/adapters/ws';
import { getSessionFromToken } from '@/services/auth.service';

export async function createContext(opts: CreateHTTPContextOptions | CreateWSSContextFnOptions) {
  const session = await getSessionFromToken(opts.req.headers.authorization);
  return {
    req: opts.req,
    res: opts.res,
    session,
    db: prisma,
    redis,
  };
}

export type Context = inferAsyncReturnType<typeof createContext>;
```

### 2.3 Middleware Chain

Procedures are composed using a middleware chain that runs in sequence:

```typescript
// src/api/middleware/auth.middleware.ts
export const requireAuth = middleware(({ ctx, next }) => {
  if (!ctx.session?.userId) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Authentication required' });
  }
  return next({
    ctx: { ...ctx, userId: ctx.session.userId, userRole: ctx.session.role },
  });
});

// src/api/middleware/rbac.middleware.ts
export const requireRole = (...roles: UserRole[]) =>
  middleware(({ ctx, next }) => {
    if (!ctx.userRole || !roles.includes(ctx.userRole as UserRole)) {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: `Requires one of roles: ${roles.join(', ')}`,
      });
    }
    return next();
  });

// Permission-based check (granular)
export const requirePermission = (resource: string, action: CrudAction) =>
  middleware(({ ctx, next }) => {
    const hasPermission = checkPermission(ctx.userRole, resource, action);
    if (!hasPermission) {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: `Missing ${action} on ${resource}`,
      });
    }
    return next();
  });

// src/api/middleware/rate-limit.middleware.ts
export const rateLimit = (maxRequests: number, windowMs: number) =>
  middleware(async ({ ctx, next }) => {
    const key = `ratelimit:${ctx.session?.userId ?? ctx.req.ip}`;
    const current = await ctx.redis.incr(key);
    if (current === 1) await ctx.redis.pexpire(key, windowMs);
    if (current > maxRequests) {
      throw new TRPCError({ code: 'TOO_MANY_REQUESTS' });
    }
    return next();
  });

// src/api/middleware/validate.middleware.ts
import { z } from 'zod';

export const validate = <T extends z.ZodTypeAny>(schema: T) =>
  middleware(async ({ ctx, next, rawInput }) => {
    const parsed = schema.parse(rawInput);
    return next({ ctx: { ...ctx, parsedInput: parsed as z.infer<T> } });
  });
```

### 2.4 Domain Router Example

```typescript
// src/api/routers/program.router.ts
import { z } from 'zod';
import { router, publicProcedure } from '@/api/trpc';
import { requireAuth, requirePermission, rateLimit, validate } from '@/api/middleware';
import { programSchema, programFilterSchema } from '@/api/schemas/program.schema';
import * as programService from '@/services/program.service';

export const programRouter = router({
  list: publicProcedure
    .use(requireAuth)
    .use(rateLimit(100, 60000))
    .input(programFilterSchema)
    .query(({ ctx, input }) =>
      programService.listPrograms(ctx.userId, input)
    ),

  getById: publicProcedure
    .use(requireAuth)
    .input(z.object({ id: z.string().uuid() }))
    .query(({ ctx, input }) =>
      programService.getProgramById(input.id, ctx.userId)
    ),

  create: publicProcedure
    .use(requireAuth)
    .use(requirePermission('program', 'create'))
    .use(validate(programSchema))
    .mutation(({ ctx, input }) =>
      programService.createProgram(ctx.userId, input)
    ),

  update: publicProcedure
    .use(requireAuth)
    .use(requirePermission('program', 'update'))
    .input(z.object({ id: z.string().uuid(), data: programSchema.partial() }))
    .mutation(({ ctx, input }) =>
      programService.updateProgram(input.id, ctx.userId, input.data)
    ),

  delete: publicProcedure
    .use(requireAuth)
    .use(requirePermission('program', 'delete'))
    .input(z.object({ id: z.string().uuid() }))
    .mutation(({ ctx, input }) =>
      programService.deleteProgram(input.id, ctx.userId)
    ),
});
```

### 2.5 Router Merging

```typescript
// src/api/routers/index.ts
import { router } from '@/api/trpc';
import { authRouter } from './auth.router';
import { userRouter } from './user.router';
import { productRouter } from './product.router';
import { programRouter } from './program.router';
import { orderRouter } from './order.router';
import { vendorRouter } from './vendor.router';
import { companyRouter } from './company.router';
import { recipientRouter } from './recipient.router';
import { catalogRouter } from './catalog.router';
import { analyticsRouter } from './analytics.router';
import { webhookRouter } from './webhook.router';
import { exportRouter } from './export.router';
import { integrationRouter } from './integration.router';
import { adminRouter } from './admin.router';

export const appRouter = router({
  auth: authRouter,
  user: userRouter,
  product: productRouter,
  program: programRouter,
  order: orderRouter,
  vendor: vendorRouter,
  company: companyRouter,
  recipient: recipientRouter,
  catalog: catalogRouter,
  analytics: analyticsRouter,
  webhook: webhookRouter,
  export: exportRouter,
  integration: integrationRouter,
  admin: adminRouter,
});

export type AppRouter = typeof appRouter;
```

### 2.6 Server Entry Point

```typescript
// src/server.ts
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import cors from 'cors';
import helmet from 'helmet';
import { appRouter } from '@/api/routers';
import { createContext } from '@/api/trpc';
import { globalErrorHandler } from '@/lib/errors';
import { logger } from '@/config/logger';

const server = createHTTPServer({
  router: appRouter,
  createContext,
  middleware: [
    helmet(),
    cors({ origin: process.env.CORS_ORIGIN?.split(',') ?? '*', credentials: true }),
    globalErrorHandler,
  ],
  onError: ({ error, path, input }) => {
    logger.error({ error, path, input }, 'tRPC error');
    if (process.env.SENTRY_DSN) {
      Sentry.captureException(error, { tags: { path } });
    }
  },
});

server.listen(4000);
logger.info('Backend server listening on http://localhost:4000');
```

---

## 3. Authentication & Authorization

### 3.1 JWT-Based Auth with Refresh Tokens

UVACAS uses a dual-token strategy: short-lived access tokens (15 minutes) and long-lived refresh tokens (7 days). Refresh tokens are stored in Redis with a device fingerprint for revocation capability.

```typescript
// src/services/auth.service.ts
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { TRPCError } from '@trpc/server';
import { prisma } from '@/lib/prisma';
import { redis } from '@/lib/redis';
import type { UserRole } from '@prisma/client';

const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY = 60 * 60 * 24 * 7; // 7 days in seconds

interface TokenPayload {
  userId: string;
  role: UserRole;
  companyId?: string;
}

export async function login(email: string, password: string, fingerprint?: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid credentials' });
  }
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid credentials' });
  }
  const payload: TokenPayload = { userId: user.id, role: user.role as UserRole, companyId: user.activeCompanyId ?? undefined };
  const accessToken = jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: ACCESS_TOKEN_EXPIRY });
  const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET!, { expiresIn: '7d' });
  const refreshKey = `refresh:${user.id}:${fingerprint ?? 'default'}`;
  await redis.setex(refreshKey, REFRESH_TOKEN_EXPIRY, refreshToken);
  return { accessToken, refreshToken, user: sanitizeUser(user) };
}

export async function refresh(refreshToken: string, fingerprint?: string) {
  try {
    const payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as TokenPayload;
    const refreshKey = `refresh:${payload.userId}:${fingerprint ?? 'default'}`;
    const stored = await redis.get(refreshKey);
    if (stored !== refreshToken) {
      // Possible token reuse — revoke all sessions for this user
      await revokeAllSessions(payload.userId);
      throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Token reuse detected' });
    }
    const newPayload: TokenPayload = { userId: payload.userId, role: payload.role, companyId: payload.companyId };
    const newAccessToken = jwt.sign(newPayload, process.env.JWT_SECRET!, { expiresIn: ACCESS_TOKEN_EXPIRY });
    const newRefreshToken = jwt.sign(newPayload, process.env.JWT_REFRESH_SECRET!, { expiresIn: '7d' });
    await redis.setex(refreshKey, REFRESH_TOKEN_EXPIRY, newRefreshToken);
    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  } catch {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid or expired refresh token' });
  }
}

export async function getSessionFromToken(authHeader?: string) {
  if (!authHeader?.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7);
  try {
    return jwt.verify(token, process.env.JWT_SECRET!) as TokenPayload;
  } catch {
    return null;
  }
}

export async function revokeAllSessions(userId: string) {
  const keys = await redis.keys(`refresh:${userId}:*`);
  if (keys.length > 0) await redis.del(...keys);
}
```

### 3.2 NextAuth.js Integration

The frontend uses NextAuth.js v5 as the authentication framework. The backend exposes a custom NextAuth provider that issues JWT tokens through the tRPC `auth.login` procedure:

```typescript
// Auth.js provider config (frontend side)
// Referenced here for backend compatibility
export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        // Calls backend tRPC endpoint
        const res = await fetch(`${process.env.BACKEND_URL}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(credentials),
        });
        const data = await res.json();
        if (res.ok && data.accessToken) return data;
        return null;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.accessToken = user.accessToken;
        token.refreshToken = user.refreshToken;
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      return session;
    },
  },
};
```

### 3.3 API Key Authentication

For programmatic access (integrations, SDKs), clients authenticate via API keys:

```typescript
// src/services/auth.service.ts (continued)
export async function authenticateApiKey(apiKey: string) {
  const hash = createHash('sha256').update(apiKey).digest('hex');
  const keyRecord = await prisma.apiKey.findUnique({ where: { keyHash: hash } });
  if (!keyRecord || !keyRecord.isActive || keyRecord.expiresAt < new Date()) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid or expired API key' });
  }
  await prisma.apiKey.update({
    where: { id: keyRecord.id },
    data: { lastUsedAt: new Date() },
  });
  return { userId: keyRecord.userId, role: keyRecord.role, companyId: keyRecord.companyId };
}

// tRPC middleware for API key auth
export const requireApiKey = middleware(async ({ ctx, next }) => {
  const apiKey = ctx.req.headers['x-api-key'] as string;
  if (!apiKey) throw new TRPCError({ code: 'UNAUTHORIZED', message: 'API key required' });
  const session = await authenticateApiKey(apiKey);
  return next({ ctx: { ...ctx, userId: session.userId, userRole: session.role } });
});
```

### 3.4 Role-Based Access Control (RBAC)

```typescript
// src/types/enums.ts
export enum UserRole {
  SUPER_ADMIN = 'super_admin',
  ADMIN = 'admin',
  COMPANY_ADMIN = 'company_admin',
  COMPANY_MEMBER = 'company_member',
  VENDOR = 'vendor',
}

export enum CrudAction {
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
}

// Permissions matrix
const PERMISSIONS: Record<UserRole, Record<string, CrudAction[]>> = {
  [UserRole.SUPER_ADMIN]: {
    user: ['create', 'read', 'update', 'delete'],
    company: ['create', 'read', 'update', 'delete'],
    program: ['create', 'read', 'update', 'delete'],
    product: ['create', 'read', 'update', 'delete'],
    order: ['create', 'read', 'update', 'delete'],
    vendor: ['create', 'read', 'update', 'delete'],
    analytics: ['read'],
    settings: ['create', 'read', 'update', 'delete'],
  },
  [UserRole.ADMIN]: {
    user: ['create', 'read', 'update'],
    company: ['create', 'read', 'update'],
    program: ['create', 'read', 'update', 'delete'],
    product: ['create', 'read', 'update', 'delete'],
    order: ['create', 'read', 'update', 'delete'],
    vendor: ['create', 'read', 'update', 'delete'],
    analytics: ['read'],
    settings: ['read', 'update'],
  },
  [UserRole.COMPANY_ADMIN]: {
    user: ['create', 'read', 'update'],
    company: ['read', 'update'],
    program: ['create', 'read', 'update', 'delete'],
    product: ['read'],
    order: ['create', 'read', 'update'],
    analytics: ['read'],
  },
  [UserRole.COMPANY_MEMBER]: {
    program: ['create', 'read', 'update'],
    order: ['create', 'read'],
    analytics: ['read'],
  },
  [UserRole.VENDOR]: {
    product: ['create', 'read', 'update'],
    order: ['read', 'update'],
  },
};

export function checkPermission(role: UserRole, resource: string, action: CrudAction): boolean {
  return PERMISSIONS[role]?.[resource]?.includes(action) ?? false;
}
```

---

## 4. Service Layer

Services contain **pure business logic** with no HTTP or transport concerns. They receive typed inputs, call repositories and actions, orchestrate workflows, and return typed outputs. Services never access `ctx.req` or `ctx.res` directly.

### 4.1 Service Pattern

```typescript
// src/services/program.service.ts
import { TRPCError } from '@trpc/server';
import { prisma } from '@/lib/prisma';
import { redis } from '@/lib/redis';
import * as programRepo from '@/repositories/program.repository';
import * as companyRepo from '@/repositories/company.repository';
import { CreateProgramAction } from '@/actions/create-program.action';
import type { ProgramFilter, CreateProgramInput, ProgramWithDetails } from '@/types/program';

const PROGRAM_CACHE_TTL = 300; // 5 minutes

export async function listPrograms(
  userId: string,
  filters: ProgramFilter
): Promise<{ programs: ProgramWithDetails[]; total: number }> {
  const cacheKey = `programs:list:${userId}:${JSON.stringify(filters)}`;
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);
  const result = await programRepo.findAll(userId, filters);
  await redis.setex(cacheKey, PROGRAM_CACHE_TTL, JSON.stringify(result));
  return result;
}

export async function getProgramById(
  programId: string,
  userId: string
): Promise<ProgramWithDetails> {
  const program = await programRepo.findById(programId);
  if (!program) {
    throw new TRPCError({ code: 'NOT_FOUND', message: 'Program not found' });
  }
  // Verify the user has access to this program's company
  const membership = await companyRepo.findMembership(userId, program.companyId);
  if (!membership) {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
  }
  return program;
}

export async function createProgram(
  userId: string,
  input: CreateProgramInput
): Promise<ProgramWithDetails> {
  const action = new CreateProgramAction(prisma, redis);
  return action.execute(userId, input);
}

export async function updateProgram(
  programId: string,
  userId: string,
  data: Partial<CreateProgramInput>
): Promise<ProgramWithDetails> {
  const existing = await programRepo.findById(programId);
  if (!existing) throw new TRPCError({ code: 'NOT_FOUND' });
  if (existing.status !== 'draft') {
    throw new TRPCError({
      code: 'PRECONDITION_FAILED',
      message: 'Only draft programs can be edited',
    });
  }
  const result = await prisma.$transaction(async (tx) => {
    const updated = await programRepo.update(tx, programId, data);
    const cacheKey = `programs:list:${userId}:*`;
    await redis.delByPattern(cacheKey);
    return updated;
  });
  return result;
}

export async function deleteProgram(programId: string, userId: string): Promise<void> {
  const program = await programRepo.findById(programId);
  if (!program) throw new TRPCError({ code: 'NOT_FOUND' });
  if (program.createdById !== userId) {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Cannot delete another user\'s program' });
  }
  await programRepo.softDelete(programId);
  await redis.delByPattern(`programs:list:${userId}:*`);
}
```

### 4.2 Dependency Injection Approach

UVACAS uses a lightweight DI pattern based on **function factories** with explicit parameter passing rather than a DI container. This keeps the code simple and avoids framework lock-in:

```typescript
// src/services/email.service.ts
import { Resend } from 'resend';
import { render } from '@react-email/render';
import { prisma } from '@/lib/prisma';

export function createEmailService(deps: {
  resend: Resend;
  fromAddress: string;
  replyToAddress: string;
}) {
  return {
    async sendTemplatedEmail(params: {
      to: string;
      subject: string;
      template: React.ReactElement;
      metadata?: Record<string, unknown>;
    }) {
      const { to, subject, template, metadata } = params;
      const html = render(template);
      const result = await deps.resend.emails.send({
        from: deps.fromAddress,
        replyTo: deps.replyToAddress,
        to,
        subject,
        html,
      });
      await prisma.emailLog.create({
        data: {
          recipient: to,
          subject,
          templateName: template.type.name,
          sentAt: new Date(),
          messageId: result.id,
          metadata: metadata ?? {},
        },
      });
      return result;
    },
    async sendRawEmail(params: { to: string; subject: string; html: string }) {
      return deps.resend.emails.send({
        from: deps.fromAddress,
        to: params.to,
        subject: params.subject,
        html: params.html,
      });
    },
  };
}

export type EmailService = ReturnType<typeof createEmailService>;
```

### 4.3 Transaction Management

Transactional boundaries are managed in services using Prisma's `$transaction`:

```typescript
// src/services/order.service.ts
import { prisma } from '@/lib/prisma';

export async function submitOrder(userId: string, input: SubmitOrderInput) {
  return prisma.$transaction(async (tx) => {
    // 1. Validate inventory
    const items = await tx.orderItem.findMany({
      where: { programId: input.programId },
      include: { variant: true },
    });
    for (const item of items) {
      if (item.variant.stock < item.quantity) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: `Insufficient stock for variant ${item.variant.id}`,
        });
      }
    }
    // 2. Decrement inventory
    for (const item of items) {
      await tx.productVariant.update({
        where: { id: item.variant.id },
        data: { stock: { decrement: item.quantity } },
      });
    }
    // 3. Create order
    const order = await tx.order.create({
      data: {
        programId: input.programId,
        userId,
        status: 'pending',
        totalAmount: input.totalAmount,
        shippingAddress: input.shippingAddress,
        billingAddress: input.billingAddress,
      },
    });
    // 4. Queue order confirmation email
    await tx.emailQueue.create({
      data: {
        type: 'order_confirmation',
        recipientId: userId,
        referenceId: order.id,
        referenceType: 'order',
        scheduledAt: new Date(),
      },
    });
    return order;
  });
}
```

---

## 5. Repository / Data Access Layer

### 5.1 Base Repository

```typescript
// src/repositories/base.repository.ts
import type { PrismaClient, Prisma } from '@prisma/client';

export abstract class BaseRepository<T, TCreate, TUpdate> {
  protected abstract model: Prisma.ModelName;

  constructor(protected prisma: PrismaClient) {}

  async findById(id: string): Promise<T | null> {
    return (this.prisma as any)[this.model].findUnique({
      where: { id },
      whereFilter: { deletedAt: null },
    }) as Promise<T | null>;
  }

  async findMany(params: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
    include?: any;
  }): Promise<T[]> {
    return (this.prisma as any)[this.model].findMany({
      skip: params.skip ?? 0,
      take: params.take ?? 50,
      where: { ...params.where, deletedAt: null },
      orderBy: params.orderBy ?? { createdAt: 'desc' },
      include: params.include,
    }) as Promise<T[]>;
  }

  async create(data: TCreate): Promise<T> {
    return (this.prisma as any)[this.model].create({ data }) as Promise<T>;
  }

  async update(id: string, data: TUpdate): Promise<T> {
    return (this.prisma as any)[this.model].update({
      where: { id },
      data,
    }) as Promise<T>;
  }

  async softDelete(id: string): Promise<void> {
    await (this.prisma as any)[this.model].update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async hardDelete(id: string): Promise<void> {
    await (this.prisma as any)[this.model].delete({ where: { id } });
  }

  async count(where?: any): Promise<number> {
    return (this.prisma as any)[this.model].count({
      where: { ...where, deletedAt: null },
    }) as Promise<number>;
  }
}
```

### 5.2 Domain Repository Example

```typescript
// src/repositories/program.repository.ts
import { prisma } from '@/lib/prisma';
import type { Prisma } from '@prisma/client';

const programInclude = {
  company: true,
  occasion: true,
  createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
  recipients: { include: { user: true } },
  order: true,
  _count: { select: { recipients: true } },
} satisfies Prisma.ProgramInclude;

export async function findAll(
  userId: string,
  filters: {
    status?: string;
    companyId?: string;
    search?: string;
    page?: number;
    limit?: number;
  }
) {
  const where: Prisma.ProgramWhereInput = {
    deletedAt: null,
    ...(filters.status && { status: filters.status }),
    ...(filters.companyId && { companyId: filters.companyId }),
    ...(filters.search && {
      OR: [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ],
    }),
  };
  const page = filters.page ?? 1;
  const limit = Math.min(filters.limit ?? 20, 100);
  const skip = (page - 1) * limit;
  const [programs, total] = await Promise.all([
    prisma.program.findMany({
      where,
      skip,
      take: limit,
      include: programInclude,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.program.count({ where }),
  ]);
  return { programs, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function findById(id: string) {
  return prisma.program.findUnique({
    where: { id },
    include: programInclude,
  });
}

export async function findByCompanyId(
  companyId: string,
  filters: { status?: string; page?: number; limit?: number }
) {
  return findAll(companyId, { ...filters, companyId });
}

export async function create(
  data: Prisma.ProgramCreateInput,
  tx?: Prisma.TransactionClient
) {
  const client = tx ?? prisma;
  return client.program.create({ data, include: programInclude });
}

export async function update(
  id: string,
  data: Prisma.ProgramUpdateInput,
  tx?: Prisma.TransactionClient
) {
  const client = tx ?? prisma;
  return client.program.update({ where: { id }, data, include: programInclude });
}

export async function softDelete(id: string, tx?: Prisma.TransactionClient) {
  const client = tx ?? prisma;
  return client.program.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
}

export async function findActiveProgramsByCompany(companyId: string) {
  return prisma.program.findMany({
    where: { companyId, status: { in: ['active', 'pending'] }, deletedAt: null },
    include: programInclude,
    orderBy: { createdAt: 'desc' },
  });
}
```

### 5.3 Soft Delete Middleware (Prisma)

```typescript
// src/lib/prisma.ts
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'warn', 'error'] : ['error'],
});

// Soft delete middleware — automatically excludes deleted records
prisma.$use(async (params, next) => {
  const softDeleteModels = [
    'User', 'Company', 'Program', 'Product', 'ProductVariant',
    'Order', 'Vendor', 'Recipient', 'Catalog', 'Integration',
  ];
  if (softDeleteModels.includes(params.model ?? '')) {
    if (params.action === 'findUnique' || params.action === 'findFirst') {
      params.args.where = { ...params.args.where, deletedAt: null };
    }
    if (params.action === 'findMany') {
      if (!params.args.where?.deletedAt) {
        params.args.where = { ...params.args.where, deletedAt: null };
      }
    }
  }
  return next(params);
});

// Middleware for automatic soft delete on delete actions
prisma.$use(async (params, next) => {
  const softDeleteModels = [
    'User', 'Company', 'Program', 'Product', 'ProductVariant',
    'Order', 'Vendor', 'Recipient', 'Catalog', 'Integration',
  ];
  if (softDeleteModels.includes(params.model ?? '') && params.action === 'delete') {
    params.action = 'update';
    params.args.data = { deletedAt: new Date() };
  }
  if (softDeleteModels.includes(params.model ?? '') && params.action === 'deleteMany') {
    params.action = 'updateMany';
    if (!params.args.data) params.args.data = {};
    params.args.data.deletedAt = new Date();
  }
  return next(params);
});

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
```

---

## 6. Action Pattern

Actions are **single-purpose, self-validating, event-emitting** units for complex write operations. Each action encapsulates: input validation → authorization check → business logic → database writes → event emission → logging.

```typescript
// src/actions/create-program.action.ts
import type { PrismaClient } from '@prisma/client';
import type { Redis } from 'ioredis';
import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import * as programRepo from '@/repositories/program.repository';
import * as companyRepo from '@/repositories/company.repository';
import { queueEmail } from '@/jobs/queue';

const createProgramSchema = z.object({
  companyId: z.string().uuid(),
  name: z.string().min(3).max(200),
  description: z.string().max(2000).optional(),
  occasion: z.enum(['diwali', 'holi', 'eid', 'christmas', 'new_year', 'birthday', 'anniversary', 'corporate_event', 'employee_appreciation', 'client_gratitude', 'custom']),
  budgetPerRecipient: z.number().positive().optional(),
  totalBudget: z.number().positive().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  maxRecipients: z.number().int().positive().optional(),
  giftChoice: z.enum(['suggested', 'curated', 'open']).default('suggested'),
  branding: z.object({
    theme: z.string().optional(),
    logoUrl: z.string().url().optional(),
    message: z.string().max(500).optional(),
  }).optional(),
});

type CreateProgramInput = z.infer<typeof createProgramSchema>;

interface ActionResult {
  success: boolean;
  program: any;
  events: string[];
}

export class CreateProgramAction {
  constructor(
    private prisma: PrismaClient,
    private redis: Redis
  ) {}

  async execute(userId: string, rawInput: unknown): Promise<ActionResult> {
    // 1. Validate
    const input = createProgramSchema.parse(rawInput);
    // 2. Authorize
    const membership = await companyRepo.findMembership(userId, input.companyId);
    if (!membership || !['super_admin', 'admin', 'company_admin'].includes(membership.role)) {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'Not authorized to create programs for this company',
      });
    }
    // 3. Business logic
    const programSlug = this.generateSlug(input.name);
    // 4. Execute (transactional)
    const program = await this.prisma.$transaction(async (tx) => {
      const created = await programRepo.create(tx, {
        ...input,
        slug: programSlug,
        createdBy: { connect: { id: userId } },
        status: 'draft',
      });
      await tx.auditLog.create({
        data: {
          entityType: 'program',
          entityId: created.id,
          action: 'created',
          performedById: userId,
          changes: { input },
        },
      });
      return created;
    });
    // 5. Emit events
    const events: string[] = [];
    await queueEmail('program_created', {
      userId,
      programId: program.id,
      companyId: input.companyId,
    });
    events.push('email:program_created');
    // 6. Invalidate cache
    await this.redis.delByPattern(`programs:list:${userId}:*`);
    return { success: true, program, events };
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 100)
      + '-' + Date.now().toString(36);
  }
}
```

### 6.2 Action Registration

Actions can also be registered as simple function exports for simpler operations:

```typescript
// src/actions/submit-order.action.ts
import { prisma } from '@/lib/prisma';
import { redis } from '@/lib/redis';
import { TRPCError } from '@trpc/server';
import { queueEmail } from '@/jobs/queue';

interface SubmitOrderInput {
  programId: string;
  shippingAddress: AddressInput;
  billingAddress: AddressInput;
  notes?: string;
}

export async function submitOrderAction(
  userId: string,
  input: SubmitOrderInput
) {
  // Authorization
  const program = await prisma.program.findUnique({
    where: { id: input.programId },
    include: { recipients: true, company: true },
  });
  if (!program) throw new TRPCError({ code: 'NOT_FOUND', message: 'Program not found' });
  if (program.status !== 'active') {
    throw new TRPCError({ code: 'PRECONDITION_FAILED', message: 'Program is not active' });
  }
  // Business validation
  if (program.recipients.length === 0) {
    throw new TRPCError({ code: 'BAD_REQUEST', message: 'Program has no recipients' });
  }
  // Transaction
  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        programId: input.programId,
        userId,
        status: 'pending_approval',
        shippingAddress: input.shippingAddress,
        billingAddress: input.billingAddress,
        notes: input.notes,
        totalAmount: program.budgetPerRecipient
          ? program.budgetPerRecipient * program.recipients.length
          : 0,
      },
    });
    await tx.program.update({
      where: { id: program.id },
      data: { status: 'order_placed' },
    });
    return created;
  });
  // Side effects
  await queueEmail('order_submitted', { orderId: order.id, userId });
  await redis.delByPattern(`programs:*:${input.programId}`);
  await redis.delByPattern(`orders:user:${userId}:*`);
  return order;
}
```

---

## 7. Caching Strategy

### 7.1 Redis Configuration

```typescript
// src/lib/redis.ts
import { Redis } from '@upstash/redis';

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_URL!,
  token: process.env.UPSTASH_REDIS_TOKEN!,
});

// Helper for cache-aside pattern
export async function cacheAside<T>(
  key: string,
  ttl: number,
  fetcher: () => Promise<T>
): Promise<T> {
  const cached = await redis.get<T>(key);
  if (cached !== null) return cached;
  const fresh = await fetcher();
  await redis.setex(key, ttl, JSON.stringify(fresh));
  return fresh;
}

// Helper for pattern-based cache deletion
export async function invalidateCacheByPattern(pattern: string): Promise<void> {
  const keys = await redis.keys(pattern);
  if (keys.length > 0) await redis.del(...keys);
}
```

### 7.2 Cache Strategy by Data Type

| Data Type | Pattern | TTL | Strategy | Invalidation Trigger |
|-----------|---------|-----|----------|---------------------|
| User profile | `user:{id}` | 600s | Cache-aside | Profile update, permission change |
| Product catalog | `catalog:{companyId}:{filters}` | 300s | Cache-aside | Product create/update/delete |
| Active programs | `programs:active:{companyId}` | 120s | Cache-aside | Program status change |
| Product variants | `variants:{productId}` | 600s | Cache-aside | Variant update, stock change |
| Order list | `orders:user:{userId}:{page}` | 60s | Cache-aside | New order, status change |
| Session data | `session:{token}` | 900s | Write-through | Login/logout |
| API rate limit | `ratelimit:{identifier}` | window | Write-through | Every request |
| Integration tokens | `integration:token:{provider}:{company}` | 3000s | Cache-aside | Token refresh |
| Analytics aggregates | `analytics:dashboard:{companyId}` | 600s | Cache-aside | Manual refresh, daily job |
| Configuration | `config:{key}` | 3600s | Cache-aside | Config update event |

### 7.3 Write-Through Cache Example

```typescript
// src/services/cache.service.ts
export async function setUserCache(userId: string, user: UserProfile): Promise<void> {
  await redis.setex(`user:${userId}`, 600, JSON.stringify(user));
}

export async function getUserCache(userId: string): Promise<UserProfile | null> {
  const cached = await redis.get<string>(`user:${userId}`);
  return cached ? JSON.parse(cached) : null;
}

export async function invalidateUserCache(userId: string): Promise<void> {
  await redis.del(`user:${userId}`);
  await invalidateCacheByPattern('catalog:*');
}
```

### 7.4 When to Skip Cache

- **Write operations**: Never serve stale data for mutations; invalidate aggressively
- **Real-time data**: Order tracking, delivery status (use direct DB reads or WebSocket)
- **Per-user computed data**: Dashboard metrics that change every request
- **Webhook payloads**: Process fresh every time
- **File metadata**: Use S3/Cloudinary as the source of truth

---

## 8. Background Jobs / Queues

### 8.1 BullMQ Queue Setup

```typescript
// src/jobs/queue.ts
import { Queue, Worker, QueueScheduler } from 'bullmq';
import IORedis from 'ioredis';

const connection = new IORedis(process.env.REDIS_URL!, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

export const emailQueue = new Queue('email', {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 2000 },
    removeOnComplete: { age: 3600 * 24 * 7 },
    removeOnFail: { age: 3600 * 24 * 30 },
  },
});

export const orderQueue = new Queue('order-processing', {
  connection,
  defaultJobOptions: {
    attempts: 5,
    backoff: { type: 'exponential', delay: 1000 },
    removeOnComplete: { age: 3600 * 24 * 7 },
  },
});

export const imageQueue = new Queue('image-optimization', { connection });

export const reportQueue = new Queue('report-generation', { connection });

export const exportQueue = new Queue('data-export', { connection });

export const reminderQueue = new Queue('reminders', {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'fixed', delay: 60000 },
  },
});

// Helper functions
export async function queueEmail(type: string, data: Record<string, unknown>) {
  return emailQueue.add(type, data, {
    jobId: `${type}:${Date.now()}:${Math.random().toString(36).slice(2)}`,
  });
}

export async function queueOrderProcessing(orderId: string) {
  return orderQueue.add('process-order', { orderId });
}

export async function queueImageOptimization(
  imageId: string,
  variants: string[]
) {
  return imageQueue.add('optimize', { imageId, variants });
}
```

### 8.2 Worker Implementation

```typescript
// src/jobs/workers/order-processor.worker.ts
import { Worker } from 'bullmq';
import { prisma } from '@/lib/prisma';
import { logger } from '@/config/logger';
import { queueEmail } from '@/jobs/queue';
import { razorpay } from '@/integrations/payment/razorpay.adapter';

const connection = new IORedis(process.env.REDIS_URL!, { maxRetriesPerRequest: null });

export const orderProcessorWorker = new Worker(
  'order-processing',
  async (job) => {
    const { orderId } = job.data;
    logger.info({ orderId }, 'Processing order');
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { program: { include: { company: true } }, items: true },
    });
    if (!order) throw new Error(`Order ${orderId} not found`);
    switch (order.status) {
      case 'pending_approval':
        // Auto-approve if within budget, otherwise flag for review
        if (order.totalAmount <= order.program.totalBudget) {
          await prisma.order.update({
            where: { id: orderId },
            data: { status: 'approved' },
          });
          await queueEmail('order_approved', { orderId, userId: order.userId });
        } else {
          await prisma.order.update({
            where: { id: orderId },
            data: { status: 'pending_review' },
          });
          await queueEmail('order_needs_review', { orderId });
        }
        break;
      case 'approved':
        // Process payment
        const payment = await razorpay.createOrder({
          amount: order.totalAmount,
          currency: 'INR',
          receipt: `order_${orderId}`,
        });
        await prisma.order.update({
          where: { id: orderId },
          data: {
            status: 'payment_pending',
            paymentGatewayRef: payment.id,
            gatewayResponse: payment,
          },
        });
        break;
      case 'payment_completed':
        // Notify logistics
        await prisma.order.update({
          where: { id: orderId },
          data: { status: 'processing' },
        });
        await queueEmail('order_processing', { orderId });
        break;
    }
  },
  { connection, concurrency: 5 }
);

orderProcessorWorker.on('completed', (job) => {
  logger.info({ jobId: job.id, orderId: job.data.orderId }, 'Order processed');
});

orderProcessorWorker.on('failed', (job, err) => {
  logger.error(
    { jobId: job?.id, orderId: job?.data?.orderId, error: err.message, attempts: job?.attemptsMade },
    'Order processing failed'
  );
});
```

### 8.3 Dead Letter Queue

```typescript
// src/jobs/queue.ts (continued)
export const deadLetterQueue = new Queue('dead-letter', {
  connection,
  defaultJobOptions: {
    attempts: 1,
    removeOnComplete: false,
    removeOnFail: false,
  },
});

// Move failed jobs to DLQ after exhausting retries
orderQueue.on('failed', async (job, err) => {
  if (job.attemptsMade >= (job.opts.attempts ?? 3)) {
    await deadLetterQueue.add(
      `dlq:order-processing:${job.id}`,
      {
        originalJobId: job.id,
        originalQueue: 'order-processing',
        data: job.data,
        error: err.message,
        stack: err.stack,
        failedAt: new Date().toISOString(),
      },
      { jobId: `dlq:${job.id}` }
    );
    logger.error(
      { jobId: job.id, error: err.message },
      'Job moved to dead letter queue'
    );
  }
});
```

### 8.4 Repeating Jobs / Schedulers

```typescript
// src/jobs/schedulers/program-reminder.scheduler.ts
import { QueueScheduler } from 'bullmq';
import { emailQueue } from '@/jobs/queue';
import { prisma } from '@/lib/prisma';

// Called by a cron trigger (e.g., every hour via Vercel Cron)
export async function scheduleProgramReminders() {
  const now = new Date();
  const upcoming = await prisma.program.findMany({
    where: {
      status: 'active',
      endDate: {
        gte: now,
        lte: new Date(now.getTime() + 24 * 60 * 60 * 1000), // next 24 hours
      },
      deletedAt: null,
    },
    include: {
      company: true,
      recipients: { include: { user: true } },
    },
  });
  for (const program of upcoming) {
    await emailQueue.add('program_ending_soon', {
      programId: program.id,
      companyId: program.companyId,
      daysRemaining: Math.ceil(
        (program.endDate!.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      ),
    });
  }
}
```

---

## 9. Email System

### 9.1 Resend Configuration

```typescript
// src/lib/resend.ts
import { Resend } from 'resend';

export const resend = new Resend(process.env.RESEND_API_KEY!);

export const FROM_ADDRESS = 'UVACAS Gifting <gifting@uvacas.com>';
export const REPLY_TO_ADDRESS = 'support@uvacas.com';
```

### 9.2 Email Templates (React Email)

```typescript
// src/emails/OrderConfirmationEmail.tsx
import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Preview,
  Section,
  Text,
  Button,
  Row,
  Column,
} from '@react-email/components';

interface OrderConfirmationEmailProps {
  orderId: string;
  companyName: string;
  recipientName: string;
  programName: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  totalAmount: number;
  estimatedDelivery: string;
  trackingUrl?: string;
}

export const OrderConfirmationEmail = ({
  orderId,
  companyName,
  recipientName,
  programName,
  items,
  totalAmount,
  estimatedDelivery,
  trackingUrl,
}: OrderConfirmationEmailProps) => {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return (
    <Html>
      <Head />
      <Preview>Your gift from {companyName} is on its way!</Preview>
      <Body style={{ fontFamily: 'Arial, sans-serif', backgroundColor: '#f9fafb', padding: '40px 20px' }}>
        <Container style={{ maxWidth: 600, margin: '0 auto', backgroundColor: '#ffffff', borderRadius: 12, overflow: 'hidden' }}>
          <Section style={{ padding: 32, textAlign: 'center', backgroundColor: '#7c3aed' }}>
            <Img
              src="https://uvacas.com/logo-white.png"
              alt="UVACAS"
              width={120}
              style={{ margin: '0 auto' }}
            />
          </Section>
          <Section style={{ padding: 32 }}>
            <Heading style={{ fontSize: 24, color: '#1f2937', margin: '0 0 8px' }}>
              Gift Order Confirmed
            </Heading>
            <Text style={{ color: '#6b7280', margin: '0 0 24px' }}>
              Order #{orderId.slice(0, 8).toUpperCase()}
            </Text>
            <Text>Hi {recipientName},</Text>
            <Text>
              You've received a gift from <strong>{companyName}</strong> as part of their{' '}
              <strong>{programName}</strong> program. Here's what's coming:
            </Text>
            {items.map((item, i) => (
              <Row key={i} style={{ borderBottom: '1px solid #e5e7eb', padding: '12px 0' }}>
                <Column><Text>{item.name} × {item.quantity}</Text></Column>
                <Column align="right"><Text>₹{(item.price * item.quantity).toLocaleString('en-IN')}</Text></Column>
              </Row>
            ))}
            <Row style={{ padding: '12px 0' }}>
              <Column><Text><strong>Total</strong></Text></Column>
              <Column align="right"><Text><strong>₹{total.toLocaleString('en-IN')}</strong></Text></Column>
            </Row>
            <Text style={{ marginTop: 24 }}>Estimated delivery: <strong>{estimatedDelivery}</strong></Text>
            {trackingUrl && (
              <Button
                href={trackingUrl}
                style={{
                  backgroundColor: '#7c3aed',
                  color: '#ffffff',
                  padding: '12px 24px',
                  borderRadius: 8,
                  textDecoration: 'none',
                  display: 'inline-block',
                  marginTop: 16,
                }}
              >
                Track Your Gift
              </Button>
            )}
          </Section>
          <Section style={{ padding: 24, textAlign: 'center', backgroundColor: '#f3f4f6', color: '#9ca3af', fontSize: 12 }}>
            <Text>UVACAS Gifting Solution — Delivering Smiles. Creating Connections.</Text>
            <Text>Need help? Reply to this email or contact support@uvacas.com</Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};
```

### 9.3 Email Sending Service

```typescript
// src/services/email.service.ts
import { resend, FROM_ADDRESS, REPLY_TO_ADDRESS } from '@/lib/resend';
import { prisma } from '@/lib/prisma';
import { render } from '@react-email/render';
import { OrderConfirmationEmail } from '@/emails/OrderConfirmationEmail';
import { WelcomeEmail } from '@/emails/WelcomeEmail';
import { DeliveryUpdateEmail } from '@/emails/DeliveryUpdateEmail';
import { ProgramCompleteEmail } from '@/emails/ProgramCompleteEmail';
import { FeedbackRequestEmail } from '@/emails/FeedbackRequestEmail';
import { InvoiceEmail } from '@/emails/InvoiceEmail';
import { logger } from '@/config/logger';

const templates = {
  welcome: WelcomeEmail,
  order_confirmation: OrderConfirmationEmail,
  delivery_update: DeliveryUpdateEmail,
  program_complete: ProgramCompleteEmail,
  feedback_request: FeedbackRequestEmail,
  invoice: InvoiceEmail,
} as const;

type EmailType = keyof typeof templates;

export async function sendEmail(
  type: EmailType,
  to: string,
  props: Record<string, unknown>,
  options?: { attachments?: Array<{ filename: string; content: string }> }
) {
  const TemplateComponent = templates[type];
  if (!TemplateComponent) throw new Error(`Unknown email template: ${type}`);
  const html = render(TemplateComponent(props));
  const result = await resend.emails.send({
    from: FROM_ADDRESS,
    replyTo: REPLY_TO_ADDRESS,
    to,
    subject: getSubjectForType(type, props),
    html,
    attachments: options?.attachments,
  });

  await prisma.emailLog.create({
    data: {
      type,
      recipient: to,
      subject: getSubjectForType(type, props),
      messageId: result.id,
      sentAt: new Date(),
      metadata: { props },
    },
  });

  logger.info({ type, to, messageId: result.id }, 'Email sent');
  return result;
}

function getSubjectForType(type: EmailType, props: Record<string, unknown>): string {
  const subjects: Record<EmailType, string> = {
    welcome: 'Welcome to UVACAS Gifting!',
    order_confirmation: `Your gift from ${props.companyName ?? 'UVACAS'} is confirmed!`,
    delivery_update: 'Your gift delivery status has been updated',
    program_complete: 'Your gifting program has been completed',
    feedback_request: 'How was your gifting experience? Share your feedback',
    invoice: `Invoice for ${props.companyName ?? 'your order'}`,
  };
  return subjects[type] ?? 'Message from UVACAS Gifting';
}
```

### 9.4 Back-up / Marketing via SendGrid

```typescript
// src/lib/sendgrid.ts
import sgMail from '@sendgrid/mail';

sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

export async function sendMarketingEmail(params: {
  to: string;
  templateId: string;
  dynamicTemplateData: Record<string, unknown>;
}) {
  if (process.env.SENDGRID_API_KEY) {
    await sgMail.send({
      to: params.to,
      from: 'marketing@uvacas.com',
      templateId: params.templateId,
      dynamicTemplateData: params.dynamicTemplateData,
    });
  }
}
```

### 9.5 Email Types Matrix

| Type | Trigger | Template | Priority | Channel |
|------|---------|----------|----------|---------|
| Welcome | User registration | WelcomeEmail | High | Resend |
| Order confirmation | Order submitted | OrderConfirmationEmail | High | Resend |
| Delivery update | Status change in logistics | DeliveryUpdateEmail | High | Resend |
| Program complete | Program end date reached | ProgramCompleteEmail | Medium | Resend |
| Feedback request | 48 hrs after delivery | FeedbackRequestEmail | Low | Resend |
| Invoice | Payment completed | InvoiceEmail | High | Resend |
| Marketing campaign | Scheduled | SendGrid template | Low | SendGrid |
| Abandoned cart | 24 hrs inactivity | SendGrid template | Medium | SendGrid |

---

## 10. File Upload & Image Processing

### 10.1 Upload Flow

```
Client → Request presigned URL → Backend generates presigned S3 URL → 
Client uploads directly to S3 → S3 triggers webhook to backend → 
Backend queues image optimization → Cloudinary processes variants →
Backend stores media record → Response includes URLs
```

### 10.2 Presigned URL Generation

```typescript
// src/lib/s3.ts
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { createId } from '@paralleldrive/cuid2';

export const s3 = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

const BUCKET = process.env.AWS_S3_BUCKET!;

const ALLOWED_MIME_TYPES = [
  'image/jpeg', 'image/png', 'image/webp', 'image/avif',
  'application/pdf',
  'text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
];

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export async function generatePresignedUploadUrl(params: {
  mimeType: string;
  fileSize: number;
  folder: string;
}): Promise<{ uploadUrl: string; fileKey: string; publicUrl: string }> {
  if (!ALLOWED_MIME_TYPES.includes(params.mimeType)) {
    throw new Error(`File type ${params.mimeType} not allowed`);
  }
  if (params.fileSize > MAX_FILE_SIZE) {
    throw new Error(`File size exceeds ${MAX_FILE_SIZE / 1024 / 1024}MB limit`);
  }
  const fileKey = `${params.folder}/${createId()}-${Date.now()}`;
  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: fileKey,
    ContentType: params.mimeType,
    ContentLength: params.fileSize,
  });
  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });
  const publicUrl = `https://${BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileKey}`;
  return { uploadUrl, fileKey, publicUrl };
}

export async function generatePresignedDownloadUrl(fileKey: string, expiresIn = 3600) {
  const command = new GetObjectCommand({ Bucket: BUCKET, Key: fileKey });
  return getSignedUrl(s3, command, { expiresIn });
}
```

### 10.3 Cloudinary Processing

```typescript
// src/lib/cloudinary.ts
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
  secure: true,
});

export const IMAGE_VARIANTS = {
  thumbnail: { width: 150, height: 150, crop: 'fill', quality: 'auto' },
  small: { width: 400, height: 400, crop: 'fit', quality: 'auto' },
  medium: { width: 800, height: 800, crop: 'fit', quality: 'auto' },
  large: { width: 1600, height: 1600, crop: 'fit', quality: 'auto' },
  original: { quality: 'auto' },
} as const;

export type ImageVariant = keyof typeof IMAGE_VARIANTS;

export async function uploadToCloudinary(fileUrl: string, folder: string, publicId?: string) {
  return cloudinary.uploader.upload(fileUrl, {
    folder: `uvacas/${folder}`,
    public_id: publicId,
    resource_type: 'auto',
  });
}

export function getCloudinaryUrl(publicId: string, variant: ImageVariant): string {
  const config = IMAGE_VARIANTS[variant];
  const transformations = Object.entries(config)
    .map(([key, val]) => `${key}_${val}`)
    .join(',');
  return cloudinary.url(publicId, {
    transformation: transformations ? [{ ...config }] : undefined,
    secure: true,
  });
}
```

### 10.4 Webhook Handler for S3 → Cloudinary

```typescript
// src/api/routers/webhook.router.ts (partial)
export const webhookRouter = router({
  s3UploadComplete: publicProcedure
    .input(z.object({
      fileKey: z.string(),
      mimeType: z.string(),
      fileSize: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      const s3Url = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${input.fileKey}`;
      const result = await uploadToCloudinary(s3Url, 'uploads');
      const mediaRecord = await ctx.db.media.create({
        data: {
          s3Key: input.fileKey,
          cloudinaryPublicId: result.public_id,
          cloudinaryUrl: result.secure_url,
          mimeType: input.mimeType,
          fileSize: input.fileSize,
          variants: Object.keys(IMAGE_VARIANTS).reduce((acc, variant) => ({
            ...acc,
            [variant]: getCloudinaryUrl(result.public_id, variant as ImageVariant),
          }), {}),
        },
      });
      await queueImageOptimization(mediaRecord.id, Object.keys(IMAGE_VARIANTS));
      return mediaRecord;
    }),
});
```

---

## 11. Logging

### 11.1 Logger Configuration (Pino)

```typescript
// src/config/logger.ts
import pino from 'pino';
import { nanoid } from 'nanoid';

export const logger = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  transport: process.env.NODE_ENV === 'development'
    ? { target: 'pino-pretty', options: { colorize: true, translateTime: 'SYS:standard' } }
    : undefined,
  serializers: {
    req: (req) => ({
      method: req.method,
      url: req.url,
      requestId: req.requestId,
      ip: req.ip,
      userId: req.userId,
    }),
    res: (res) => ({
      statusCode: res.statusCode,
      responseTime: res.responseTime,
    }),
    err: pino.stdSerializers.err,
  },
  redact: {
    paths: [
      'password', 'passwordHash', 'token', 'accessToken', 'refreshToken',
      'secret', 'apiKey', 'authorization', 'cookie', 'set-cookie',
      'creditCard', 'cvv', 'cardNumber', 'pan', 'aadhar', 'gstin',
      'gatewayResponse.card', 'gatewayResponse.payment_method',
    ],
    censor: '[REDACTED]',
  },
});

// Request ID middleware — attach to every request
export function requestIdMiddleware(req: any, res: any, next: any) {
  req.requestId = nanoid(12);
  res.setHeader('X-Request-ID', req.requestId);
  next();
}
```

### 11.2 Logging Middleware

```typescript
// src/api/middleware/audit-log.middleware.ts
import { middleware } from '@/api/trpc';
import { logger } from '@/config/logger';

export const auditLogger = middleware(async ({ ctx, next, path, type, rawInput }) => {
  const start = Date.now();
  try {
    const result = await next();
    const duration = Date.now() - start;
    logger.info({
      requestId: ctx.req.requestId,
      userId: ctx.session?.userId,
      path,
      type,
      duration,
      input: sanitizeForLogging(rawInput),
    }, 'API request completed');
    return result;
  } catch (error) {
    const duration = Date.now() - start;
    logger.error({
      requestId: ctx.req.requestId,
      userId: ctx.session?.userId,
      path,
      type,
      duration,
      error: error instanceof Error ? error.message : 'Unknown error',
    }, 'API request failed');
    throw error;
  }
});

function sanitizeForLogging(input: unknown): unknown {
  if (typeof input !== 'object' || input === null) return input;
  const sanitized = { ...input as Record<string, unknown> };
  const sensitiveFields = ['password', 'token', 'secret', 'apiKey', 'creditCard'];
  for (const field of sensitiveFields) {
    if (field in sanitized) sanitized[field] = '[REDACTED]';
  }
  return sanitized;
}
```

### 11.3 What to Log vs. Not Log

| Log | Do NOT Log |
|-----|-----------|
| Request path, method, duration | Passwords, password hashes |
| User ID, company ID | JWT tokens, refresh tokens |
| Error messages and stack traces (Sentry) | Full API keys |
| Auth events (login, logout, failed login) | Credit card numbers |
| Data mutations (create, update, delete) | Aadhar/PAN numbers |
| External API call durations | OTPs and 2FA codes |
| Cache hit/miss ratio | Session tokens in plain text |
| Queue job lifecycle | Encryption keys |
| Rate limit exceed events | Database connection strings |

---

## 12. Monitoring & Observability

### 12.1 Sentry Configuration

```typescript
// src/lib/sentry.ts
import * as Sentry from '@sentry/node';
import { nodeProfilingIntegration } from '@sentry/profiling-node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
  profilesSampleRate: 0.2,
  integrations: [
    nodeProfilingIntegration(),
    Sentry.httpIntegration(),
    Sentry.prismaIntegration(),
  ],
  beforeSend(event) {
    // Remove PII before sending
    if (event.request?.headers) {
      delete event.request.headers['authorization'];
      delete event.request.headers['cookie'];
    }
    if (event.user) {
      delete event.user.ip_address;
    }
    return event;
  },
});
```

### 12.2 Health Check Endpoints

```typescript
// src/api/routers/health.router.ts
import { router, publicProcedure } from '@/api/trpc';
import { prisma } from '@/lib/prisma';
import { redis } from '@/lib/redis';

export const healthRouter = router({
  // Basic liveness — is the server running?
  health: publicProcedure.query(() => ({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  })),

  // Readiness — are dependencies available?
  ready: publicProcedure.query(async () => {
    const checks = {
      database: false,
      redis: false,
      cloudinary: false,
    };
    try {
      await prisma.$queryRaw`SELECT 1`;
      checks.database = true;
    } catch {}
    try {
      await redis.ping();
      checks.redis = true;
    } catch {}
    try {
      const { v2: cloudinary } = await import('cloudinary');
      await cloudinary.api.ping();
      checks.cloudinary = true;
    } catch {}
    const allHealthy = Object.values(checks).every(Boolean);
    return {
      status: allHealthy ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      checks,
      version: process.env.APP_VERSION ?? '0.0.0',
    };
  }),

  // Deep health — full system check
  deep: publicProcedure.query(async () => {
    const dbStart = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    const dbLatency = Date.now() - dbStart;
    const redisStart = Date.now();
    await redis.ping();
    const redisLatency = Date.now() - redisStart;
    return {
      status: 'ok',
      database: { status: 'connected', latency: dbLatency },
      redis: { status: 'connected', latency: redisLatency },
      memory: process.memoryUsage(),
      cpu: process.cpuUsage(),
      activeHandles: process._getActiveHandles?.()?.length ?? 0,
    };
  }),
});
```

### 12.3 Prometheus Metrics

```typescript
// src/lib/metrics.ts
import prometheus from 'prom-client';

export const metricsRegistry = new prometheus.Registry();
prometheus.collectDefaultMetrics({ register: metricsRegistry });

export const httpRequestDuration = new prometheus.Histogram({
  name: 'http_request_duration_ms',
  help: 'Duration of HTTP requests in ms',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000],
  registers: [metricsRegistry],
});

export const httpRequestTotal = new prometheus.Counter({
  name: 'http_request_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
  registers: [metricsRegistry],
});

export const dbQueryDuration = new prometheus.Histogram({
  name: 'db_query_duration_ms',
  help: 'Duration of database queries in ms',
  labelNames: ['model', 'action'],
  buckets: [1, 5, 10, 25, 50, 100, 250, 500],
  registers: [metricsRegistry],
});

export const queueJobDuration = new prometheus.Histogram({
  name: 'queue_job_duration_ms',
  help: 'Duration of queue job processing in ms',
  labelNames: ['queue', 'job_type', 'status'],
  buckets: [10, 50, 100, 500, 1000, 5000, 10000],
  registers: [metricsRegistry],
});

export const cacheHitRatio = new prometheus.Gauge({
  name: 'cache_hit_ratio',
  help: 'Cache hit ratio',
  labelNames: ['cache_key_pattern'],
  registers: [metricsRegistry],
});
```

### 12.4 PostHog Analytics

```typescript
// src/lib/posthog.ts
import { PostHog } from 'posthog-node';

export const posthog = new PostHog(process.env.POSTHOG_API_KEY!, {
  host: process.env.POSTHOG_HOST ?? 'https://app.posthog.com',
});

// Track business events
export function trackBusinessEvent(
  userId: string,
  event: string,
  properties?: Record<string, unknown>
) {
  posthog.capture({
    distinctId: userId,
    event,
    properties: {
      ...properties,
      environment: process.env.NODE_ENV,
    },
  });
}

// Example usage in services:
// trackBusinessEvent(userId, 'program_created', { programId, companyId, budget: input.totalBudget });
// trackBusinessEvent(userId, 'order_completed', { orderId, amount: order.totalAmount });
```

---

## 13. Security

### 13.1 Helmet.js Configuration

```typescript
// src/app.ts
import helmet from 'helmet';
import express from 'express';
import cors from 'cors';
import { requestIdMiddleware } from '@/config/logger';

const app = express();

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", 'https://uvacas.com'],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      imgSrc: ["'self'", 'data:', 'https://res.cloudinary.com', 'https://*.s3.amazonaws.com'],
      connectSrc: ["'self'", 'https://api.uvacas.com', 'https://sentry.io'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      frameSrc: ["'none'"],
    },
  },
  hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  hidePoweredBy: true,
  noSniff: true,
  ieNoOpen: true,
  frameguard: { action: 'deny' },
}));

app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',').map(s => s.trim()) ?? ['http://localhost:3000'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key', 'X-Request-ID', 'X-CSRF-Token'],
  credentials: true,
  maxAge: 600,
}));

app.use(requestIdMiddleware);
app.use(express.json({ limit: '10mb' }));
```

### 13.2 Rate Limiting

```typescript
// src/api/middleware/rate-limit.middleware.ts
import { redis } from '@/lib/redis';
import { TRPCError } from '@trpc/server';

interface RateLimitConfig {
  windowMs: number;
  max: number;
  keyGenerator: (ctx: any) => string;
}

const rateLimiters: Record<string, RateLimitConfig> = {
  global: { windowMs: 60000, max: 1000, keyGenerator: (ctx) => ctx.req.ip },
  auth: { windowMs: 900000, max: 10, keyGenerator: (ctx) => `auth:${ctx.req.ip}` },
  api: { windowMs: 60000, max: 100, keyGenerator: (ctx) => `api:${ctx.session?.userId ?? ctx.req.ip}` },
  export: { windowMs: 3600000, max: 5, keyGenerator: (ctx) => `export:${ctx.session?.userId}` },
  webhook: { windowMs: 60000, max: 200, keyGenerator: (ctx) => `webhook:${ctx.req.ip}` },
};

export async function checkRateLimit(
  limiterKey: keyof typeof rateLimiters,
  ctx: any
): Promise<void> {
  const config = rateLimiters[limiterKey];
  const key = `ratelimit:${limiterKey}:${config.keyGenerator(ctx)}`;
  const current = await redis.incr(key);
  if (current === 1) await redis.pexpire(key, config.windowMs);
  if (current > config.max) {
    const ttl = await redis.pttl(key);
    ctx.res.setHeader('Retry-After', Math.ceil(ttl / 1000));
    ctx.res.setHeader('X-RateLimit-Limit', config.max);
    ctx.res.setHeader('X-RateLimit-Remaining', 0);
    throw new TRPCError({
      code: 'TOO_MANY_REQUESTS',
      message: `Rate limit exceeded. Try again in ${Math.ceil(ttl / 1000)} seconds.`,
    });
  }
  ctx.res.setHeader('X-RateLimit-Limit', config.max);
  ctx.res.setHeader('X-RateLimit-Remaining', Math.max(0, config.max - current));
}
```

### 13.3 Input Sanitization

```typescript
// src/utils/sanitize.ts
import createDOMPurify from 'dompurify';
import { JSDOM } from 'jsdom';

const window = new JSDOM('').window;
const DOMPurify = createDOMPurify(window as any);

export function sanitizeHtml(input: string): string {
  return DOMPurify.sanitize(input, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li'],
    ALLOWED_ATTR: ['href', 'target', 'rel'],
    ALLOW_DATA_ATTR: false,
  });
}

export function sanitizeFilename(filename: string): string {
  return filename.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 255);
}

export function stripXSS(input: string): string {
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}
```

### 13.4 CSRF Protection

```typescript
// src/lib/csrf.ts
import { randomBytes } from 'crypto';
import { redis } from '@/lib/redis';

export function generateCsrfToken(userId: string): string {
  const token = randomBytes(32).toString('hex');
  redis.setex(`csrf:${userId}:${token}`, 3600, 'valid');
  return token;
}

export async function validateCsrfToken(userId: string, token: string): Promise<boolean> {
  const key = `csrf:${userId}:${token}`;
  const exists = await redis.get(key);
  if (exists) {
    await redis.del(key); // Single-use token
    return true;
  }
  return false;
}
```

### 13.5 Data Encryption

```typescript
// src/lib/crypto.ts
import { createCipheriv, createDecipheriv, randomBytes, createHash } from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const KEY = createHash('sha256').update(process.env.ENCRYPTION_KEY!).digest();

export function encrypt(text: string): string {
  const iv = randomBytes(16);
  const cipher = createCipheriv(ALGORITHM, KEY, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');
  return `${iv.toString('hex')}:${authTag}:${encrypted}`;
}

export function decrypt(encryptedText: string): string {
  const [ivHex, authTagHex, encrypted] = encryptedText.split(':');
  const iv = Buffer.from(ivHex, 'hex');
  const authTag = Buffer.from(authTagHex, 'hex');
  const decipher = createDecipheriv(ALGORITHM, KEY, iv);
  decipher.setAuthTag(authTag);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}
```

### 13.6 Security Checklist

| Area | Implementation |
|------|---------------|
| HTTPS | Enforced at load balancer level; HSTS header set to 1 year |
| SQL injection | Prevented by Prisma parameterized queries |
| XSS | Helmet CSP headers + DOMPurify on user input + React's built-in escaping |
| CSRF | Token-based CSRF protection for state-changing requests |
| Rate limiting | Tiered: global (1000/min), auth (10/15min), API (100/min), export (5/hr) |
| API keys | SHA-256 hashed in DB; prefix-based identification; rotation every 90 days |
| Encryption at rest | AES-256-GCM for sensitive fields (integration credentials, GST details) |
| Encryption in transit | TLS 1.3 minimum; HSTS preload |
| Secrets management | All secrets via environment variables; no committed secrets; Vault for production |
| Audit logging | All data mutations logged in `audit_logs` table with before/after diff |
| Session management | JWT with 15min expiry + refresh token rotation + device fingerprint |
| Input validation | Zod schemas on every public endpoint; type-safe boundary |
| Dependency scanning | `npm audit` in CI; Snyk/Dependabot for vulnerability alerts |
| DDoS protection | Cloudflare WAF + rate limiting at edge |

---

## 14. Error Handling

### 14.1 Custom Error Classes

```typescript
// src/lib/errors.ts
import { TRPCError } from '@trpc/server';

export class AppError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly details?: Record<string, unknown>;

  constructor(message: string, code: string, statusCode: number, details?: Record<string, unknown>) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, id?: string) {
    super(
      id ? `${resource} with id '${id}' not found` : `${resource} not found`,
      'NOT_FOUND',
      404
    );
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, 'VALIDATION_ERROR', 400, details);
  }
}

export class AuthorizationError extends AppError {
  constructor(message = 'Insufficient permissions') {
    super(message, 'FORBIDDEN', 403);
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 'CONFLICT', 409);
  }
}

export class RateLimitError extends AppError {
  constructor(retryAfter: number) {
    super(
      `Rate limit exceeded. Try again in ${retryAfter} seconds.`,
      'RATE_LIMITED',
      429,
      { retryAfter }
    );
  }
}

// Map AppError to tRPC error
export function toTRPCError(error: AppError): TRPCError {
  const codeMap: Record<number, TRPCError['code']> = {
    400: 'BAD_REQUEST',
    401: 'UNAUTHORIZED',
    403: 'FORBIDDEN',
    404: 'NOT_FOUND',
    409: 'CONFLICT',
    422: 'UNPROCESSABLE_CONTENT',
    429: 'TOO_MANY_REQUESTS',
    500: 'INTERNAL_SERVER_ERROR',
  };
  return new TRPCError({
    code: codeMap[error.statusCode] ?? 'INTERNAL_SERVER_ERROR',
    message: error.message,
    cause: error.details ? error : undefined,
  });
}
```

### 14.2 Global Error Handler

```typescript
// src/lib/errors.ts (continued)
import { TRPCError } from '@trpc/server';
import { ZodError } from 'zod';
import * as Sentry from '@sentry/node';
import { logger } from '@/config/logger';

export function globalErrorHandler(error: unknown, path?: string) {
  if (error instanceof AppError) {
    logger.warn({ code: error.code, path, message: error.message, details: error.details }, 'Application error');
    throw toTRPCError(error);
  }
  if (error instanceof ZodError) {
    logger.warn({ path, issues: error.issues }, 'Validation error');
    throw new TRPCError({
      code: 'BAD_REQUEST',
      message: 'Validation failed',
      cause: error,
    });
  }
  if (error instanceof TRPCError) {
    // Already a tRPC error — pass through
    throw error;
  }
  // Unexpected error
  logger.error({ error, path }, 'Unexpected error');
  Sentry.captureException(error, { tags: { path } });
  throw new TRPCError({
    code: 'INTERNAL_SERVER_ERROR',
    message: 'An unexpected error occurred',
  });
}
```

### 14.3 Consistent Error Response Shape

All errors (both tRPC and REST) follow a consistent shape:

```typescript
interface ErrorResponse {
  success: false;
  error: {
    code: string;        // Machine-readable: NOT_FOUND, VALIDATION_ERROR, etc.
    message: string;     // Human-readable description
    details?: {
      field?: string;    // For validation errors, the field that failed
      issues?: Array<{
        path: string;
        message: string;
        code: string;
      }>;
      retryAfter?: number;
    };
    requestId: string;   // Correlation ID for debugging
  };
}
```

### 14.4 Error Codes Reference

| Code | HTTP Status | Meaning | Example |
|------|-------------|---------|---------|
| `NOT_FOUND` | 404 | Resource does not exist | Program ID not in database |
| `VALIDATION_ERROR` | 400 | Input validation failed | Invalid email format |
| `FORBIDDEN` | 403 | Authenticated but no permission | Company member trying to delete program |
| `UNAUTHORIZED` | 401 | Not authenticated | Missing or expired JWT |
| `CONFLICT` | 409 | Resource state conflict | Duplicate email, already existing slug |
| `RATE_LIMITED` | 429 | Too many requests | Exceeded 10 login attempts in 15 min |
| `PRECONDITION_FAILED` | 412 | Business rule violation | Trying to edit a non-draft program |
| `PAYMENT_REQUIRED` | 402 | Subscription expired | Trial ended, payment required |
| `DEPENDENCY_FAILURE` | 502 | External service failed | Razorpay API timeout |
| `INTERNAL_ERROR` | 500 | Unexpected server error | Unhandled exception, DB connection lost |

---

## 15. API Versioning Strategy

### 15.1 tRPC Versioning

tRPC handles versioning through router composition. Breaking changes introduce a new router version while maintaining backward compatibility:

```typescript
// src/api/routers/index.ts (with versioning)
import { router } from '@/api/trpc';
import { productRouter as productRouterV1 } from './v1/product.router';
import { productRouter as productRouterV2 } from './v2/product.router';
import { authRouter } from './auth.router'; // stable across versions

export const appRouter = router({
  auth: authRouter,
  v1: router({
    product: productRouterV1,
    program: programRouterV1,
    order: orderRouterV1,
  }),
  v2: router({
    product: productRouterV2,
  }),
});

// Frontend imports the version it needs:
// import type { AppRouter } from '@/backend/api/routers';
// const client = createTRPCClient<AppRouter['v2']>({ ... });
```

### 15.2 REST Versioning (For Webhooks / Integrations)

For REST endpoints (webhooks, health checks, public API), versioning is URL-based:

```
https://api.uvacas.com/v1/webhooks/razorpay
https://api.uvacas.com/v2/webhooks/razorpay
https://api.uvacas.com/v1/health
https://api.uvacas.com/v2/export/csv
```

### 15.3 Breaking Change Policy

1. **Minor changes** (adding optional fields, new endpoints) — no version bump needed
2. **Major changes** (removing fields, changing required fields, renaming procedures) — new version
3. **Deprecation window**: Old version maintained for 90 days after new version release
4. **Deprecated headers**: `Sunset` and `Deprecation` HTTP headers on deprecated endpoints
5. **Migration guide**: Published in API changelog for every breaking change

---

## 16. Webhook System

### 16.1 Incoming Webhooks (Payment Gateways, Logistics)

```typescript
// src/api/routers/webhook.router.ts
import { z } from 'zod';
import { router, publicProcedure } from '@/api/trpc';
import { verifyWebhookSignature } from '@/lib/webhook';
import * as orderService from '@/services/order.service';
import { logger } from '@/config/logger';

export const webhookRouter = router({
  // Razorpay payment webhook
  razorpay: publicProcedure
    .use(async ({ ctx, next }) => {
      const signature = ctx.req.headers['x-razorpay-signature'] as string;
      const body = JSON.stringify(ctx.req.body);
      const isValid = verifyWebhookSignature(
        body,
        signature,
        process.env.RAZORPAY_WEBHOOK_SECRET!
      );
      if (!isValid) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid webhook signature' });
      }
      return next();
    })
    .input(z.object({
      event: z.string(),
      payload: z.object({
        payment: z.object({
          entity: z.object({
            id: z.string(),
            order_id: z.string(),
            status: z.string(),
            amount: z.number(),
          }),
        }),
      }),
    }))
    .mutation(async ({ ctx, input }) => {
      logger.info({ event: input.event, paymentId: input.payload.payment.entity.id }, 'Razorpay webhook received');
      switch (input.event) {
        case 'payment.captured':
          await orderService.handlePaymentSuccess(
            input.payload.payment.entity.order_id,
            input.payload.payment.entity.id
          );
          break;
        case 'payment.failed':
          await orderService.handlePaymentFailure(
            input.payload.payment.entity.order_id,
            input.payload.payment.entity.id
          );
          break;
      }
      return { received: true };
    }),

  // Shiprocket logistics webhook
  shiprocket: publicProcedure
    .use(async ({ ctx, next }) => {
      const signature = ctx.req.headers['x-shiprocket-signature'] as string;
      const body = JSON.stringify(ctx.req.body);
      const isValid = verifyWebhookSignature(
        body,
        signature,
        process.env.SHIPROCKET_WEBHOOK_SECRET!
      );
      if (!isValid) throw new TRPCError({ code: 'UNAUTHORIZED' });
      return next();
    })
    .input(z.object({
      order_id: z.string(),
      status: z.string(),
      tracking_url: z.string().optional(),
      estimated_delivery: z.string().optional(),
      awb_code: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      await orderService.updateShipmentStatus(input.order_id, input.status, {
        trackingUrl: input.tracking_url,
        estimatedDelivery: input.estimated_delivery,
        awbCode: input.awb_code,
      });
      return { received: true };
    }),
});
```

### 16.2 Outgoing Webhooks

```typescript
// src/services/webhook.service.ts
import { createHmac } from 'crypto';
import { prisma } from '@/lib/prisma';
import { redis } from '@/lib/redis';
import { logger } from '@/config/logger';

const WEBHOOK_TIMEOUT = 10000; // 10 seconds
const MAX_RETRIES = 5;

interface OutgoingWebhookPayload {
  event: string;
  timestamp: string;
  data: Record<string, unknown>;
  signature: string;
}

export async function sendWebhook(
  webhookUrl: string,
  secret: string,
  event: string,
  data: Record<string, unknown>
): Promise<void> {
  const timestamp = new Date().toISOString();
  const payload: OutgoingWebhookPayload = {
    event,
    timestamp,
    data,
    signature: signWebhookPayload({ event, timestamp, data }, secret),
  };
  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'UVACAS-Webhook/1.0',
        'X-UVACAS-Event': event,
        'X-UVACAS-Timestamp': timestamp,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT),
    });
    if (!response.ok) {
      throw new Error(`Webhook returned ${response.status}: ${await response.text()}`);
    }
    logger.info({ event, webhookUrl, status: response.status }, 'Webhook sent successfully');
  } catch (error) {
    logger.error({ event, webhookUrl, error: (error as Error).message }, 'Webhook delivery failed');
    throw error;
  }
}

function signWebhookPayload(
  payload: { event: string; timestamp: string; data: Record<string, unknown> },
  secret: string
): string {
  const hmac = createHmac('sha256', secret);
  hmac.update(JSON.stringify(payload));
  return hmac.digest('hex');
}

// Webhook delivery with retry via BullMQ
export async function queueWebhookDelivery(
  webhookId: string,
  event: string,
  data: Record<string, unknown>
): Promise<void> {
  const webhookConfig = await prisma.webhookEndpoint.findUnique({
    where: { id: webhookId },
  });
  if (!webhookConfig || !webhookConfig.isActive) return;
  const { default: emailQueue } = await import('@/jobs/queue');
  await emailQueue.add('webhook_delivery', {
    webhookId,
    url: webhookConfig.url,
    secret: webhookConfig.secret,
    event,
    data,
    retryCount: 0,
  }, {
    attempts: MAX_RETRIES,
    backoff: { type: 'exponential', delay: 5000 },
  });
}
```

### 16.3 Webhook Logging & Audit

```typescript
// All incoming and outgoing webhooks are logged to the `webhook_logs` table:
// CREATE TABLE webhook_logs (
//   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
//   direction VARCHAR(10) NOT NULL, -- 'incoming' or 'outgoing'
//   provider VARCHAR(50),            -- 'razorpay', 'shiprocket', 'uvacas_system'
//   event VARCHAR(100),
//   payload JSONB,
//   response_status INTEGER,
//   response_body TEXT,
//   status VARCHAR(20),              -- 'success', 'failed', 'retrying'
//   error TEXT,
//   created_at TIMESTAMPTZ DEFAULT NOW()
// );

// Webhook retry queue — exponential backoff up to 5 attempts
// After 5 failures, the webhook is marked as 'failed' and an alert is sent
```

---

## 17. Integration Layer

### 17.1 Integration Adapter Interface

```typescript
// src/integrations/base-integration.ts
export interface IntegrationAdapter {
  readonly provider: string;
  readonly version: string;

  connect(credentials: Record<string, string>): Promise<{ success: boolean; message: string }>;
  disconnect(): Promise<void>;
  testConnection(): Promise<{ success: boolean; latency: number }>;
  getCapabilities(): string[];
}

export interface HRISAdapter extends IntegrationAdapter {
  fetchEmployees(filters?: Record<string, unknown>): Promise<Employee[]>;
  fetchDepartments(): Promise<Department[]>;
  syncEmployees(): Promise<SyncResult>;
}

export interface CRMAdapter extends IntegrationAdapter {
  fetchContacts(filters?: Record<string, unknown>): Promise<Contact[]>;
  createDeal(deal: DealCreateInput): Promise<Deal>;
  syncContacts(): Promise<SyncResult>;
}

export interface PaymentAdapter extends IntegrationAdapter {
  createOrder(params: PaymentOrderInput): Promise<PaymentOrder>;
  verifyPayment(paymentId: string, orderId: string): Promise<PaymentVerification>;
  processRefund(paymentId: string, amount: number): Promise<RefundResult>;
}

export interface LogisticsAdapter extends IntegrationAdapter {
  createShipment(order: ShipmentInput): Promise<ShipmentResult>;
  trackShipment(trackingId: string): Promise<TrackingInfo>;
  calculateShippingRate(destination: Address, weight: number): Promise<number>;
}
```

### 17.2 Example: Razorpay Integration

```typescript
// src/integrations/payment/razorpay.adapter.ts
import Razorpay from 'razorpay';
import { encrypt, decrypt } from '@/lib/crypto';
import type { PaymentAdapter, PaymentOrderInput, PaymentOrder, PaymentVerification, RefundResult } from '@/integrations/base-integration';

export class RazorpayAdapter implements PaymentAdapter {
  readonly provider = 'razorpay';
  readonly version = '1.0';
  private client: Razorpay;

  constructor(credentials: { keyId: string; keySecret: string }) {
    this.client = new Razorpay({
      key_id: credentials.keyId,
      key_secret: credentials.keySecret,
    });
  }

  async connect(credentials: Record<string, string>) {
    // Validate by fetching the account details
    try {
      await this.client.payments.all({ count: 1 });
      return { success: true, message: 'Connected to Razorpay' };
    } catch (error) {
      return { success: false, message: (error as Error).message };
    }
  }

  async disconnect() {
    // No-op for Razorpay
  }

  async testConnection() {
    const start = Date.now();
    try {
      await this.client.payments.all({ count: 1 });
      return { success: true, latency: Date.now() - start };
    } catch {
      return { success: false, latency: Date.now() - start };
    }
  }

  getCapabilities() {
    return ['create_order', 'verify_payment', 'process_refund', 'payment_link'];
  }

  async createOrder(params: PaymentOrderInput): Promise<PaymentOrder> {
    const order = await this.client.orders.create({
      amount: Math.round(params.amount * 100), // Razorpay expects paise
      currency: params.currency ?? 'INR',
      receipt: params.receipt,
      notes: params.notes,
      partial_payment: false,
    });
    return {
      id: order.id,
      amount: order.amount / 100,
      currency: order.currency,
      status: order.status,
      receipt: order.receipt,
      createdAt: new Date(order.created_at * 1000).toISOString(),
    };
  }

  async verifyPayment(paymentId: string, orderId: string): Promise<PaymentVerification> {
    const payment = await this.client.payments.fetch(paymentId);
    const isValid = payment.order_id === orderId && payment.status === 'captured';
    return {
      verified: isValid,
      paymentId: payment.id,
      orderId: payment.order_id,
      status: payment.status,
      method: payment.method,
      amount: payment.amount / 100,
      fee: payment.fee / 100,
      bank: payment.bank,
    };
  }

  async processRefund(paymentId: string, amount: number): Promise<RefundResult> {
    const refund = await this.client.payments.refund(paymentId, {
      amount: Math.round(amount * 100),
    });
    return {
      refundId: refund.id,
      paymentId: refund.payment_id,
      amount: refund.amount / 100,
      status: refund.status,
      createdAt: new Date(refund.created_at * 1000).toISOString(),
    };
  }
}
```

### 17.3 Integration Configuration Storage

Integration credentials are **encrypted at rest** using AES-256-GCM:

```typescript
// src/services/integration.service.ts
import { prisma } from '@/lib/prisma';
import { encrypt, decrypt } from '@/lib/crypto';
import { RazorpayAdapter } from '@/integrations/payment/razorpay.adapter';
import { StripeAdapter } from '@/integrations/payment/stripe.adapter';
import { HiBobAdapter } from '@/integrations/hris/hibob.adapter';
import { BambooHRAdapter } from '@/integrations/hris/bamboohr.adapter';
import { SalesforceAdapter } from '@/integrations/crm/salesforce.adapter';
import { HubSpotAdapter } from '@/integrations/crm/hubspot.adapter';
import { ShiprocketAdapter } from '@/integrations/logistics/shiprocket.adapter';
import { TRPCError } from '@trpc/server';

const adapterMap = {
  razorpay: RazorpayAdapter,
  stripe: StripeAdapter,
  hibob: HiBobAdapter,
  bamboohr: BambooHRAdapter,
  salesforce: SalesforceAdapter,
  hubspot: HubSpotAdapter,
  shiprocket: ShiprocketAdapter,
  delhivery: null, // TODO: implement
  dunzo: null,     // TODO: implement
  zohopeople: null,// TODO: implement
} as const;

export type IntegrationProvider = keyof typeof adapterMap;

export async function configureIntegration(
  companyId: string,
  provider: IntegrationProvider,
  credentials: Record<string, string>
) {
  const encryptedCredentials: Record<string, string> = {};
  for (const [key, value] of Object.entries(credentials)) {
    encryptedCredentials[key] = encrypt(value);
  }
  const existing = await prisma.integration.findUnique({
    where: { companyId_provider: { companyId, provider } },
  });
  if (existing) {
    return prisma.integration.update({
      where: { id: existing.id },
      data: {
        credentials: encryptedCredentials,
        isActive: true,
      },
    });
  }
  return prisma.integration.create({
    data: {
      companyId,
      provider,
      credentials: encryptedCredentials,
      isActive: true,
    },
  });
}

export async function getIntegrationAdapter(
  companyId: string,
  provider: IntegrationProvider
) {
  const config = await prisma.integration.findUnique({
    where: { companyId_provider: { companyId, provider } },
  });
  if (!config || !config.isActive) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: `Integration ${provider} is not configured for this company`,
    });
  }
  const AdapterClass = adapterMap[provider];
  if (!AdapterClass) throw new TRPCError({ code: 'NOT_IMPLEMENTED', message: `${provider} adapter not yet implemented` });
  const decryptedCredentials: Record<string, string> = {};
  for (const [key, value] of Object.entries(config.credentials as Record<string, string>)) {
    decryptedCredentials[key] = decrypt(value);
  }
  return new AdapterClass(decryptedCredentials);
}
```

---

## 18. Data Export

### 18.1 Export Service

```typescript
// src/services/export.service.ts
import { prisma } from '@/lib/prisma';
import { s3, generatePresignedDownloadUrl } from '@/lib/s3';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { exportQueue } from '@/jobs/queue';
import { createObjectCsvStringifier } from 'csv-writer';
import * as XLSX from 'xlsx';
import { PassThrough } from 'stream';
import { Readable } from 'stream';

type ExportFormat = 'csv' | 'xlsx';
type ExportEntity = 'recipients' | 'orders' | 'analytics';

interface ExportRequest {
  companyId: string;
  userId: string;
  entity: ExportEntity;
  format: ExportFormat;
  filters?: Record<string, unknown>;
  columns?: string[];
}

export async function requestExport(params: ExportRequest) {
  const exportRecord = await prisma.dataExport.create({
    data: {
      companyId: params.companyId,
      userId: params.userId,
      entity: params.entity,
      format: params.format,
      filters: params.filters ?? {},
      columns: params.columns ?? [],
      status: 'pending',
      requestedAt: new Date(),
    },
  });
  // Queue background generation
  await exportQueue.add('generate_export', {
    exportId: exportRecord.id,
    ...params,
  }, {
    jobId: `export:${exportRecord.id}`,
  });
  return exportRecord;
}

export async function generateExportData(params: {
  exportId: string;
  companyId: string;
  entity: ExportEntity;
  format: ExportFormat;
  filters?: Record<string, unknown>;
  columns?: string[];
}) {
  const data = await fetchExportData(params.entity, params.companyId, params.filters);
  const fileBuffer = params.format === 'csv'
    ? generateCsv(data, params.columns)
    : generateXlsx(data, params.columns);
  const fileKey = `exports/${params.companyId}/${params.exportId}.${params.format}`;
  await s3.send(new PutObjectCommand({
    Bucket: process.env.AWS_S3_BUCKET!,
    Key: fileKey,
    Body: fileBuffer,
    ContentType: params.format === 'csv' ? 'text/csv' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  }));
  await prisma.dataExport.update({
    where: { id: params.exportId },
    data: {
      status: 'completed',
      completedAt: new Date(),
      fileKey,
      fileSize: fileBuffer.length,
    },
  });
}

function generateCsv(data: Record<string, unknown>[], columns?: string[]): Buffer {
  const keys = columns ?? (data.length > 0 ? Object.keys(data[0]) : []);
  const csvStringifier = createObjectCsvStringifier({
    header: keys.map(k => ({ id: k, title: k })),
  });
  const header = csvStringifier.getHeaderString();
  const records = csvStringifier.stringifyRecords(data);
  return Buffer.from(header + records, 'utf-8');
}

function generateXlsx(data: Record<string, unknown>[], columns?: string[]): Buffer {
  const keys = columns ?? (data.length > 0 ? Object.keys(data[0]) : []);
  const ws = XLSX.utils.json_to_sheet(data, { header: keys });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Export');
  return Buffer.from(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }));
}

async function fetchExportData(
  entity: ExportEntity,
  companyId: string,
  filters?: Record<string, unknown>
): Promise<Record<string, unknown>[]> {
  switch (entity) {
    case 'recipients':
      const recipients = await prisma.recipient.findMany({
        where: { program: { companyId }, ...filters as any, deletedAt: null },
        include: { program: { select: { name: true } }, user: { select: { email: true, firstName: true, lastName: true } } },
      });
      return recipients.map(r => ({
        'Recipient Name': `${r.user?.firstName ?? ''} ${r.user?.lastName ?? ''}`.trim(),
        'Recipient Email': r.user?.email ?? '',
        'Program': r.program?.name ?? '',
        'Status': r.status,
        'Allocated Amount': r.allocatedAmount,
        'Gift Choice': r.giftChoice ?? '',
        'Delivery Status': r.deliveryStatus ?? '',
        'Created At': r.createdAt.toISOString(),
      }));
    case 'orders':
      const orders = await prisma.order.findMany({
        where: { program: { companyId }, ...filters as any, deletedAt: null },
        include: { program: { select: { name: true } }, user: { select: { email: true } } },
      });
      return orders.map(o => ({
        'Order ID': o.id,
        'Program': o.program?.name ?? '',
        'Ordered By': o.user?.email ?? '',
        'Status': o.status,
        'Total Amount': o.totalAmount,
        'Payment Status': o.paymentStatus ?? '',
        'Created At': o.createdAt.toISOString(),
      }));
    case 'analytics':
      // Aggregated analytics for the company
      const programs = await prisma.program.findMany({
        where: { companyId, deletedAt: null, ...filters as any },
        include: { _count: { select: { recipients: true } } },
      });
      return programs.map(p => ({
        'Program': p.name,
        'Status': p.status,
        'Occasion': p.occasion,
        'Total Recipients': p._count.recipients,
        'Budget Per Recipient': p.budgetPerRecipient ?? 0,
        'Total Budget': p.totalBudget ?? 0,
        'Start Date': p.startDate?.toISOString() ?? '',
        'End Date': p.endDate?.toISOString() ?? '',
      }));
  }
}
```

### 18.2 Signed Download URLs

```typescript
// src/api/routers/export.router.ts
export const exportRouter = router({
  getDownloadUrl: publicProcedure
    .use(requireAuth)
    .input(z.object({ exportId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const exportRecord = await prisma.dataExport.findUnique({
        where: { id: input.exportId },
      });
      if (!exportRecord || exportRecord.userId !== ctx.userId) {
        throw new TRPCError({ code: 'NOT_FOUND' });
      }
      if (exportRecord.status !== 'completed') {
        throw new TRPCError({
          code: 'PRECONDITION_FAILED',
          message: `Export is ${exportRecord.status}, not yet ready`,
        });
      }
      const url = await generatePresignedDownloadUrl(exportRecord.fileKey!, 3600);
      return { url, expiresAt: new Date(Date.now() + 3600000).toISOString() };
    }),
});
```

---

## 19. Environment Configuration

### 19.1 Environment Variable Validation (Zod)

```typescript
// src/config/env.ts
import { z } from 'zod';

const envSchema = z.object({
  // Node
  NODE_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),

  // Database
  DATABASE_URL: z.string().url(),
  DIRECT_URL: z.string().url().optional(), // For migrations

  // Redis (Upstash)
  UPSTASH_REDIS_URL: z.string().url(),
  UPSTASH_REDIS_TOKEN: z.string(),
  REDIS_URL: z.string().url().optional(), // For BullMQ (IORedis)

  // JWT
  JWT_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),

  // AWS S3
  AWS_REGION: z.string().default('ap-south-1'),
  AWS_ACCESS_KEY_ID: z.string(),
  AWS_SECRET_ACCESS_KEY: z.string(),
  AWS_S3_BUCKET: z.string(),

  // Cloudinary
  CLOUDINARY_CLOUD_NAME: z.string(),
  CLOUDINARY_API_KEY: z.string(),
  CLOUDINARY_API_SECRET: z.string(),

  // Resend (Email)
  RESEND_API_KEY: z.string(),

  // SendGrid (Backup/Marketing)
  SENDGRID_API_KEY: z.string().optional(),

  // Payment Gateways
  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional(),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional(),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),

  // Logistics
  SHIPROCKET_API_KEY: z.string().optional(),
  SHIPROCKET_EMAIL: z.string().optional(),
  SHIPROCKET_PASSWORD: z.string().optional(),
  SHIPROCKET_WEBHOOK_SECRET: z.string().optional(),

  // Monitoring
  SENTRY_DSN: z.string().url().optional(),
  POSTHOG_API_KEY: z.string().optional(),
  POSTHOG_HOST: z.string().url().optional(),

  // CORS
  CORS_ORIGIN: z.string().default('http://localhost:3000'),

  // Encryption
  ENCRYPTION_KEY: z.string().min(32),

  // App
  APP_URL: z.string().url().default('http://localhost:3000'),
  API_URL: z.string().url().default('http://localhost:4000'),
  APP_VERSION: z.string().default('0.0.0'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),

  // Rate Limiting
  RATE_LIMIT_GLOBAL: z.coerce.number().default(1000),
  RATE_LIMIT_AUTH: z.coerce.number().default(10),
  RATE_LIMIT_API: z.coerce.number().default(100),

  // Integrations
  HIBOB_API_KEY: z.string().optional(),
  BAMBOOHR_API_KEY: z.string().optional(),
  SALESFORCE_CLIENT_ID: z.string().optional(),
  SALESFORCE_CLIENT_SECRET: z.string().optional(),
  HUBSPOT_API_KEY: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

let env: Env;

export function loadEnv(): Env {
  try {
    env = envSchema.parse(process.env);
    return env;
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issues = error.issues.map(
        (i) => `  - ${i.path.join('.')}: ${i.message}`
      );
      throw new Error(
        `Environment validation failed:\n${issues.join('\n')}`
      );
    }
    throw error;
  }
}

export function getEnv(): Env {
  if (!env) return loadEnv();
  return env;
}
```

### 19.2 .env.example

```bash
# === UVACAS Backend Configuration ===

# Node
NODE_ENV=development
PORT=4000

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/uvacas
DIRECT_URL=postgresql://user:pass@localhost:5432/uvacas

# Redis
UPSTASH_REDIS_URL=rediss://...
UPSTASH_REDIS_TOKEN=...
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-32-char-min-secret-here-change-in-production
JWT_REFRESH_SECRET=another-32-char-secret-here-change-in-production

# AWS S3
AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_S3_BUCKET=uvacas-uploads

# Cloudinary
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...

# Email
RESEND_API_KEY=re_...
SENDGRID_API_KEY=SG.xxx...

# Payments
RAZORPAY_KEY_ID=rzp_...
RAZORPAY_KEY_SECRET=...
RAZORPAY_WEBHOOK_SECRET=...
STRIPE_SECRET_KEY=sk_...

# Logistics
SHIPROCKET_EMAIL=...
SHIPROCKET_PASSWORD=...
SHIPROCKET_WEBHOOK_SECRET=...

# Monitoring
SENTRY_DSN=https://...
POSTHOG_API_KEY=phc_...
POSTHOG_HOST=https://app.posthog.com

# App
APP_URL=http://localhost:3000
API_URL=http://localhost:4000
APP_VERSION=1.0.0
LOG_LEVEL=debug

# Encryption (used for integration credentials at rest)
ENCRYPTION_KEY=your-32-char-min-encryption-key-here

# CORS
CORS_ORIGIN=http://localhost:3000
```

---

## 20. API Documentation

### 20.1 tRPC OpenAPI Generation

tRPC procedures can be exposed as OpenAPI-compatible endpoints using `trpc-openapi`:

```typescript
// src/api/openapi.ts
import { generateOpenApiDocument } from 'trpc-openapi';
import { appRouter } from '@/api/routers';

export const openApiDocument = generateOpenApiDocument(appRouter, {
  title: 'UVACAS API',
  description: 'REST-compatible API for UVACAS Gifting Platform',
  version: process.env.APP_VERSION ?? '1.0.0',
  baseUrl: `${process.env.API_URL}/api`,
  docsUrl: 'https://docs.uvacas.com/api',
  tags: [
    { name: 'auth', description: 'Authentication endpoints' },
    { name: 'user', description: 'User management' },
    { name: 'product', description: 'Product catalog' },
    { name: 'program', description: 'Gifting program management' },
    { name: 'order', description: 'Order processing' },
    { name: 'vendor', description: 'Vendor management' },
    { name: 'company', description: 'Company administration' },
    { name: 'recipient', description: 'Recipient management' },
    { name: 'analytics', description: 'Analytics and reporting' },
    { name: 'webhook', description: 'Webhook endpoints' },
    { name: 'export', description: 'Data export' },
    { name: 'integration', description: 'Third-party integrations' },
    { name: 'admin', description: 'Admin operations' },
  ],
});

// Serve at /api/docs
app.get('/api/docs', (_req, res) => {
  res.json(openApiDocument);
});

// Serve Swagger UI
import swaggerUi from 'swagger-ui-express';
app.use('/api/docs/ui', swaggerUi.serve, swaggerUi.setup(openApiDocument));
```

### 20.2 Public API Documentation

The public API documentation (hosted at `https://docs.uvacas.com/api`) includes:

- **Authentication**: How to obtain and use JWT tokens and API keys
- **Endpoints**: Complete reference for all public procedures
- **Rate Limits**: Current rate limit tiers and headers
- **Error Codes**: Complete error code reference with examples
- **Webhooks**: Outgoing webhook payload schemas and verification
- **SDKs**: Links to generated SDKs for Node.js, Python, and Go

### 20.3 SDK Generation Strategy

```typescript
// Frontend automatically generates type-safe client:
// src/trpc/client.ts
import { createTRPCNext } from '@trpc/next';
import type { AppRouter } from '@/backend/api/routers';

export const trpc = createTRPCNext<AppRouter>({
  config() {
    return {
      url: '/api/trpc',
      transformer: superjson,
    };
  },
});

// For external SDKs, generate from OpenAPI spec:
// - Node.js: openapi-typescript-codegen
// - Python: openapi-generator
// - Go: oapi-codegen
// SDKs published to npm, PyPI, and GitHub releases
```

### 20.4 API Access Tiers

| Tier | Rate Limit | Features | Auth Method |
|------|-----------|----------|-------------|
| Internal (Frontend) | 1000 req/min | All endpoints | JWT (via NextAuth) |
| Partner (SDK) | 100 req/min | Read + program write | API Key |
| Public | 10 req/min | Catalog, public analytics | None (rate-limited by IP) |
| Webhook (incoming) | 200 req/min | Webhook endpoints | HMAC Signature |

---

*This document represents the complete backend architecture specification for UVACAS Gifting Solution. Every pattern, convention, and configuration choice documented here is deliberate and production-ready. Do not deviate from these patterns without updating this document first.*
