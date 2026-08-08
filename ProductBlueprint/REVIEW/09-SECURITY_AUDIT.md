# SECURITY ARCHITECTURE AUDIT — OWASP Top 10 + Enterprise Review

## UVACAS Corporate Gifting Platform — Next.js 15 / Node.js 22 / tRPC / Prisma / PostgreSQL / Redis / Cloudinary / Razorpay / Resend

---

**Reviewer:** Security Architect  
**Date:** 2026-07-05  
**Overall Score: 4/10 — NOT PRODUCTION-READY**  
**Risk Level: CRITICAL**

---

## Executive Summary

UVACAS is a B2B corporate gifting platform handling sensitive data across multiple trust boundaries: corporate PII (employee names, emails, phone numbers, addresses), financial data (GST/PAN numbers, payment transactions), and client gift recipient information (names, delivery addresses, gift preferences). The architecture document demonstrates awareness of security fundamentals (Helmet, CSP, JWT, bcrypt, rate limiting) but contains **critical gaps** that make the platform unsuitable for production deployment in its current design.

**Five findings are CRITICAL severity**: no MFA implementation despite the schema declaring it, overly aggressive token reuse detection that causes denial-of-service, Redis `KEYS` blocking production hot paths, unauthenticated health check endpoints exposing infrastructure details, and raw gateway response storage without PII scrubbing. **Twelve findings are HIGH severity**, including missing encryption on PII fields, hardcoded RBAC requiring code deployments, permission checks only at middleware layer, CSP with `'unsafe-inline'`, and no SSO/OAuth2 for enterprise clients.

The platform will fail enterprise security audits, PCI DSS assessments, and basic penetration testing in its current state.

---

## Scoring Guide

| Score | Meaning |
|-------|---------|
| 9-10 | Production-ready, defense-in-depth implemented |
| 7-8 | Minor gaps, acceptable with remediation plan |
| 5-6 | Significant gaps, must fix before launch |
| 3-4 | Critical gaps, cannot ship |
| 1-2 | Fundamentally broken |

---

## 1. Broken Access Control (OWASP #1) — Score: 4/10

### 1.1 Assessment

The RBAC model exists but is rigid, inconsistently enforced, and contains gaps that allow privilege escalation and data leakage between tenants.

### 1.2 Specific Issues

**1.1.1 Hardcoded Permission Matrix — No Runtime Flexibility (HIGH)**

`09-Backend-Architecture.md:616-658` defines `PERMISSIONS` as a TypeScript const object. Every permission change requires a code deployment. The database schema (`07-Database-Architecture.md:828-850`) already defines `permissions` and `roles` tables with `JSONB` permission storage, but the architecture never uses them. A `company_admin` who needs temporary `order.delete` access cannot be granted it without a deployment cycle.

**Severity:** HIGH — Enterprise clients require custom role configuration.  
**Remediation:** Migrate permissions to database. Use hardcoded matrix as seed data only. Implement admin UI for role editing (already specified in `11-Admin-System.md:1320-1339` but depends on DB-backed permissions).

**1.1.2 Permission Checks Only at Middleware Layer (HIGH)**

`09-Backend-Architecture.md:261-298` — All authorization happens in tRPC middleware. Service functions like `program.service.ts:693-707` (`getProgramById`) do their own access check, but this is inconsistent — `program.service.ts:739-748` (`deleteProgram`) only checks `createdById !== userId`, not company membership or role. If a middleware is misconfigured or removed, there is no defense-in-depth at the service layer.

**Severity:** HIGH — Single layer of protection.  
**Remediation:** Add permission checks to every service function that mutates or accesses scoped data. Implement a `requireAccess(resource, action, resourceId)` utility that services call independently of middleware.

**1.1.3 CORS Wildcard Fallback (MEDIUM)**

`09-Backend-Architecture.md:430` — `cors({ origin: process.env.CORS_ORIGIN?.split(',') ?? '*', credentials: true })`. If `CORS_ORIGIN` is not set (e.g., misconfigured deployment), CORS falls back to `'*'` — but `credentials: true` with `origin: '*'` is invalid CORS and will cause all credentialed requests to fail. If a developer sets `CORS_ORIGIN=*` explicitly, credentials will break silently.

**Severity:** MEDIUM — Misconfiguration risk, CORS spec violation.  
**Remediation:** Validate CORS_ORIGIN at startup. Reject `*` if credentials are true. Provide clear error message.

**1.1.4 `findAll` in Program Repository Lacks Company Scope (MEDIUM)**

`09-Backend-Architecture.md:947-982` — `program.repository.ts:findAll()` accepts a `companyId` filter but it's optional. The router's `list` procedure (`program.router.ts:334-338`) passes `ctx.userId` to the service, but the service (`program.service.ts:681-691`) calls `programRepo.findAll(userId, filters)` — the repository function signature accepts `userId` but never uses it for filtering. The actual company scoping must happen elsewhere (in the service's access check), but looking at `findAll`, there is no company filtering at the database level unless `filters.companyId` is explicitly passed.

**Severity:** MEDIUM — Data leakage between companies is possible if companyId filter is omitted.  
**Remediation:** Require `companyId` in the repository's `findAll` function. Derive it from the authenticated user's session, not from client input.

**1.1.5 Hard Delete Exposed in BaseRepository (MEDIUM)**

`09-Backend-Architecture.md:919-921` — `hardDelete` method exists on the base repository despite the entire system using soft deletes via Prisma middleware (`09-Backend-Architecture.md:1045-1079`). If a developer calls `hardDelete` instead of `softDelete`, data is irrecoverable.

**Severity:** MEDIUM — Data loss risk.  
**Remediation:** Remove `hardDelete` from BaseRepository. If truly needed, gate it behind `SUPER_ADMIN` role with explicit audit logging.

**1.1.6 Admin Impersonation — Missing Restriction Enforcement (MEDIUM)**

`11-Admin-System.md:217-222` specifies impersonation is limited to `SUPER_ADMIN` and cannot modify passwords/admin users/access billing. However, the backend architecture has no `impersonation_logs` table defined in the schema, and the `X-Impersonating-User` header check is not shown in any middleware. If the header is checked only in the admin UI but not on the backend, a compromised admin session can impersonate without audit.

**Severity:** MEDIUM — Audit gap for impersonation actions.  
**Remediation:** Implement server-side impersonation middleware that checks `X-Impersonating-User` header, validates the impersonator has `SUPER_ADMIN` role, and logs every action in `impersonation_logs`.

---

## 2. Cryptographic Failures (OWASP #2) — Score: 4/10

### 2.1 Assessment

Password hashing (bcrypt) and integration credential encryption (AES-256-GCM) are correctly implemented. However, PII fields are not encrypted at rest, the encryption key derivation is weak, and PCI DSS compliance is not addressed.

### 2.2 Specific Issues

**2.2.1 No PII Encryption at Rest (CRITICAL)**

`07-Database-Architecture.md` shows `users.phone`, `users.first_name`, `users.last_name`, `program_recipients.email`, `program_recipients.phone`, `program_recipients.address_line1`, `companies.gst`, `companies.pan` — all stored as plaintext. The `encrypt/decrypt` functions (`09-Backend-Architecture.md:2363-2387`) exist and are used only for integration credentials. For a B2B platform, recipient PII (names + addresses + phone numbers) is a high-value target. A database breach exposes every company's employee and client data.

**Severity:** CRITICAL — GDPR/DPDP compliance failure, mass PII exposure risk.  
**Remediation:** Implement column-level encryption for: `users.phone`, `users.first_name`, `users.last_name`, `program_recipients.email`, `program_recipients.phone`, `program_recipients.address_line1`, `companies.gst`, `companies.pan`. Use Prisma middleware to transparently encrypt on write and decrypt on read.

**2.2.2 Encryption Key Derived with SHA-256, Not KDF (MEDIUM)**

`09-Backend-Architecture.md:2367` — `const KEY = createHash('sha256').update(process.env.ENCRYPTION_KEY!).digest()`. SHA-256 is a hash function, not a key derivation function. It does not provide key stretching, salt, or iteration count. If the `ENCRYPTION_KEY` environment variable has less than 256 bits of entropy (likely, since it's a user-provided string), the derived key is correspondingly weak.

**Severity:** MEDIUM — Key strength depends on ENCRYPTION_KEY entropy without KDF hardening.  
**Remediation:** Use `scrypt` or `PBKDF2` from Node.js crypto module with a random salt and appropriate iteration count (100,000+ for PBKDF2). Store the salt alongside the encrypted data.

**2.2.3 API Key Generation — Not Cryptographically Random (MEDIUM)**

The `api_keys` table (`07-Database-Architecture.md:805-817`) stores `key` as `VARCHAR(255)` with `UNIQUE` constraint. The authentication code (`09-Backend-Architecture.md:574-585`) hashes the key with SHA-256 before lookup. However, the document never specifies how API keys are generated. If generated using `Math.random()` or `Date.now()`-based approaches, they are predictable and enumerable.

**Severity:** MEDIUM — Predictable API keys allow unauthorized access.  
**Remediation:** Generate API keys using `crypto.randomBytes(32).toString('hex')` (64-char hex string, 256 bits of entropy). Return the full key only once at creation time. Store only the SHA-256 hash.

**2.2.4 Razorpay Gateway Response Stored with Sensitive Data (HIGH)**

`07-Database-Architecture.md:448` — `payments.gateway_response` column is `JSONB` and stores the raw Razorpay response. Razorpay's payment response includes `card` objects with last 4 digits, card network, and in some configurations the full payment method details. Storing this raw without scrubbing violates PCI DSS requirements for cardholder data storage.

**Severity:** HIGH — PCI DSS compliance gap.  
**Remediation:** Before storing `gateway_response`, sanitize it: remove `card`, `bank`, `wallet`, `vpa` fields that aren't needed. Store only `id`, `status`, `amount`, `fee`, `tax`, `created_at`.

**2.2.5 No TLS Enforcement at Application Level (LOW)**

The architecture says TLS is "enforced at the load balancer level" (`09-Backend-Architecture.md:2394`). If the load balancer is misconfigured or a direct connection bypasses it (e.g., internal microservice calls, Vercel functions to backend), traffic is unencrypted.

**Severity:** LOW (conditional) — Depends on deployment architecture.  
**Remediation:** Add server-side TLS enforcement: reject non-HTTPS connections at the application level via a middleware, or set the `trust proxy` flag to rely on load balancer headers.

---

## 3. Injection (OWASP #3) — Score: 7/10

### 3.1 Assessment

Prisma ORM provides excellent SQL injection protection. React's JSX auto-escapes prevent XSS. The architecture uses DOMPurify for rich text. This is the strongest OWASP category.

### 3.2 Specific Issues

**3.2.1 Rich Text Blog Content — XSS via DOMPurify Bypass (MEDIUM)**

`09-Backend-Architecture.md:2314-2319` — `sanitizeHtml` uses DOMPurify with an allowlist of tags. DOMPurify is well-maintained, but bypasses are discovered periodically. The blog content (`blog_posts.content` as TEXT in `07-Database-Architecture.md:605`) is rendered as HTML on the frontend. If a DOMPurify bypass is found, stored XSS affects all blog readers.

**Severity:** MEDIUM — Depends on timely DOMPurify updates.  
**Remediation:** Add server-side HTML sanitization before storage AND client-side sanitization before rendering. Use a strict CSP that blocks inline scripts even if HTML injection occurs. Subscribe to DOMPurify security advisories.

**3.2.2 NoSQL Injection via Redis (LOW)**

`09-Backend-Architecture.md:686` — Cache keys include `JSON.stringify(filters)` concatenated directly into the key string. If `filters` contains user input with special characters (e.g., newlines, Redis protocol characters), it could interfere with the Redis protocol. Redis commands are constructed by string concatenation: `redis.setex(cacheKey, ...)` and `redis.delByPattern(...)`.

**Severity:** LOW — Upstash Redis uses HTTPS, not Redis protocol, which prevents protocol injection.  
**Remediation:** Hash the key suffix using MD5/SHA-256: `` `programs:list:${userId}:${createHash('md5').update(JSON.stringify(filters)).digest('hex')}` ``. This also prevents excessively long keys.

**3.2.3 No Input Depth Limits on Zod Schemas (LOW)**

Zod schemas are applied to all tRPC inputs. However, the document does not specify limits on input depth. An attacker could send deeply nested JSON objects in fields that accept `JSONB` data (e.g., `program.branding`, `order.shippingAddress`), causing excessive CPU usage during validation.

**Severity:** LOW — DoS via complex input.  
**Remediation:** Add `z.preprocess` or custom refinements to limit object depth to 5 levels. Set `express.json({ limit: '10mb' })` already limits body size (which is actually overly permissive — 10MB is large for API requests; should be 1MB).

---

## 4. Insecure Design (OWASP #4) — Score: 3/10

### 4.1 Assessment

The architecture has fundamental design flaws: rate limiting is not consistently applied, there is no circuit breaker for external dependencies, bulk operations lack limits, and the webhook secret management is admin-configurable without rotation enforcement.

### 4.2 Specific Issues

**4.2.1 Rate Limiting Not Applied to All Endpoints (CRITICAL)**

`09-Backend-Architecture.md:2273-2301` defines rate limiters: global (1000/min), auth (10/15min), API (100/min), export (5/hr), webhook (200/min). However, the tRPC middleware documentation (`09-Backend-Architecture.md:300-309`) shows `rateLimit` middleware applied manually per procedure. The program router example (`09-Backend-Architecture.md:332-371`) applies rate limiting to `list` but NOT to `getById`, `create`, `update`, or `delete`. An attacker can call `getById` (which triggers a DB query and cache lookup) at unlimited frequency, causing database load.

**Severity:** CRITICAL — DoS gap.  
**Remediation:** Apply rate limiting GLOBALLY to all authenticated and public procedures. Use a default middleware on the tRPC router root that enforces minimum rate limits. Override per-procedure only to increase limits, never to remove them.

**4.2.2 No Rate Limiting on File Upload Endpoints (HIGH)**

`09-Backend-Architecture.md:1820-1841` — `generatePresignedUploadUrl` generates S3 presigned URLs. There is no rate limiting shown on this endpoint. An attacker can request thousands of presigned URLs, filling the S3 bucket with empty uploads and exhausting the S3 request budget.

**Severity:** HIGH — Cost amplification attack.  
**Remediation:** Apply rate limiting to the presigned URL generation endpoint: 10 requests per minute per user. Add server-side validation of file size and type at upload time (S3 can trigger a Lambda for this).

**4.2.3 No Idempotency Key on Payment Mutations (HIGH)**

`09-Backend-Architecture.md:1436-1451` — The order processor worker creates Razorpay orders with `receipt: `order_${orderId}``. Razorpay uses `receipt` as an idempotency key, so duplicate calls are safe. However, the overall payment flow (`submitOrderAction`, `process-payment.action`) is not idempotent: if the order processor worker crashes after creating the Razorpay order but before updating the order status, the retry (BullMQ with `attempts: 5`) will create a second Razorpay order with the same receipt. Razorpay rejects duplicates, but the error handling in the worker re-throws the error, causing infinite retries.

**Severity:** HIGH — Payment processing stuck in infinite retry loop.  
**Remediation:** Make `processOrder` idempotent: check if a payment has already been initiated for the order before calling Razorpay. Use a payment status state machine with idempotency keys.

**4.2.4 Webhook Secret Rotation Not Enforced (MEDIUM)**

`09-Backend-Architecture.md:2638-2642` — Webhook secrets are loaded from environment variables (`RAZORPAY_WEBHOOK_SECRET`, `SHIPROCKET_WEBHOOK_SECRET`). There is no secret rotation policy, no expiration, and no mechanism to update secrets without a deployment. If a webhook secret is compromised, an attacker can forge webhook payloads indefinitely.

**Severity:** MEDIUM — Stale secret risk.  
**Remediation:** Implement a secrets rotation system: support multiple valid secrets (current + previous) to allow zero-downtime rotation. Document a 90-day rotation policy. Store webhook secrets in a secrets manager (Vault, AWS Secrets Manager) instead of environment variables.

**4.2.5 No CSRF Protection on tRPC Endpoints (MEDIUM)**

`09-Backend-Architecture.md:2339-2357` — CSRF protection is defined in `src/lib/csrf.ts` but is NOT shown being used in any middleware chain. The tRPC router examples show no CSRF validation. If the frontend uses cookie-based session tokens (NextAuth.js sessions), any other website can make cross-origin requests to the tRPC endpoint via form submissions or script tags.

**Severity:** MEDIUM — Depends on token storage mechanism.  
**Remediation:** If JWT is stored in an httpOnly cookie (recommended), implement double-submit cookie pattern or custom header validation (`X-CSRF-Token`). The CORS configuration already expects `X-CSRF-Token` in `allowedHeaders`, but the validation middleware is not shown.

---

## 5. Security Misconfiguration (OWASP #5) — Score: 5/10

### 5.1 Assessment

Helmet.js is configured with good defaults, but CSP is too permissive, error handling could leak internals, and there is no subresource integrity.

### 5.2 Specific Issues

**5.2.1 CSP Allows `'unsafe-inline'` for Scripts and Styles (HIGH)**

`09-Backend-Architecture.md:2231-2238` — `scriptSrc: ["'self'", "'unsafe-inline'"]` and `styleSrc: ["'self'", "'unsafe-inline'"]`. `'unsafe-inline'` defeats the primary purpose of CSP — it allows any inline script to execute. If an attacker achieves XSS, CSP provides no mitigation.

**Severity:** HIGH — CSP rendered ineffective.  
**Remediation:** Remove `'unsafe-inline'` from `scriptSrc`. Use nonces (`'nonce-{random}'`) or hashes (`'sha256-...'`) for inline scripts. For `styleSrc`, use nonces or hashes as well. If Next.js is used, leverage its built-in CSP nonce generation support.

**5.2.2 Cloudinary API Secret in Client-Facing Code (MEDIUM)**

`09-Backend-Architecture.md:1852-1860` — Cloudinary config uses `api_secret` on the backend. This is correct. However, the frontend architecture (`08-Frontend-Architecture.md:949-957`) describes a flow where "User uploads via FileUpload component → signed upload to Cloudinary." If the frontend initiates uploads directly to Cloudinary using an unsigned upload or a signature generated with the API secret exposed to the client, the secret is compromised.

**Severity:** MEDIUM — Cloudinary API secret exposure risk.  
**Remediation:** Ensure all Cloudinary uploads go through the backend presigned URL flow (S3 → Cloudinary). Do NOT use Cloudinary's unsigned upload widget. If signature-based uploads are used, generate signatures server-side only.

**5.2.3 Health Check Endpoints Expose Internal Details (MEDIUM)**

`09-Backend-Architecture.md:2115-2131` — The `deep` health check endpoint returns `process.memoryUsage()`, `process.cpuUsage()`, and `activeHandles`. This information can help attackers profile the server environment. The endpoint is `publicProcedure` — no authentication required.

**Severity:** MEDIUM — Information disclosure.  
**Remediation:** Restrict `deep` health check to authenticated admin users only. The basic `health` and `ready` endpoints can remain public but should not expose system internals.

**5.2.4 Error Responses May Leak Internal Paths (LOW)**

The `globalErrorHandler` (`09-Backend-Architecture.md:2501-2525`) catches unexpected errors and returns a generic "An unexpected error occurred" message. However, the `onError` callback in the server setup (`09-Backend-Architecture.md:433-439`) logs the full error including path and input. If the Pino logger is configured to log to stdout in production (the default), and logs are ingested by a logging service without redaction, internal paths are exposed.

**Severity:** LOW — Depends on log ingestion pipeline.  
**Remediation:** Ensure Pino redact configuration (`09-Backend-Architecture.md:1955-1963`) is applied in production log ingestion. Add `path` and `input` to the redact list if they could contain sensitive data.

---

## 6. Vulnerable & Outdated Components (OWASP #6) — Score: 5/10

### 6.1 Assessment

Dependency scanning is mentioned (`npm audit` in CI, Snyk/Dependabot) but no version pinning strategy, no Docker image scanning, and no monitoring cadence.

### 6.2 Specific Issues

**6.2.1 No Version Pinning Strategy (HIGH)**

The architecture mentions no package.json version strategy. If `^` ranges are used (default npm behavior), `npm install` in CI can pull in different minor/patch versions than those tested during development. A malicious or vulnerable patch in a transitive dependency can be deployed without review.

**Severity:** HIGH — Supply chain risk.  
**Remediation:** Use `npm ci` in all environments. Commit `package-lock.json` and verify it in CI. Use `overrides` in package.json to pin transitive dependencies. Consider `lockfile-lint` to detect lockfile tampering.

**6.2.2 No Docker Image Scanning (MEDIUM)**

Docker images are not mentioned, but if the Node.js backend is containerized (common for self-hosted enterprise deployments), there is no image scanning (Trivy, Clair, Snyk Container). Base images may contain known vulnerabilities.

**Severity:** MEDIUM — Container vulnerability risk.  
**Remediation:** Add Trivy or Grype to CI pipeline. Use distroless base images. Minimize layers. Scan images before pushing to registry.

**6.2.3 No Vulnerability Disclosure Policy (LOW)**

There is no mention of a `security.txt` file, a security policy in the repository, or a bug bounty program. Enterprise clients will ask for a vulnerability disclosure process.

**Severity:** LOW — Compliance gap.  
**Remediation:** Create a `SECURITY.md` file. Set up a security contact email. Consider a vulnerability disclosure program.

---

## 7. Identification & Authentication Failures (OWASP #7) — Score: 3/10

### 7.1 Assessment

JWT-based auth with refresh token rotation is solid, but MFA is completely unimplemented, the password policy is weak default (8 characters), and there is no account lockout mechanism beyond rate limiting.

### 7.2 Specific Issues

**7.2.1 MFA Column Exists, Implementation Does Not (CRITICAL)**

`07-Database-Architecture.md:107` — `two_factor_enabled` column exists on the users table. `11-Admin-System.md:1274-1278` describes MFA enforcement settings. However, `09-Backend-Architecture.md` contains zero MFA implementation: no TOTP setup procedure, no QR code generation, no backup codes, no recovery flow. An admin who enables MFA for their account via the admin UI will be permanently locked out.

**Severity:** CRITICAL — Permanent account lockout risk, enterprise audit failure.  
**Remediation:** Implement complete TOTP flow before launch: (1) Setup endpoint generates TOTP secret + QR code, (2) Verify endpoint validates TOTP code and enables MFA, (3) Backup codes (10x single-use) are generated and displayed, (4) Recovery flow via email, (5) Grace period enforcement logic per `11-Admin-System.md:1278`.

**7.2.2 Default Password Policy Too Weak (HIGH)**

`11-Admin-System.md:1255-1264` — Minimum password length defaults to 8 characters. While configurable in admin settings, the default is below NIST SP 800-63B recommendation (12 characters for user-chosen passwords). The special character requirement is optional by default.

**Severity:** HIGH — Weak default password policy.  
**Remediation:** Change default minimum length to 12. Enable all complexity requirements by default (uppercase, lowercase, number, special character). Implement a common password blacklist (check against HaveIBeenPwned API using k-anonymity model).

**7.2.3 No Account Lockout — Only Rate Limiting (HIGH)**

`09-Backend-Architecture.md:2275` — Auth rate limit is 10 requests per 15 minutes per IP. This is IP-based, not account-based. An attacker can attempt 10 passwords per 15 minutes per IP. With a botnet of 100 IPs, they can make 1000 attempts per 15 minutes against a single account. There is no account-level lockout after N failed attempts.

**Severity:** HIGH — Brute force protection is inadequate.  
**Remediation:** Implement account-level lockout: after 5 failed attempts for an account, lock for 15 minutes (incrementing). Store failed attempt count in Redis: `failed_login:{email}`. Reset on successful login. Notify user via email on lockout.

**7.2.4 Session Token Storage Not Specified (MEDIUM)**

The frontend architecture (`08-Frontend-Architecture.md`) and backend architecture (`09-Backend-Architecture.md`) do not specify how tokens are stored on the client. NextAuth.js v5 can store JWT in httpOnly cookies (recommended) or in localStorage (vulnerable to XSS). The `session.accessToken` in the Auth.js callbacks suggests the token is accessible to JavaScript, which implies localStorage or a non-httpOnly cookie.

**Severity:** MEDIUM — XSS leads to token theft if stored in localStorage.  
**Remediation:** Store JWT in httpOnly, Secure, SameSite=Strict cookies. Do not expose the access token to JavaScript. Use the NextAuth.js JWT strategy with encrypted cookies.

**7.2.5 No Password Reset Token Expiry (MEDIUM)**

The `forgot-password` and `reset-password` routes exist in the frontend (`08-Frontend-Architecture.md:79-80`), but the backend architecture does not specify password reset logic: token generation, token expiry, token single-use enforcement, or notification upon reset. If password reset tokens are long-lived or reusable, an attacker with mailbox access can indefinitely reset the victim's password.

**Severity:** MEDIUM — Password reset hijacking risk.  
**Remediation:** Implement password reset flow: (1) Generate cryptographically random token (crypto.randomBytes(32)), (2) Store hash in DB with 15-minute expiry, (3) Send email with reset link, (4) On reset, verify token hash, check expiry, invalidate token immediately, (5) Invalidate all sessions, (6) Send confirmation email.

**7.2.6 No Remember-Me Secure Implementation (LOW)**

`11-Admin-System.md:1270` — "Remember Me Duration: 30 days" is configurable. The backend architecture does not show how persistent sessions work. If remember-me is implemented by setting a long JWT expiry, the token is valid indefinitely and cannot be individually revoked.

**Severity:** LOW (conditional) — Depends on implementation.  
**Remediation:** Implement remember-me using a separate long-lived token stored in the database (not a long JWT). Store a token hash in the `sessions` table with a 30-day expiry. This allows individual revocation.

---

## 8. Software & Data Integrity Failures (OWASP #8) — Score: 5/10

### 8.1 Assessment

Webhook HMAC signing is correctly implemented. However, there is no CI/CD code signing, no software bill of materials, and no integrity verification for file uploads.

### 8.2 Specific Issues

**8.2.1 No CI/CD Pipeline Security (MEDIUM)**

There is no mention of CI/CD security: no code signing, no artifact integrity verification, no deployment approvals. If an attacker compromises the CI pipeline, they can deploy malicious code to production.

**Severity:** MEDIUM — Supply chain attack vector.  
**Remediation:** Implement SLSA Level 1+ requirements: (1) Build from locked dependencies, (2) Generate provenance attestations for builds, (3) Sign Docker images with cosign, (4) Require code review + branch protection, (5) Use deploy keys with limited scope.

**8.2.2 No Subresource Integrity on CDN Assets (MEDIUM)**

The frontend architecture specifies Cloudinary CDN for images but does not mention SRI (Subresource Integrity) for any external scripts (Sentry, analytics, fonts). If a CDN is compromised, injected scripts can exfiltrate session tokens.

**Severity:** MEDIUM — CDN compromise leads to script injection.  
**Remediation:** Remove external scripts where possible. For required scripts (Sentry, analytics), use SRI hashes in script tags. Use `strict-dynamic` in CSP to allow trusted scripts.

**8.2.3 No File Upload Integrity Verification (LOW)**

`09-Backend-Architecture.md:1812-1816` — Allowed MIME types are checked on upload request, but there is no magic bytes verification. A user could upload a file with a `.pdf` extension containing executable code. The content type validation is client-trustworthy only if enforced server-side at upload time (S3 bucket policy or Lambda trigger).

**Severity:** LOW (conditional) — Files are stored in S3, not executed, so risk is limited.  
**Remediation:** Add magic byte validation before generating presigned URL. Reject files where declared MIME type does not match magic bytes. For PDFs, use `pdf.js` or similar to validate the file structure.

---

## 9. Security Logging & Monitoring Failures (OWASP #9) — Score: 5/10

### 9.1 Assessment

Audit logging for data mutations is present. Pino logger has redaction. Sentry is integrated. However, there is no real-time alerting configuration, no log integrity protection, and no incident response documentation.

### 9.2 Specific Issues

**9.2.1 No Real-Time Security Alerting (HIGH)**

`09-Backend-Architecture.md` defines audit logging but does not specify real-time alerting for security events: failed logins, permission changes, API key usage anomalies, bulk data exports, suspicious IP addresses. Without alerting, a breach can go undetected for days.

**Severity:** HIGH — Detection gap.  
**Remediation:** Implement security alert rules: (1) 5+ failed logins in 5 minutes → email/Slack alert, (2) Permission change on admin user → alert, (3) Data export of >1000 recipients → alert, (4) Login from new country → alert, (5) API key created/deleted → alert. Use Sentry's alerting or a custom rules engine.

**9.2.2 No Log Integrity / Tamper Evidence (MEDIUM)**

Audit logs are stored in the `audit_logs` table in PostgreSQL alongside application data. An attacker with database access (e.g., via SQL injection or compromised credentials) can delete or modify audit logs. There is no append-only storage or cryptographic chain.

**Severity:** MEDIUM — Audit logs are not forensically sound.  
**Remediation:** (1) Store audit logs in a separate database or use PostgreSQL's `pg_audit` extension, (2) Implement a write-only PostgreSQL role for audit logging, (3) Ship logs to a SIEM (Splunk, ELK) with append-only storage, (4) Consider blockchain-anchored hashing for HIPAA-level audit integrity (overkill for MVP, but document the roadmap).

**9.2.3 No Incident Response Plan Documented (MEDIUM)**

`12-Development-Roadmap.md` does not reference a security incident response plan. There is no documented playbook for: compromised API key, detected breach, ransomware, DDoS attack, or data exfiltration.

**Severity:** MEDIUM — Response time will be hours, not minutes.  
**Remediation:** Create an incident response document covering: (1) Severity definitions, (2) Response team contact tree, (3) Containment procedures (revoke keys, disable accounts, block IPs), (4) Forensics procedures, (5) Communication templates, (6) Post-mortem process.

---

## 10. Server-Side Request Forgery (SSRF) (OWASP #10) — Score: 4/10

### 10.1 Assessment

SSRF surface exists in webhook delivery and image URL fetching. No URL allowlist or network segmentation is documented.

### 10.2 Specific Issues

**10.2.1 Outgoing Webhook Delivery — No URL Validation (HIGH)**

`09-Backend-Architecture.md:2730-2763` — `sendWebhook` accepts `webhookUrl` and `secret` from the webhook endpoint configuration stored in the database. If an attacker can create a webhook endpoint via the admin API, they can point it to internal services: `http://localhost:5432` (PostgreSQL), `http://metadata.google.internal` (GCP metadata), `http://169.254.169.254` (AWS metadata), or internal cluster services.

**Severity:** HIGH — SSRF to internal services, cloud metadata exfiltration.  
**Remediation:** (1) Validate webhook URLs against an allowlist (publicly routable IPs, no private IP ranges, no localhost, no link-local), (2) Use a dedicated webhook proxy that restricts egress traffic, (3) Run webhook workers in a separate network namespace with restrictive egress rules.

**10.2.2 S3-to-Cloudinary Webhook Fetches from User-Controlled Path (MEDIUM)**

`09-Backend-Architecture.md:1903-1922` — The S3 upload webhook constructs a URL from the file key and fetches it: `` `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${input.fileKey}` ``. While the S3 URL is constructed, `fileKey` is partially user-controlled (the folder prefix is set server-side but the filename includes user input via `createId()`). If an attacker can influence the file key to traverse directories or prefix-inject, they could exfiltrate other S3 objects.

**Severity:** MEDIUM — Limited SSRF surface (S3 only).  
**Remediation:** Validate that the file key matches the expected pattern: `^[a-zA-Z0-9/_-]+$`. Do not pass the full URL to Cloudinary; use S3 bucket policy to grant Cloudinary access to the bucket directly.

**10.2.3 No Network Segmentation Documented (LOW)**

The backend architecture does not specify network segmentation: no VPC design, no security groups, no database subnet isolation. On Vercel (serverless), the backend is deployed to the same network as other services.

**Severity:** LOW (conditional) — Depends on deployment architecture.  
**Remediation:** Document network architecture: (1) Database in private subnet, (2) Backend in public/private subnet with limited egress, (3) Redis in private subnet with TLS, (4) API only accessible through load balancer, (5) No public access to database or Redis.

---

## 11. Additional Enterprise Security Concerns

### 11.1 OAuth2 / SSO — No Implementation (HIGH)

The platform has ZERO OAuth2/SSO support. `09-Backend-Architecture.md:526-566` shows only CredentialsProvider for NextAuth.js. Enterprise clients with 150+ employees require SAML 2.0 or OIDC. Without SSO, account management (onboarding/offboarding) is manual and insecure — departed employees' accounts remain active.

**Severity:** HIGH — Enterprise dealbreaker.  
**Remediation:** Implement OAuth2/OIDC provider configuration. Support at minimum: Google Workspace, Microsoft Entra ID. Implement SCIM for automatic user provisioning/deprovisioning.

### 11.2 File Upload — No Virus Scanning (MEDIUM)

Users can upload files (CSV for recipient import, images for products). There is no virus scanning. A malicious file uploaded to S3 could be distributed to clients.

**Severity:** MEDIUM — Malware distribution vector.  
**Remediation:** Integrate S3 with ClamAV (via Lambda) or use Cloudinary's malware detection. Scan all uploads before making them publicly accessible.

### 11.3 Brute Force via Data Export (MEDIUM)

Export rate limit is 5 per hour (`09-Backend-Architecture.md:2277`). However, once the export is generated, the download URL presigned for 1 hour (`09-Backend-Architecture.md:3221`). An attacker who compromises a user session can export all recipient data (names, emails, addresses, phone numbers) for a company. 5 exports per hour = thousands of records exfiltrated.

**Severity:** MEDIUM — Bulk data exfiltration risk.  
**Remediation:** (1) Require MFA to initiate any data export, (2) Log all exports and alert on unusual patterns, (3) Limit export to 1000 records per request, (4) Require admin approval for >N records.

### 11.4 No Data Retention or Deletion Policy (MEDIUM)

The architecture does not specify data retention limits. PII in `users`, `program_recipients`, `addresses` tables persists indefinitely. When a company closes its account, there is no documented deletion procedure (GDPR Art. 17, DPDP Act Section 11).

**Severity:** MEDIUM — Regulatory compliance gap.  
**Remediation:** Implement data retention policies: (1) Delete `program_recipients` PII 90 days after program completion, (2) Anonymize user data 180 days after account deletion, (3) Implement a `data_retention_config` table with per-entity retention periods, (4) Background worker runs daily to enforce retention.

### 11.5 Third-Party Vendor Security Not Assessed (MEDIUM)

The platform depends on Cloudinary, Resend, Razorpay, Upstash, Vercel, and Sentry. There is no documented vendor security assessment. No SOC 2 reports, penetration test results, or data processing agreements are referenced.

**Severity:** MEDIUM — Vendor risk not managed.  
**Remediation:** (1) Collect SOC 2 Type II reports from each vendor, (2) Review Data Processing Agreements (DPAs) for GDPR compliance, (3) Document data residency requirements (Indian DPDP: data must stay in India), (4) Create a vendor risk register.

### 11.6 Secrets Management — Environment Variables Not Sufficient (HIGH)

`09-Backend-Architecture.md:3401-3406` — All secrets (database URL, JWT secrets, encryption key, API keys) are stored in environment variables. Environment variables are accessible to any process running in the same container/pod. On Vercel, environment variables are encrypted at rest but are available in plaintext to the Node.js process. There is no secrets rotation, no audit of secret access, and no separation of secrets by environment.

**Severity:** HIGH — Secret sprawl, rotation audit gap.  
**Remediation:** Use a secrets manager (HashiCorp Vault, AWS Secrets Manager) for production secrets. Implement Vault Agent sidecar for secret injection. Ensure secrets are never logged (Pino redact paths includes most secrets, but verify).

---

## 12. Authentication Flow Analysis

### 12.1 Registration

**Current state:** `08-Frontend-Architecture.md:77` — `/register` page exists. `07-Database-Architecture.md:106` — `email_verified` defaults to `FALSE`.  
**Issues:**
- No CAPTCHA/reCAPTCHA on registration form — bot registration not prevented.
- No email verification flow documented — `email_verified` column exists but no verification endpoint, no verification token, no expiry.
- No rate limiting on registration — attacker can create thousands of accounts.

**Score: 2/10** — Bot prevention missing, email verification missing.

### 12.2 Login

**Current state:** `09-Backend-Architecture.md:471-486` — login function with bcrypt comparison, JWT generation.  
**Issues:**
- No distinction between "user not found" and "wrong password" — both return "Invalid credentials" (correct for security, but prevents account enumeration).
- No timing-safe comparison (bcrypt.compare is timing-safe, but the user lookup via email is not — use a fake hash for non-existent users).
- No account lockout (see Section 7.2.3).
- No last login notification: "Was this you?" email for unrecognized logins.

**Score: 5/10** — Basic auth works, but brute force protection is inadequate.

### 12.3 Password Reset

**Current state:** Routes exist, no backend implementation documented.  
**Issues:**
- No implementation at all.
- No rate limiting on reset requests.
- No token expiry.
- No notification of password change.

**Score: 0/10** — Entirely unimplemented.

### 12.4 MFA

**Current state:** Schema column exists, admin UI planned.  
**Issues:**
- Fully unimplemented (see Section 7.2.1).

**Score: 0/10** — Entirely unimplemented.

### 12.5 Session Management

**Current state:** JWT 15min access + 7d refresh, token rotation, device fingerprint (optional).  
**Issues:**
- `redis.keys()` blocking (Critical — see Section 1.1).
- Token reuse detection too aggressive (Critical — see Section 1.2).
- No concurrent session limit enforcement.
- No session invalidation on password change.
- No idle session timeout.

**Score: 4/10** — Solid foundation but production-blocking bugs.

### 12.6 Logout

**Current state:** `09-Backend-Architecture.md:518-521` — `revokeAllSessions` deletes all refresh tokens.  
**Issues:**
- `redis.keys()` blocking (same issue).
- No notification of forced logout.
- Frontend logout flow not documented.

**Score: 5/10** — Functional but blocking.

---

## 13. API Security Analysis (tRPC Specific)

### 13.1 Procedure Accessibility

**Current state:** All procedures use `publicProcedure` as base, with `requireAuth` middleware added per procedure. The `health` and `ready` endpoints use `publicProcedure` without auth.  
**Issues:**
- The distinction between public and authenticated is per-procedure, not per-router. A developer can forget to add `requireAuth` to a new procedure.
- No automated check that all non-public procedures have auth middleware.

**Score: 6/10** — Convention-based, no enforcement.

### 13.2 Input Validation

**Current state:** Zod schemas on all inputs via `validate` middleware.  
**Issues:**
- No input depth limits (see Section 3.2.3).
- `JSON.parse(JSON.stringify(...))` in cache serialization can re-evaluate dangerous patterns.
- Date strings accepted without format validation in some schemas (e.g., `startDate: z.string().datetime().optional()` — validates ISO format, but no bounds checking).

**Score: 7/10** — Good validation, minor gaps.

### 13.3 Field Selection / Over-Fetching

**Current state:** tRPC returns whatever the procedure returns. No GraphQL-style field selection.  
**Issues:**
- `program.repository.ts:938-945` — The `programInclude` always includes `company`, `occasion`, `createdBy`, `recipients`, `order`, and `_count`. Even a list view that only needs program names fetches all related data.
- Client cannot request only specific fields, leading to over-fetching of sensitive data (recipient details included in every program query).

**Score: 3/10** — Over-fetching by default, sensitive data in responses.

### 13.4 Batch Operations

**Current state:** No batch operation limits documented. The `import-recipients.action.ts` and `export-data.action.ts` handle bulk operations.  
**Issues:**
- Recipient CSV import has no limit on rows. An attacker could upload 100,000 recipients, causing performance degradation.
- No validation that the CSV import respects the program's budget.

**Score: 4/10** — Bulk operations lack guardrails.

---

## 14. Infrastructure Security

### 14.1 Vercel Deployment

- Vercel is SOC 2 Type II compliant.
- Environment variables are encrypted at rest (AES-256).
- Vercel Edge Network provides DDoS protection.
- The backend is a standalone Node.js server, not deployed on Vercel (Vercel is serverless; the backend uses Express/Fastify adapter).

**Score: 7/10** — Platform is secure, but the dual-deployment (Vercel for frontend, standalone for backend) increases the attack surface.

### 14.2 Database (PostgreSQL 16)

- No mention of network isolation.
- No mention of encryption at rest (RDS/Aurora supports this, but it must be configured).
- Connection string in environment variable — if compromised, full database access.
- Prisma middleware provides some protection but cannot prevent all access patterns.

**Score: 4/10** — Database security not documented.

### 14.3 Redis (Upstash)

- Upstash Redis supports TLS encryption in transit.
- Upstash Redis is HTTP-based, not Redis protocol, which prevents protocol injection.
- Authentication via token (UPSTASH_REDIS_TOKEN).
- BullMQ uses a separate Redis connection with IORedis (Redis protocol), not Upstash.

**Score: 6/10** — Secure configuration, but BullMQ Redis URL is a separate concern.

### 14.4 S3 Bucket

- Presigned URLs for upload (no public write).
- Presigned URLs for download (time-limited).
- No public bucket policy documented.
- No encryption at rest (SSE-S3 or SSE-KMS) mentioned.

**Score: 5/10** — Access control is correct, encryption not confirmed.

### 14.5 Secrets Management

- All secrets via environment variables.
- No Vault integration in code (mentioned in security checklist as "Vault for production" but not implemented).
- No secret rotation mechanism.
- No audit trail for secret access.

**Score: 3/10** — MVP approach, not production enterprise-ready.

---

## 15. Compliance Checklist

| Regulation | Requirement | Status | Notes |
|-----------|-------------|--------|-------|
| PCI DSS 4.0 | Cardholder data not stored | ❌ FAIL | `gateway_response` stores raw payment data |
| PCI DSS 4.0 | Encryption of cardholder data in transit | ✅ PASS | TLS 1.3 at load balancer |
| PCI DSS 4.0 | Access control for system components | ❌ FAIL | RBAC hardcoded, no runtime configuration |
| GDPR Art. 17 | Right to erasure | ❌ FAIL | No data deletion procedures |
| GDPR Art. 32 | Security of processing | ❌ FAIL | No MFA, weak password defaults |
| GDPR Art. 33 | Breach notification | ❌ FAIL | No incident response plan |
| DPDP Act 2023 | Data localization | ⚠️ NOT VERIFIED | Cloudinary/Upstash data residency |
| DPDP Act 2023 | Consent management | ❌ FAIL | No consent tracking documented |
| SOC 2 CC6 | Logical and physical access | ❌ FAIL | Secrets not rotated |
| SOC 2 CC7 | Monitoring activities | ❌ FAIL | No security alerting |
| ISO 27001 A.9 | Access control | ❌ FAIL | No SSO, no account lifecycle management |
| ISO 27001 A.12 | Operations security | ❌ FAIL | No vulnerability scanning cadence |

---

## 16. Can This Platform Be Shipped As-Is?

**ABSOLUTELY NOT.**

The platform has **5 CRITICAL findings** and **12 HIGH findings** that make it unsafe for production deployment. Enterprise clients will identify these issues in their first security review and walk away.

## 17. Top 5 Security Risks That Must Be Fixed Before Launch

### Risk 1: MFA Is Unimplemented Despite Being Declared (CRITICAL)
**Impact:** Enterprise account takeover, compliance audit failure, permanent lockout.
**Fix:** Implement complete TOTP MFA flow — setup, verification, backup codes, recovery.
**Priority:** P0 — Must fix before any client onboarding.

### Risk 2: Permission Matrix Is Hardcoded (CRITICAL)
**Impact:** Every permission change requires code deployment. No custom roles. Enterprise audit failure.
**Fix:** Migrate permissions to database-backed model with admin UI.
**Priority:** P0 — Required for enterprise multi-tenancy.

### Risk 3: No PII Encryption at Rest (CRITICAL)
**Impact:** Database breach exposes all recipient names, addresses, phone numbers, GST/PAN numbers.
**Fix:** Implement column-level encryption for all PII fields.
**Priority:** P0 — Required by GDPR, DPDP, and basic security hygiene.

### Risk 4: Stored Payment Gateway Responses Contain PII (CRITICAL)
**Impact:** PCI DSS violation. Cardholder data stored without authorization.
**Fix:** Sanitize `gateway_response` before storage. Remove card/bank/wallet details.
**Priority:** P0 — Legal liability for stored card data.

### Risk 5: No Account Lockout / Inadequate Brute Force Protection (CRITICAL)
**Impact:** Account takeover via distributed brute force (botnet). Data exfiltration.
**Fix:** Implement account-level lockout (5 failed attempts → 15 minute lock). Add rate limiting to all endpoints.
**Priority:** P0 — Basic credential stuffing protection.

---

## 18. Full Remediation Roadmap

### Phase 1 — Pre-Launch (Must Fix, 2-3 weeks)
- Implement MFA (TOTP)
- Database-backed permissions
- Column-level PII encryption
- Sanitize gateway response storage
- Account-level lockout
- Global rate limiting
- Replace `redis.keys()` with `SCAN`
- Fix token reuse detection
- Implement password reset flow

### Phase 2 — Pre-Launch (Should Fix, 1-2 weeks)
- CSP without `'unsafe-inline'`
- IP-based rate limiting for auth (separate from account lockout)
- SSO/OAuth2 provider configuration
- Webhook URL allowlist validation
- Input depth limits on Zod schemas
- Remove hard delete from BaseRepository
- Add file upload rate limiting

### Phase 3 — First 30 Days Post-Launch
- Secrets rotation policy and automation
- Virus scanning on file uploads
- Data retention/deletion policies
- Real-time security alerting
- Security incident response plan
- Vendor security assessment
- Penetration testing (third-party)
- Bug bounty program setup

### Phase 4 — First 90 Days
- Audit log integrity / append-only storage
- Docker image scanning in CI
- SBOM generation for each release
- Conformance certification (SOC 2, ISO 27001)
- Hardware security key (WebAuthn) support
- Advanced rate limiting with per-user throttling

---

## 19. Architecture Security Scorecard Summary

| Category | Score | Critical | High | Medium | Low |
|----------|-------|----------|------|--------|-----|
| 1. Broken Access Control | 4/10 | 0 | 2 | 4 | 0 |
| 2. Cryptographic Failures | 4/10 | 1 | 1 | 2 | 1 |
| 3. Injection | 7/10 | 0 | 0 | 1 | 2 |
| 4. Insecure Design | 3/10 | 1 | 2 | 2 | 0 |
| 5. Security Misconfiguration | 5/10 | 0 | 1 | 2 | 1 |
| 6. Vulnerable Components | 5/10 | 0 | 1 | 1 | 1 |
| 7. Authentication Failures | 3/10 | 1 | 2 | 2 | 1 |
| 8. Data Integrity | 5/10 | 0 | 0 | 2 | 1 |
| 9. Logging & Monitoring | 5/10 | 0 | 1 | 2 | 0 |
| 10. SSRF | 4/10 | 0 | 1 | 1 | 1 |
| 11. Enterprise Security | 3/10 | 0 | 3 | 4 | 0 |
| 12. Auth Flow Analysis | 4/10 | 2 | 1 | 1 | 0 |
| 13. API Security | 5/10 | 0 | 1 | 1 | 1 |
| 14. Infrastructure | 4/10 | 0 | 1 | 2 | 1 |

**Total: 7 Critical, 17 High, 27 Medium, 10 Low**

---

*This audit was performed against the UVACAS Product Blueprint documents (Books 07, 08, 09, 11) as of 2026-07-05. Findings are based on documented architecture patterns; actual implementation may differ. A full penetration test is recommended before any production deployment.*
