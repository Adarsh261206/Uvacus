# DATABASE ARCHITECTURE AUDIT — PostgreSQL 16 + Prisma ORM

## UVACAS Gifting Solution — Schema Review

---

## Overall Score: 5.8 / 10

**Verdict: CONDITIONAL PASS — Major revisions required before implementation.**

The schema is structurally complete at 49 tables and demonstrates good awareness of indexing, soft-delete patterns, and audit trail requirements. However, it contains several critical normalization errors, constraint gaps, performance anti-patterns, and security omissions that will cause production incidents at scale. The schema reads like a well-intentioned first draft — it needs hardening before a single migration is run.

---

## 1. Entity-Relationship Model — Score: 5/10

### 1.1 Critical ER Issues

**1.1.1 Brand Store Orders Are Orphaned**
`brand_store_orders` has NO relationship to `orders`. This means:
- No payment tracking for brand store orders (no `payments` record)
- No fulfillment pipeline (no `shipments` record)
- No inventory deduction (no `inventory_transactions` record)
- No invoice generation
- The employee places an order but it exists in a parallel universe

This is the single most critical ER flaw. `brand_store_orders` either needs FK → `orders(id)` (making it a subtype), or the entire brand store ordering flow must be refactored to use the `orders` table with a `brand_store_id` discriminator.

**Fix:** Add `order_id UUID FK → orders(id)` to `brand_store_orders` and route all orders through the central `orders` pipeline.

**1.1.2 Product Images Exist Outside Media Management**
`product_images` stores `url VARCHAR(500)` directly instead of `media_id UUID FK → media(id)`. Section 12.6 explicitly defends this as "for query simplicity," but this creates:
- Duplicate URL storage — if a CDN URL changes (provider migration, path restructuring), all product_images records become stale
- No way to query "which products use this media asset" via FK
- No cascade — deleting a media record orphans product_images
- Admin media management tooling cannot track asset usage

**Fix:** Replace `product_images.url` with `media_id UUID NOT NULL FK → media(id) ON DELETE RESTRICT`. Add a denormalized `url` column IF query performance is a genuine benchmark-proven concern, with a trigger to keep it in sync.

**1.1.3 Media Folder System Is Disconnected**
`media.folder` is a free-text `VARCHAR(255)` path (e.g., `/products/electronics`). `media_folders` is a hierarchical table with parent_id self-reference. These two systems are completely independent — there is no FK from `media.folder` to `media_folders`, nor from `media.media_folder_id` to `media_folders.id`.

**Fix:** Either:
- (a) Remove `media.folder` and add `media.folder_id UUID FK → media_folders(id) ON DELETE SET NULL`, or
- (b) Remove `media_folders` table and keep the flat folder path approach

Having both with zero referential integrity is an invitation to data rot.

**1.1.4 Duplicate Columns on Media**
`media` has BOTH `alt` and `alt_text` — both `VARCHAR(255)`, both nullable. This is clearly a merge conflict or copy-paste error. Only one should exist.

**Fix:** Keep `alt`, remove `alt_text`.

**1.1.5 Address Table As Polymorphic Orphan Collector**
The `addresses` table is referenced by `companies` (two FKs), `orders` (two FKs), `warehouses`, `shipments`. There is no `owner_id`/`owner_type` pattern, no `company_id` FK context. This means:
- When a company is deleted (SET NULL), its addresses become orphans
- No way to query "all addresses belonging to company X"
- Address records accumulate without cleanup

**Fix:** Add `company_id UUID FK → companies(id)` to `addresses`, or implement a polymorphic owner pattern. Better yet, embed addresses contextually where they're snapshots (orders, shipments) and only normalize addresses for entities that actively manage them (companies, warehouses).

**1.1.6 Program Recipients Embed Addresses — Inconsistent With Orders**
`program_recipients` embeds `city`, `state`, `address_line1`, `address_line2`, `pincode` as flat columns. `orders` references `addresses` table via FK. Pick one pattern. For gifting, embedding is arguably MORE correct because delivery addresses are snapshots — if a recipient moves, historical gift records should keep the original address. However, this means:
- No address validation at the DB level (CHECK constraints on pincode format missing for program_recipients)
- Duplicate address logic in application layer
- Search for "all deliveries to pincode 110001" requires scanning two different schemas

**Fix:** Accept the denormalization for program_recipients but add the same CHECK constraints as `addresses.pincode`.

### 1.2 Cardinality Verification

| Relationship | Type | Correct? | Issue |
|---|---|---|---|
| User → CompanyMember | 1:M | ✅ | |
| Company → CompanyMember | 1:M | ✅ | |
| Company → Program | 1:M | ✅ | |
| Program → ProgramRecipient | 1:M | ✅ | |
| Program → ProgramGift | 1:M | ✅ | |
| Program → ProgramBudget | 1:M | ✅ | |
| Product → ProductVariant | 1:M | ✅ | |
| Product → ProductImage | 1:M | ✅ | |
| Product → ProductCustomization | 1:M | ✅ | |
| Product → ProductReview | 1:M | ✅ | |
| Collection ↔ Product | M:M | ✅ | Junction table `collection_products` |
| BrandStore ↔ Product | M:M | ✅ | Junction table `brand_store_products` |
| Order → OrderItem | 1:M | ✅ | |
| Order → Payment | 1:M | ✅ | Partial payments support |
| Order → Shipment | 1:M | ✅ | Partial shipments |
| Category → parent Category | self-ref 1:M | ✅ | SET NULL on delete |
| MediaFolder → parent MediaFolder | self-ref 1:M | ✅ | SET NULL on delete |
| BrandStore → BrandStoreOrder | 1:M | ❌ | No relation to central Order |
| Category → Product | 1:M | ✅ | |
| Company → BrandStore | 1:M | ✅ | |
| User → Notification | 1:M | ✅ | |

**Missing M:M relationships:**
- Product ↔ Warehouse (indirect through inventory, which is correct)
- Program ↔ Product (through program_gifts, correct)
- Role ↔ Permission (JSONB array instead of junction table — acceptable for simplicity, but no referential integrity on permission slugs)

### 1.3 Missing Entities

| Missing Entity | Rationale |
|---|---|
| `user_addresses` | Users have no address storage (for their own profile, personal shipping, etc.) |
| `coupons` / `promotions` | No discount management system — discounts are a flat `orders.discount` DECIMAL with no audit trail |
| `gift_wrapping_options` | No gift wrapping / packaging options table |
| `tax_rates` | Tax is a flat DECIMAL on orders — no support for different tax rates per product category, state, or GST slab |
| `payment_refunds` | Refunds are tracked only as `PaymentStatus.REFUNDED` — no refund amount, reason, or transaction ID on the refund |
| `product_tags` (normalized) | Tags are JSONB on products — acceptable for MVP but no tag management or tag-based filtering without GIN index |
| `consent_logs` | No tracking of user consent for communication, data processing — required for GDPR compliance |
| `pickup_locations` | No support for recipient-side pickup points (useful for Indian gifting where door delivery fails) |

---

## 2. Normalization — Score: 5/10

### 2.1 Violations of Normal Forms

**2.1.1 Stored Computed Columns (3NF Violation)**

Three columns are computed from other columns in the same table, violating 3NF:

| Table | Column | Derived From | Risk |
|---|---|---|---|
| `inventory` | `available_quantity` | `quantity - reserved_quantity` | Race conditions on concurrent writes. CHECK constraint `available_quantity = quantity - reserved_quantity` will fail under concurrent update because PostgreSQL CHECK constraints are NOT evaluated atomically across the statement. Two concurrent transactions can each satisfy the CHECK individually but produce inconsistent state. |
| `program_budgets` | `remaining_amount` | `allocated_amount - spent_amount` | Same race condition. Also completely redundant — the application can compute this. |
| `programs` | `spent_budget` | Sum of related program_gifts or order amounts | No trigger maintains this — it's updated application-side. Will drift out of sync. |
| `programs` | `recipient_count` | COUNT of program_recipients | Same drift problem. No trigger to keep it synchronized. |

**Fix for `inventory.available_quantity`:**
- Option A: Make it a `GENERATED ALWAYS AS (quantity - reserved_quantity) STORED` column (PostgreSQL 12+). Removes the race condition entirely.
- Option B: Remove the column and compute at query time. Use a covering index to make the computation fast.
- The CHECK constraint approach currently in the design will cause production incidents.

**Fix for computed cache columns:** Use triggers or application-level eventual consistency. Document that these values may lag by up to N seconds.

**2.1.2 Inventory Null Variant De-duplication Bug**
The UNIQUE constraint on `inventory(product_id, variant_id, warehouse_id)` allows multiple rows with `variant_id IS NULL` for the same `(product_id, warehouse_id)` pair because PostgreSQL treats NULLs as distinct in unique constraints. This means:

```sql
-- Both rows are allowed by the constraint:
INSERT INTO inventory (product_id, variant_id, warehouse_id, quantity) VALUES ('p1', NULL, 'w1', 10); -- OK
INSERT INTO inventory (product_id, variant_id, warehouse_id, quantity) VALUES ('p1', NULL, 'w1', 20); -- Also OK!
```

**Fix:** Create a partial unique index:
```sql
CREATE UNIQUE INDEX uq_inventory_product_warehouse 
  ON inventory(product_id, warehouse_id) 
  WHERE variant_id IS NULL;
```

And change the existing UNIQUE constraint to:
```sql
CREATE UNIQUE INDEX uq_inventory_product_variant_warehouse
  ON inventory(product_id, variant_id, warehouse_id)
  WHERE variant_id IS NOT NULL;
```

### 2.2 Justified Denormalization

| Denormalization | Justification | Score |
|---|---|---|
| `program_recipients` embedded address fields | Delivery address snapshots must not change if the recipient moves | ✅ Well-justified |
| `roles.permissions` as JSONB | Permissions are always loaded with the role, never queried independently | ✅ Acceptable |
| `company_members.permissions` as JSONB | Per-member overrides are sparse and schema-variable | ✅ Acceptable |
| `product_reviews.company_id` denormalized | Avoids join through users to get reviewer's company | ⚠️ Acceptable but add FK |
| `orders.subtotal/tax/shipping/discount/total` | Financial records must snapshot independent values | ✅ Required for audit |
| `order_items.unit_price/total_price` | Prices change, historical accuracy required | ✅ Required |

### 2.3 Address Normalization — Over-Normalized?

The `addresses` table as a standalone entity used across companies, orders, warehouses, and shipments is borderline over-normalized for a gifting platform:

- **Pro:** Addresses are reusable (multiple orders to the same recipient address)
- **Con:** Address is mutable — if a company updates its registered address, historical orders that reference it via FK now show the wrong address. This is why `orders` should probably embed address snapshots, not FK to a mutable `addresses` table.

**Verdict:** For `orders` and `shipments`, addresses should be embedded (JSONB or flat columns) as a snapshot. For `companies` and `warehouses`, the FK to `addresses` is correct because these are current/active addresses.

---

## 3. Constraints — Score: 5/10

### 3.1 Primary Keys — UUID vs Auto-Increment

UUIDs are the right choice for this system: distributed-friendly, client-generatable, and no sequence contention. PostgreSQL 16 B-tree performance with UUIDs is near-parity with integers (uuid-ossp 3rd-party is unnecessary; gen_random_uuid() is built-in).

**Issue:** Sequential UUIDs (v7) would improve index locality and reduce B-tree page splits. The schema uses random UUIDs. For tables with >10M rows (audit_logs, inventory_transactions), index bloat from random UUID inserts will be significant.

**Recommendation:** Consider UUID v7 for high-volume tables (`audit_logs`, `inventory_transactions`, `order_status_history`, `shipment_status_history`). For tables with <1M rows, random UUIDs are fine.

### 3.2 Foreign Key Issues

| Issue | Location | Severity | Fix |
|---|---|---|---|
| `fk_program_company` ON DELETE CASCADE | `programs → companies` | HIGH | Should be RESTRICT. Deleting a company should NOT silently delete all programs (financial records). |
| `fk_product_review_company` ON DELETE CASCADE | `product_reviews → companies` | HIGH | Should be SET NULL. A company deletion should not destroy user reviews. |
| `fk_product_review_product` ON DELETE CASCADE | `product_reviews → products` | MEDIUM | Acceptable if product deletion is intentional, but soft-delete should handle this. |
| `fk_order_item_product` ON DELETE RESTRICT | `order_items → products` | MEDIUM | Correct — prevents orphan order items. |
| `fk_inventory_warehouse` ON DELETE RESTRICT | `inventory → warehouses` | MEDIUM | Correct — but must ensure warehouse deactivation workflow exists. |
| `fk_brand_store_order_employee` ON DELETE RESTRICT | `brand_store_orders → company_members` | LOW | Correct. |
| `fk_order_placed_by` ON DELETE RESTRICT | `orders → users` | MEDIUM | Correct — preserves order audit trail. |
| Missing FK on `audit_logs.entity_id` | audit_logs references no table | MEDIUM | Polymorphic entity_id cannot have FK. Acceptable but means no referential integrity. |

### 3.3 Missing CHECK Constraints

| Table | Column | Missing Constraint | Severity |
|---|---|---|---|
| `orders` | `total` | `CHECK (total = subtotal + tax + shipping - discount)` | HIGH — financial integrity |
| `order_items` | `total_price` | `CHECK (total_price = unit_price * quantity)` | HIGH — financial integrity |
| `payments` | `amount` | `CHECK (amount > 0)` | HIGH |
| `invoices` | `amount`, `tax`, `total` | `CHECK (total = amount + tax)` | HIGH |
| `product_variants` | `stock` | `CHECK (stock >= 0)` | HIGH — prevents negative inventory |
| `inventory` | `quantity`, `reserved_quantity` | `CHECK (quantity >= 0 AND reserved_quantity >= 0 AND reserved_quantity <= quantity)` | HIGH |
| `media` | `size` | `CHECK (size > 0)` | LOW |
| `program_gifts` | `quantity` | `CHECK (quantity > 0)` | MEDIUM |
| `program_gifts` | `total_price` | `CHECK (total_price = unit_price * quantity)` | MEDIUM |
| `brand_store_orders` | `total` | `CHECK (total >= 0)` | MEDIUM |
| `programs` | `total_budget` | `CHECK (total_budget >= 0)` | MEDIUM |
| `users` | `email` | Email format CHECK exists ✅ | — |
| `program_recipients` | `email` | Email format CHECK MISSING | MEDIUM |
| `program_recipients` | `pincode` | Pincode CHECK missing (addresses has it) | LOW |
| `shipments` | `tracking_number` | Should be NOT NULL when status > PENDING | MEDIUM — application-level |

### 3.4 Missing NOT NULL Constraints

| Table | Column | Issue |
|---|---|---|
| `products` | `description` | Nullable — acceptable for SEO-only fields |
| `program_recipients` | `feedback_rating` | Nullable is correct (not yet rated) |
| `program_recipients` | `address_line1` | Nullable — but should be NOT NULL for delivery-tracking statuses |
| `payments` | `transaction_id` | Should be NOT NULL when status = SUCCEEDED |

### 3.5 UNIQUE Constraints

**Missing unique constraints:**

| Table | Column(s) | Severity | Rationale |
|---|---|---|---|
| `users` | `phone` | MEDIUM | If phone-based login or SMS notifications are used, duplicates will cause issues |
| `product_images` | `(product_id, sort_order)` | LOW | Prevents two images having the same sort order |
| `shipments` | `tracking_number` | HIGH | Courier tracking numbers must be unique — duplicates cause fulfillment chaos |
| `media` | `url` | MEDIUM | Prevents duplicate CDN URL records |
| `brand_store_products` | `(brand_store_id, product_id)` | ✅ Present | |
| `program_gifts` | `(program_id, product_id, variant_id)` | LOW | Prevents duplicate gift entries |

### 3.6 Default Values

| Table | Column | Default | Assessment |
|---|---|---|---|
| `users` | `role` | `'CLIENT_ADMIN'` | ⚠️ This default is wrong. Most users should be `CLIENT_USER`. Only the first user of a company should be CLIENT_ADMIN. This default will create privilege escalation bugs. |
| `programs` | `status` | `'DRAFT'` | ✅ Correct |
| `orders` | `status` | `'PENDING'` | ✅ Correct |
| `orders` | `payment_status` | `'PENDING'` | ✅ Correct |
| `notifications` | `is_read` | `FALSE` | ✅ Correct |
| `product_variants` | `stock` | `0` | ✅ Correct — new variants start with no stock |
| `inventory` | `quantity` | `0` | ✅ Correct |

---

## 4. Indexes — Score: 6/10

### 4.1 Strengths

- All foreign keys are explicitly indexed (49 FK indexes) — correct
- Composite indexes for common query patterns (orders by company+status, products by active+category)
- Partial indexes for soft-delete and active filtering
- Full-text search with tsvector + trigger-based maintenance
- Trigram indexes for fuzzy search

### 4.2 Critical Index Issues

**4.2.1 Invalid Partial Index — Column in WHERE clause**
```sql
CREATE INDEX idx_inventory_warehouse_available
  ON inventory(warehouse_id, available_quantity)
  WHERE available_quantity <= low_stock_threshold;
```
This index is **invalid** because PostgreSQL partial indexes require immutable WHERE clauses. `low_stock_threshold` is a column reference, not a constant. PostgreSQL will reject this with:
```
ERROR: cannot use column reference in partial index predicate
```

**Fix:** Use a constant threshold or use a regular index with application-level filtering:
```sql
CREATE INDEX idx_inventory_low_stock ON inventory(warehouse_id, available_quantity)
  WHERE available_quantity <= 10;
```
Or better, remove the partial condition and use a regular B-tree index.

**4.2.2 Invalid Partial Index — Volatile Function**
```sql
CREATE INDEX idx_sessions_active ON sessions(token) WHERE expires_at > now();
```
`now()` is volatile — the expression is evaluated at index creation time and baked in. This index will ALWAYS filter on the timestamp from when it was created, NOT the current time. It will immediately stop returning the correct rows.

**Fix:** Remove this partial index entirely. Use a regular index on `(token, expires_at)` and let the query `WHERE token = ? AND expires_at > now()` use it normally. Or use an index on `expires_at` with a cron-based cleanup of expired sessions.

**4.2.3 Missing Composite Indexes for Status History**
- `order_status_history(order_id, created_at DESC)` — the most common query: "get latest status for this order"
- `shipment_status_history(shipment_id, timestamp DESC)` — same pattern

Without these indexes, getting the current status of an order/shipment requires scanning all history rows for that entity.

**4.2.4 Missing GIN Indexes on JSONB Queryable Fields**

| Table | JSONB Column | Query Pattern | Missing Index? |
|---|---|---|---|
| `program_recipients` | `gift_choice` | `gift_choice->>'product_id' = ?` | ❌ — full scan on 100K recipients |
| `order_items` | `customization` | `customization @> '{"type": "engraving"}'` | ❌ |
| `program_gifts` | `customization` | Same pattern | ❌ |
| `brand_stores` | `theme` | Rarely queried selectively | Acceptable |
| `company_members` | `permissions` | Always loaded with member | Acceptable |

**4.2.5 Missing BRIN Index on Append-Heavy Tables**
For append-only or append-mostly tables, BRIN indexes are 100x smaller than B-tree and faster for range scans:

| Table | Suggested Index | Size Savings |
|---|---|---|
| `audit_logs(created_at)` | BRIN instead of B-tree | ~95% index size reduction |
| `inventory_transactions(created_at)` | BRIN | ~95% reduction |
| `order_status_history(created_at)` | BRIN | ~90% reduction |
| `shipment_status_history(timestamp)` | BRIN | ~90% reduction |

**4.2.6 Missing Covering Indexes**
For high-read, high-throughput queries:
- `orders(company_id, status, created_at DESC) INCLUDE (id, order_number, total, payment_status)` — covers dashboard listing without heap lookups
- `program_recipients(program_id, status) INCLUDE (id, first_name, last_name, email)` — covers recipient list view

### 4.3 Index Maintenance

The document does not discuss:
- `VACUUM` strategy for high-churn tables (orders, inventory)
- `REINDEX` strategy for index bloat (especially UUID primary keys on high-write tables)
- `autovacuum` tuning for tables with >1M rows
- `pg_repack` or `pg_squeeze` for online index rebuilds

---

## 5. Performance Projections — Score: 4/10

### 5.1 Top 10 Most Expensive Queries (Projected)

| # | Query | Tables Joined | Est. Rows at Scale | Risk |
|---|---|---|---|---|
| 1 | Dashboard — Programs list with budgets & progress | `programs` + `program_budgets` + `program_recipients` (COUNT) | 5K programs × 5 budgets × 50K recipients | HIGH |
| 2 | Order detail page | `orders` + `order_items` + `products` + `variants` + `addresses`(×2) + `payments` + `shipments` + `status_history` | 10K orders | MEDIUM — 8+ tables |
| 3 | Product catalog with filters | `products` + `categories` + `product_variants` + `product_images` + `product_reviews`(AVG) | 50K products × 3 variants × 3 images | HIGH |
| 4 | Recipient management for a program | `program_recipients` + `program_gifts` + `products` | 100K recipients × 10K gifts | HIGH |
| 5 | Full-text product search | `products` (tsvector query) | 50K products | MEDIUM — GIN index helps |
| 6 | Low stock report | `inventory` + `products` + `warehouses` | 50K products × 5 warehouses | MEDIUM |
| 7 | Billing report (monthly) | `invoices` + `orders` + `companies` + `order_items` | 30K invoices | MEDIUM |
| 8 | Audit trail for entity | `audit_logs` (entity + entity_id) | 10M+ rows at Year 1 | HIGH — needs BRIN |
| 9 | Notification inbox | `notifications` (user_id + is_read) | 500K notifications | MEDIUM |
| 10 | Employee store checkout | `brand_store_orders` + `brand_store_products` | 10K orders | HIGH — disconnected from inventory |

### 5.2 Diwali-Scale Performance Projections

**Scenario:** 10,000 orders, 100,000 recipients, single-day peak.

| Table | Rows | Est. Query Time | Issue |
|---|---|---|---|
| `audit_logs` | 500,000+ (50 per order × status changes) | >500ms for range queries | Missing BRIN index |
| `program_recipients` | 100,000 | >2s for JSONB filtering | Missing GIN index on gift_choice |
| `order_items` | 50,000 | <100ms for indexed queries | Acceptable |
| `inventory_transactions` | 200,000+ | >1s for product-level aggregation | Missing BRIN on created_at |
| `notifications` | 200,000 | <50ms with partial index | Acceptable |

### 5.3 Join Depth Analysis

The order detail query could join 10+ tables:
```
orders → order_items → products → product_variants
     → addresses (billing)
     → addresses (shipping)
     → payments
     → invoices
     → shipments → shipment_items → order_items
     → order_status_history
```

PostgreSQL's query planner can handle this, but with UUID joins and 10-way joins, expect query times of 50-200ms even with indexes. Consider:
- **GraphQL DataLoader** for N+1 prevention
- **Materialized views** for order detail snapshots
- **Read replicas** for reporting queries

### 5.4 JSONB Query Performance

`program_recipients.gift_choice->>'product_id' = 'some-uuid'` without a GIN index:
- 100K rows → sequential scan ~200ms per query
- With GIN index `idx_program_recipients_gift_choice ON program_recipients USING GIN(gift_choice jsonb_path_ops)` → <5ms

**Critical:** Add GIN indexes for all JSONB columns used in WHERE/JOIN clauses before launch.

### 5.5 Connection Pooling

PgBouncer configuration is mentioned but not specified. Recommended settings:

```ini
[databases]
uvacas = host=localhost port=5432 dbname=uvacas pool_size=25

[pgbouncer]
pool_mode = transaction
max_client_conn = 200
default_pool_size = 25
reserve_pool_size = 5
reserve_pool_timeout = 3
server_idle_timeout = 300
query_timeout = 30
```

With Prisma, transaction mode is essential (session mode breaks Prisma's connection handling).

---

## 6. Migration Strategy — Score: 3/10

### 6.1 Prisma Limitations

The schema relies on dozens of PostgreSQL-only features that Prisma migrations cannot manage natively:

| Feature | Used In | Prisma Support | Workaround Needed? |
|---|---|---|---|
| Partial indexes | 6+ indexes | ❌ Not supported | Manual SQL in migration files |
| Expression indexes (GIN on tsvector) | 3 indexes | ❌ Not supported | Manual SQL |
| Triggers | Audit, search, updated_at | ❌ Not supported | Manual SQL |
| Functions | audit_trigger, search_update | ❌ Not supported | Manual SQL |
| Native enums | 19 enums | ⚠️ Partial support | Prisma `@map` to native enum |
| CHECK constraints | 20+ constraints | ⚠️ Via `@@schema` constraint | Prisma `@@schema` or manual SQL |
| BRIN indexes | 0 (none defined) | ❌ Not supported | Manual SQL |
| GENERATED columns | 0 (should use) | ❌ Not supported | Manual SQL |
| Row-Level Security | 0 (should use) | ❌ Not supported | Manual SQL |

The document provides no workflow for how custom SQL in `migration.sql` files is tested, versioned, and rolled back alongside Prisma-generated migrations.

### 6.2 Zero-Downtime Migration

No strategy is documented. For production at Diwali scale with 10K orders/hour:
- Adding a NOT NULL column to `orders` requires a multi-step process: ADD COLUMN (nullable) → backfill → ALTER COLUMN SET NOT NULL
- Renaming a column requires `ALTER TABLE RENAME` → deploy new code → cleanup old references
- Adding a UNIQUE constraint on existing data requires validation pass first

**Recommendation:** Document an expand-contract pattern for all changes:
1. **Expand:** Add new column/table alongside old one
2. **Migrate:** Backfill data, dual-write
3. **Contract:** Remove old column/table in next deployment

### 6.3 Rollback Strategy

No rollback strategy is documented. For a Prisma migration failure in production:
- `prisma migrate deploy` is not idempotent for custom SQL migrations
- Failed triggers or function definitions can block the entire migration chain
- Partial migrations (some SQL succeeded, some failed) leave the schema in an undefined state

**Recommendation:** Every custom SQL migration must be wrapped in a transaction and reversible. Prisma's `--create-only` mode should be used for multi-step migrations with manual review between steps.

### 6.4 Data Backfill

No strategy for backfilling new columns. Example failure scenario:
- Add `orders.approved_by_id UUID NOT NULL` in a future sprint
- The migration adds the column, but all existing 10K orders now violate NOT NULL
- Without a backfill step in the migration, `prisma migrate deploy` fails

**Recommendation:** Every NOT NULL column addition must follow:
1. `ALTER TABLE orders ADD COLUMN approved_by_id UUID;` (nullable)
2. `UPDATE orders SET approved_by_id = placed_by_id WHERE approved_by_id IS NULL;` (backfill)
3. `ALTER TABLE orders ALTER COLUMN approved_by_id SET NOT NULL;`

### 6.5 Migration Testing

No mention of:
- Migration testing in staging environment
- `prisma migrate diff` for schema drift detection
- Integration tests that run migrations from scratch against a fresh database
- Golden file testing for custom SQL

---

## 7. Data Volume & Growth — Score: 2/10

### 7.1 Table Size Projections

The document provides NO projections. Estimated at Year 1, Year 3, Year 5 based on Diwali-scale (10K orders/month peak, 50K products):

| Table | Year 1 | Year 3 | Year 5 | Growth Rate |
|---|---|---|---|---|
| `audit_logs` | 5M rows / ~5 GB | 30M rows / ~30 GB | 80M rows / ~80 GB | 🔴 HIGHEST |
| `inventory_transactions` | 2M rows / ~1 GB | 12M rows / ~6 GB | 30M rows / ~15 GB | 🔴 HIGH |
| `order_status_history` | 500K rows / ~200 MB | 3M rows / ~1.2 GB | 8M rows / ~3.2 GB | MEDIUM |
| `notifications` | 2M rows / ~1.5 GB | 12M rows / ~9 GB | 30M rows / ~22 GB | 🔴 HIGH |
| `program_recipients` | 100K rows / ~100 MB | 1M rows / ~1 GB | 3M rows / ~3 GB | MEDIUM |
| `orders` | 25K rows / ~50 MB | 150K rows / ~300 MB | 500K rows / ~1 GB | MEDIUM |
| `products` | 5K rows / ~10 MB | 20K rows / ~40 MB | 50K rows / ~100 MB | LOW |
| `media` | 50K rows / ~50 MB | 300K rows / ~300 MB | 1M rows / ~1 GB | LOW |
| `users` | 5K rows / ~5 MB | 15K rows / ~15 MB | 30K rows / ~30 MB | LOW |
| **Total DB size** | **~8 GB** | **~48 GB** | **~125 GB** | |

**Key insight:** `audit_logs` and `inventory_transactions` will dominate storage from Year 1. These must be partitioned or aggressively archived.

### 7.2 Fastest-Growing Tables

1. `audit_logs` — 50-100x the row count of the business tables they audit
2. `inventory_transactions` — every stock movement creates a row
3. `notifications` — each order, program update, and system event generates notifications
4. `order_status_history` — 10-20 rows per order lifecycle

### 7.3 Archival Strategy

The only archival strategy is for `audit_logs` (90 days hot → 1 year warm → 7 years cold). Missing:

- **Orders archival:** After 1 year of delivery, orders move to read-only status. `orders`, `order_items`, `shipments`, `payments`, `invoices` should be archivable as a unit.
- **Program archival:** Completed programs older than 2 years could be archived.
- **Notification cleanup:** Notifications older than 6 months should be deleted.
- **Session cleanup:** Expired sessions should be cleaned daily via a cron job.

### 7.4 Table Partitioning

The document only partitions `audit_logs`. Additional partitioning recommendations:

| Table | Strategy | Benefit |
|---|---|---|
| `inventory_transactions` | RANGE on `created_at` (monthly) | Enables time-based pruning, faster range queries |
| `notifications` | RANGE on `created_at` (monthly) | Enables dropping old partitions |
| `audit_logs` | RANGE on `created_at` (monthly) | Currently has separate archive table — partition IN PLACE instead |
| `order_status_history` | RANGE on `created_at` (quarterly) | Prevents index bloat |

**Recommendation:** Use native PostgreSQL partitioning (declarative partitioning, PG 10+) on all log/event tables from DAY ONE. Adding partitioning to a table with 5M rows later requires a full table rebuild and downtime.

### 7.5 Storage Cost Projections

At AWS RDS gp3 pricing (~$0.08/GB/month for SSD):

| Year | DB Size | Monthly Storage Cost | Total Cost (12 months) |
|---|---|---|---|
| Year 1 | 10 GB (with indexes) | ~$0.80 | ~$10 |
| Year 3 | 60 GB | ~$4.80 | ~$58 |
| Year 5 | 150 GB | ~$12.00 | ~$144 |

These are insignificant. The REAL cost will be IOPS:
- `audit_logs` with 5M+ rows generates significant write IOPS
- Frequent REINDEX operations on UUID-indexed tables consume CPU and IOPS
- pg_repack for bloat management requires free disk space equal to table size

**Recommendation:** Provision provisioned IOPS (3000+) from day one for the production database.

---

## 8. Soft Deletes — Score: 6/10

### 8.1 Entity Coverage

| Entity | Soft Delete? | Correct? |
|---|---|---|
| `users` | ✅ Listed | ✅ |
| `companies` | ✅ Listed | ✅ |
| `products` | ✅ Listed | ✅ |
| `product_variants` | ✅ Listed | ✅ |
| `categories` | ✅ Listed | ✅ |
| `programs` | ✅ Listed | ✅ |
| `orders` | ✅ Listed | ✅ |
| `brand_stores` | ✅ Listed | ✅ |
| `blog_posts` | ✅ Listed | ✅ |
| `pages` | ✅ Listed | ✅ |
| `collections` | ❌ Not listed | ❌ Should be soft-deletable |
| `program_templates` | ❌ Not listed | ❌ Should be soft-deletable |
| `program_recipients` | ❌ Not listed | ⚠️ Acceptable — they cascade from programs |
| `product_reviews` | ❌ Not listed | ⚠️ Acceptable — hard delete with moderation |
| `media` | ❌ Hard delete | ⚠️ Justified — CDN lifecycle complexity |
| `sessions` | ❌ Hard delete | ✅ Transient data |
| `notifications` | ❌ Hard delete | ✅ Transient data |
| `brand_store_orders` | ❌ Not listed | ❌ Should match `orders` pattern |

### 8.2 Soft Delete Index Strategy

Partial indexes `WHERE deleted_at IS NULL` are defined for `users` and `products` only. Missing for:

- `categories` — `WHERE deleted_at IS NULL`
- `programs` — `WHERE deleted_at IS NULL`
- `orders` — `WHERE deleted_at IS NULL`
- `brand_stores` — `WHERE deleted_at IS NULL`
- `blog_posts` — `WHERE deleted_at IS NULL`
- `pages` — `WHERE deleted_at IS NULL`
- `product_variants` — `WHERE deleted_at IS NULL`

All application queries on soft-deletable tables should filter `WHERE deleted_at IS NULL` to use these partial indexes.

### 8.3 Soft Delete + UNIQUE Constraint Conflict (CRITICAL)

When a user is soft-deleted (`deleted_at IS NOT NULL`), their `email` remains in the UNIQUE constraint. No new user can register with that email. This applies to:

| Table | Unique Column | Impact |
|---|---|---|
| `users` | `email` | New user can't reuse deleted user's email |
| `companies` | `slug` | New company can't use deleted company's slug |
| `products` | `slug`, `sku` | New product can't reuse deleted product's slug/SKU |
| `product_variants` | `sku` | Same issue |
| `categories` | `slug` | Same issue |
| `collections` | `slug` | Same issue |
| `blog_posts` | `slug` | Same issue |

**Fix:** Use a unique index with `WHERE deleted_at IS NULL` instead of a plain UNIQUE constraint:

```sql
-- For users.email:
DROP INDEX uq_users_email;
CREATE UNIQUE INDEX uq_users_email_active ON users(email) WHERE deleted_at IS NULL;
```

This allows soft-deleted records to have duplicate natural keys. This change must be applied to ALL soft-deletable entities with UNIQUE constraints.

### 8.4 Soft Delete Cascading

The document does NOT discuss what happens to child records when a parent is soft-deleted:

- **Scenario:** Program is soft-deleted. What happens to `program_recipients`, `program_gifts`, `program_budgets`?
  - FK uses `ON DELETE CASCADE`, which triggers on HARD delete (actual row removal)
  - Soft delete does NOT trigger FK cascade — child rows remain with `deleted_at IS NULL`
  - Now the application sees orphaned recipients with no parent program

**Fix:** One of:
1. Application-level cascade: soft-delete all children in the same transaction
2. Trigger-based cascade: `CREATE OR REPLACE FUNCTION soft_delete_cascade()` that sets `deleted_at` on children
3. Accept orphans and filter in application (WHERE program EXISTS)

**Recommendation:** Option 1 (application-level in Prisma middleware).

### 8.5 Hard Delete Policy

No policy is defined for permanent removal of soft-deleted records. Without one:
- `deleted_at` columns accumulate indefinitely
- Partial indexes `WHERE deleted_at IS NULL` remain effective, but table bloat grows
- GDPR deletion requests cannot be fulfilled (right to erasure requires actual deletion)

**Recommendation:** Implement a quarterly cleanup job:
```sql
-- Permanently delete soft-deleted records older than 90 days
DELETE FROM users WHERE deleted_at IS NOT NULL AND deleted_at < now() - INTERVAL '90 days';
DELETE FROM products WHERE deleted_at IS NOT NULL AND deleted_at < now() - INTERVAL '90 days';
-- ... with cascade handling for dependent tables
```

For GDPR: implement a manual "hard delete" function that also anonymizes related data in orders/invoices.

---

## 9. Audit Logs — Score: 5/10

### 9.1 Scope — Are All Critical Changes Logged?

| Entity | Logged? | Assessment |
|---|---|---|
| User (email, role, etc.) | ✅ | |
| Company (name, GST, PAN) | ✅ | |
| CompanyMember (role, permissions) | ✅ | |
| Product (price, status) | ✅ | |
| ProductVariant (price, stock) | ✅ | |
| Program (status, budget) | ✅ | But missing budget CHANGES specifically |
| ProgramRecipient (status, tracking) | ✅ | |
| Order (status, financial) | ✅ | |
| Payment (status) | ✅ | |
| Invoice (status) | ✅ | |
| Shipment (status, tracking) | ✅ | |
| Inventory (quantity) | ✅ | |
| Integration (connection, credentials) | ✅ | Credentials should be MASKED |
| ApiKey (lifecycle) | ✅ | |
| Role/Permission (changes) | ✅ | |
| **Category changes** | ❌ NOT LOGGED | Missing from trigger list |
| **Collection changes** | ❌ NOT LOGGED | Missing |
| **Brand store changes** | ❌ NOT LOGGED | Missing |
| **Blog post changes** | ❌ NOT LOGGED | Content changes should be versioned |
| **Settings changes** | ❌ NOT LOGGED | Critical for debugging |
| **Login/logout events** | ❌ NOT LOGGED | `last_login_at` is updated but no audit trail |

### 9.2 Trigger Function Design Issues

**9.2.1 Sensitive Data Masking Not Implemented**
Section 9.4 defines a `sensitive_cols` array but the actual trigger function does NOT reference it:
```sql
-- The trigger compares ALL columns:
IF row_to_json(OLD)->>col IS DISTINCT FROM row_to_json(NEW)->>col THEN
```

This means `password_hash`, `credentials`, `gateway_response`, `token`, and `key` are all logged in plain text in the audit_logs.

**Fix:** Modify the trigger to skip sensitive columns:
```sql
FOR col IN
  SELECT column_name FROM information_schema.columns
  WHERE table_name = TG_TABLE_NAME
    AND column_name NOT IN ('updated_at', 'last_login_at', 'password_hash', 'credentials', 'gateway_response', 'token', 'key')
    AND is_updatable = 'YES'
LOOP
```

**9.2.2 Full Row Capture for CREATE Is Bloated**
```sql
jsonb_build_object('created', row_to_json(NEW)::jsonb),
```
For `products`, this stores the ENTIRE product row (20+ columns including description TEXT) in JSONB. For a 50K product catalog at creation, this is ~100MB of audit data.

**Fix:** Only log the fields that matter for CREATE, similar to the UPDATE diff approach, or exclude large TEXT/JSONB columns.

**9.2.3 row_to_json Type Casting Risks**
`row_to_json(OLD)` and `row_to_json(NEW)` cast ALL columns to JSON. For:
- `JSONB` columns — double-encoded (JSONB → text → JSON)
- Large `TEXT` columns (blog content, product description) — stored in full
- `TIMESTAMPTZ` columns — stored as ISO strings (acceptable)

**Fix:** Be selective about which columns are captured in CREATE events.

### 9.3 Table Size Projection

| Metric | Year 1 | Year 3 | Year 5 |
|---|---|---|---|
| Daily audit log entries | ~5,500 (150 orders × 20 changes + background) | ~33,000 | ~88,000 |
| Total rows | ~2M | ~12M | ~32M |
| Table size (with indexes) | ~3 GB | ~18 GB | ~48 GB |
| Index size (B-tree) | ~500 MB | ~3 GB | ~8 GB |

This is the largest table in the system. The current B-tree index on `created_at` alone will be ~800MB at Year 1.

**Fix:** Use BRIN index instead of B-tree for `created_at`:
```sql
CREATE INDEX idx_audit_logs_created_at_brin ON audit_logs USING BRIN(created_at)
  WITH (pages_per_range = 32);
```
BRIN index size: ~30MB instead of ~800MB.

### 9.4 Partitioning Plan

The document defines a separate `audit_logs_archive` table with partitioning, but:
1. The archive table is never populated — the cleanup job DELETES from `audit_logs`, it does not INSERT into `audit_logs_archive`
2. Partitioning the primary `audit_logs` table in-place is superior to having a separate archive table

**Fix:** Either:
- (a) Partition `audit_logs` directly by month (preferred):
```sql
CREATE TABLE audit_logs (
  ...columns...
) PARTITION BY RANGE (created_at);

CREATE TABLE audit_logs_2026_01 PARTITION OF audit_logs
  FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');
CREATE TABLE audit_logs_2026_02 PARTITION OF audit_logs
  FOR VALUES FROM ('2026-02-01') TO ('2026-03-01');
```
- (b) Or, if using archive table, add a job that MOVES rows:
```sql
WITH moved AS (
  DELETE FROM audit_logs WHERE created_at < now() - INTERVAL '90 days' RETURNING *
)
INSERT INTO audit_logs_archive SELECT * FROM moved;
```

### 9.5 Retention Policy

| Tier | Duration | Implementation | Status |
|---|---|---|---|
| Hot | 90 days | `audit_logs` (live table) | ✅ Defined |
| Warm | 1 year | `audit_logs_archive` (partitioned) | ⚠️ Migration job not implemented |
| Cold | 7 years | S3 export as JSON | ⚠️ Pipeline not implemented or specified |
| Destruction | After 7 years | Delete from S3 | ⚠️ Not implemented |

**Issue:** 7-year retention for ALL audit logs may violate "right to erasure" (GDPR) or "right to be forgotten" (India's DPDP Act). PII-containing log entries (user creation, profile updates) should have a shorter retention than financial audit logs.

**Recommendation:** Classify audit logs:
- **Financial audit** (orders, payments, invoices) → 7 years (legal requirement)
- **User activity** (login, profile changes) → 2 years
- **Product changes** → 3 years
- **System events** → 1 year

Store classification in a new `audit_logs.category` column for partition pruning.

### 9.6 Query Performance

The most common audit log queries:
1. "Show me all changes to order X" → `WHERE entity = 'orders' AND entity_id = ?` → ✅ Index exists
2. "Show me all actions by user Y in the last 30 days" → `WHERE user_id = ? AND created_at > ?` → ✅ Index exists
3. "Export all audit logs for date range" → `WHERE created_at BETWEEN ? AND ?` → ⚠️ B-tree on created_at is not ideal for range scans → Use BRIN

---

## 10. Security — Score: 4/10

### 10.1 Row-Level Security (RLS) — MISSING

This is a multi-tenant platform. Companies should NEVER see each other's data. Without RLS, every query MUST include `WHERE company_id = ?` at the application level. A single missing filter leaks data across tenants.

**Recommendation:** Implement RLS on all tenant-scoped tables:

```sql
-- Enable RLS on tenant tables
ALTER TABLE programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
-- ... (all tables with company_id)

-- Policy: users can only see their own company's records
CREATE POLICY tenant_isolation ON programs
  USING (company_id = current_setting('app.current_company_id')::UUID);

-- Super admins bypass policies
CREATE POLICY super_admin_access ON programs
  USING (current_setting('app.current_user_role') = 'SUPER_ADMIN');
```

This is a defense-in-depth measure. Even if a query misses `WHERE company_id = ?`, RLS prevents data leakage.

### 10.2 PII Protection — CRITICALLY MISSING

**All PII fields are stored in plain text:**

| Table | PII Fields | Risk |
|---|---|---|
| `users` | `email`, `phone`, `first_name`, `last_name` | Account takeover, phishing |
| `program_recipients` | `email`, `phone`, `first_name`, `last_name`, address fields | Entire gift list exposed |
| `addresses` | `line1`, `line2`, `pincode` | Physical address exposure |
| `companies` | `gst`, `pan` | Financial document fraud |
| `payments` | `gateway_response` | May contain card fingerprints |

**Recommendation:**
1. Encrypt PII at the column level using `pgcrypto`:
```sql
CREATE EXTENSION pgcrypto;

-- Store encrypted phone
ALTER TABLE users ADD COLUMN phone_encrypted BYTEA;
UPDATE users SET phone_encrypted = pgp_sym_encrypt(phone, current_setting('app.encryption_key'));
ALTER TABLE users DROP COLUMN phone;

-- Or use Prisma-level encryption with @Transformed field
```

2. Mask PII in application audit logs and API responses:
- Show only last 4 digits of phone in list views: `******6789`
- Mask email: `j***@example.com`
- Mask GST: `*****6789Z`

3. For `program_recipients.email` and `phone`, consider tokenization — store a one-way hash for deduplication and encrypted column for retrieval.

### 10.3 Database Connection Security

No TLS configuration documented:
- All connections from application to database should use TLS 1.3
- RDS requires `sslmode=require` or `sslmode=verify-full`
- Connection string must use the RDS certificate bundle for verification
- Internal connections (PgBouncer → PostgreSQL) should also use TLS

### 10.4 Least-Privilege Database Users

The document defines NO database user roles. Recommended minimum:

| User | Schema | Tables | Permissions | Purpose |
|---|---|---|---|---|
| `uvacas_app` | public | All | SELECT, INSERT, UPDATE, DELETE | Application runtime — NO DDL |
| `uvacas_migrator` | public | All | ALL | Migration execution — short-lived |
| `uvacas_readonly` | public | All | SELECT | Analytics, reporting |
| `uvacas_admin` | public, all system schemas | All | ALL | DBA operations, emergency |

**Migrations must NOT run as the application user.** Prisma migrations require DDL privileges that should not be available at runtime.

### 10.5 SQL Injection Prevention

Prisma's parameterized queries provide excellent SQL injection protection for Prisma-generated queries. However:
- Raw queries (`$queryRaw`, `$executeRaw`) bypass Prisma's protection
- The audit trigger uses dynamic SQL via `information_schema.columns` — safe because it reads column names, not user input
- Custom migration SQL files must be reviewed for injection vectors
- JSONB key injection: if user input is used as JSONB keys without validation, it could lead to query manipulation via `@>` and `?` operators

### 10.6 Additional Security Gaps

| Gap | Severity | Recommendation |
|---|---|---|
| No rate limiting at DB level | MEDIUM | Use `pg_readme` or application-level rate limiting on auth endpoints |
| No `updated_at` on `sessions` | LOW | Sessions should track last_used_at for idle timeout |
| Audit logs store IP without encryption | MEDIUM | IP addresses are PII in some jurisdictions (EU GDPR) |
| No database audit of schema changes | MEDIUM | Use `pgaudit` extension for DDL audit |
| `integrations.credentials` in JSONB | HIGH | Document has "encrypted" mentioned but no implementation — must use `pgcrypto` or Vault sidecar |

---

## 11. Specific Table-by-Table Review

### 11.1 `programs` — Score: 5/10

**Issues:**

1. **Status enum completeness:** `ProgramStatus` includes `PENDING_APPROVAL`, `APPROVED`, `ACTIVE`, `FULFILLING`, `COMPLETED`, `CANCELLED`, `ARCHIVED`. Missing:
   - `ON_HOLD` / `PAUSED` — for programs that need temporary suspension
   - `EXPIRED` — for programs past delivery_date that weren't completed
   - `AWAITING_PAYMENT` — for programs pending budget allocation

2. **Denormalized cache columns:** `recipient_count` and `spent_budget` are stored but have no trigger to maintain consistency. These WILL drift.

3. **Missing approval workflow fields:** No `approved_by_id`, `approved_at`, or `approval_notes`. The status goes to `APPROVED` but there's no record of who approved it or when.

4. **Budget validation:** `chk_programs_spent_budget` (`spent_budget <= total_budget`) is a CHECK constraint, but if `total_budget` is updated downward after budget has been spent, this constraint will break existing rows. ALTER TABLE will fail.

5. **Template relationship:** `program_templates` stores `config` as JSONB that duplicates the program schema. There's no way to see which programs were created from which template. Missing `programs.template_id FK → program_templates(id)`.

**Recommended schema changes:**
```sql
-- Add status values
ALTER TYPE ProgramStatus ADD VALUE 'ON_HOLD' BEFORE 'CANCELLED';
ALTER TYPE ProgramStatus ADD VALUE 'EXPIRED' BEFORE 'ARCHIVED';

-- Add approval fields
ALTER TABLE programs ADD COLUMN approved_by_id UUID FK → users(id);
ALTER TABLE programs ADD COLUMN approved_at TIMESTAMPTZ;
ALTER TABLE programs ADD COLUMN approval_notes TEXT;

-- Add template reference
ALTER TABLE programs ADD COLUMN template_id UUID FK → program_templates(id);

-- Replace CHECK constraint with application-level validation
ALTER TABLE programs DROP CONSTRAINT chk_programs_spent_budget;
```

### 11.2 `orders` — Score: 4/10

**Issues:**

1. **No CHECK on total integrity:** `CHECK (total = subtotal + tax + shipping - discount)` is missing. Financial records must have this.

2. **Discount tracking:** `discount DECIMAL(12,2)` has no FK to any coupon/promotion table. No traceability on what discount was applied or why.

3. **Payment status lifecycle:** `PaymentStatus` allows transitions like `PENDING → SUCCEEDED → PENDING`. No state machine validation at the DB level. A chargeback could revert a SUCCEEDED payment, but the invoice would still show PAID.

4. **Missing timestamps:** No `confirmed_at`, `cancelled_at`, `refunded_at` timestamps. Only `created_at` and `updated_at` exist. Status change timestamps must be derived from `order_status_history`.

5. **Order number serialization:** `order_number VARCHAR(50) UNIQUE` — what generates this? No sequence or pattern defined. Application-generated order numbers risk collision on concurrent order placement during Diwali peak.

**Recommended schema changes:**
```sql
-- Add financial integrity constraint
ALTER TABLE orders ADD CONSTRAINT chk_orders_total
  CHECK (total = subtotal + tax + shipping - discount AND total >= 0);

-- Add lifecycle timestamps
ALTER TABLE orders ADD COLUMN confirmed_at TIMESTAMPTZ;
ALTER TABLE orders ADD COLUMN cancelled_at TIMESTAMPTZ;
ALTER TABLE orders ADD COLUMN refunded_at TIMESTAMPTZ;

-- Order number sequence
CREATE SEQUENCE seq_order_number START 1000000;
ALTER TABLE orders ALTER COLUMN order_number 
  SET DEFAULT 'ORD-' || to_char(now(), 'YYYYMMDD') || '-' || nextval('seq_order_number')::TEXT;
```

### 11.3 `products` — Score: 6/10

**Issues:**

1. **Variant system handles 50+ options poorly:** The `product_variants` schema uses a flat `name` column. For a product with 3 color × 5 size × 4 material = 60 variants, there are 60 rows with names like "Red / Large / Cotton". There's no way to query "find all variants with color=Red" without LIKE matching on `name`.

   **Fix:** Add a `variant_options` or `variant_attributes` table:
   ```sql
   CREATE TABLE variant_attributes (
     id UUID PK,
     product_id UUID FK → products(id),
     variant_id UUID FK → product_variants(id),
     attribute_name VARCHAR(100),  -- 'color', 'size', 'material'
     attribute_value VARCHAR(255)  -- 'Red', 'Large', 'Cotton'
   );
   ```

   Or use JSONB on `product_variants`:
   ```sql
   ALTER TABLE product_variants ADD COLUMN attributes JSONB DEFAULT '{}';
   -- {"color": "Red", "size": "Large", "material": "Cotton"}
   CREATE INDEX idx_product_variants_attributes ON product_variants USING GIN(attributes);
   ```

2. **Missing `has_variants` flag:** The application cannot distinguish between a product with one variant (no meaningful variation) and a product with multiple variants (color/size options). Add `products.has_variants BOOLEAN NOT NULL DEFAULT FALSE`.

3. **No inventory aggregation:** There's no way to query "total stock of product X across all variants/warehouses" without summing `inventory.quantity` for all variant+warehouse combinations. Add a computed or materialized view:
   ```sql
   CREATE VIEW product_stock_summary AS
   SELECT p.id, p.name, p.sku, SUM(i.quantity) as total_stock
   FROM products p
   LEFT JOIN inventory i ON i.product_id = p.id
   GROUP BY p.id, p.name, p.sku;
   ```

4. **Tags as JSONB without GIN index:** `products.tags` is JSONB array `["corporate", "diwali", "premium"]`. If search by tag is needed (`WHERE tags @> '["diwali"]'`), there's no GIN index.

5. **Missing SEO-friendly URL:** Products have `slug` for URLs but no `canonical_url` like blog_posts have.

### 11.4 `program_recipients` (Recipient) — Score: 5/10

**Issues:**

1. **PII concentration:** This table contains `first_name`, `last_name`, `email`, `phone`, `address_line1`, `address_line2`, `city`, `state`, `pincode`. This is the most PII-dense table in the schema — it's a complete personal profile for every gift recipient. No encryption, no masking, no access audit beyond standard audit logs.

2. **Email format validation:** No CHECK constraint on `email` format (the `users` table has one).

3. **Missing delivery preference fields:** No `delivery_instructions`, `preferred_time_slot`, `alternative_phone`, `is_gift_wrapped` fields.

4. **Missing consent fields:** No `consent_sms`, `consent_email`, `consent_whatsapp` fields. Sending gifts requires recipient contact consent.

5. **Missing deduplication:** No UNIQUE constraint on `(program_id, email)` — same recipient can be added to the same program multiple times. This creates duplicate gifts, double-spend, and confused recipients.

6. **Missing GIN index on `gift_choice`:** Queries like "find all recipients who chose product X" will scan the entire table.

**Recommended schema changes:**
```sql
-- Prevent duplicate recipients in the same program
CREATE UNIQUE INDEX uq_program_recipients_email ON program_recipients(program_id, email)
  WHERE status != 'CANCELLED';

-- Add delivery preferences
ALTER TABLE program_recipients ADD COLUMN delivery_instructions TEXT;
ALTER TABLE program_recipients ADD COLUMN alternative_phone VARCHAR(20);
ALTER TABLE program_recipients ADD COLUMN is_gift_wrapped BOOLEAN NOT NULL DEFAULT TRUE;

-- Add consent tracking
ALTER TABLE program_recipients ADD COLUMN consent_sms BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE program_recipients ADD COLUMN consent_email BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE program_recipients ADD COLUMN consent_whatsapp BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE program_recipients ADD COLUMN consent_at TIMESTAMPTZ;

-- Add email format validation
ALTER TABLE program_recipients ADD CONSTRAINT chk_program_recipients_email
  CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');

-- Add GIN index for gift_choice queries
CREATE INDEX idx_program_recipients_gift_choice
  ON program_recipients USING GIN(gift_choice jsonb_path_ops);
```

### 11.5 `inventory` — Score: 3/10

**Issues:**

1. **Available quantity race condition (CRITICAL):** `available_quantity` is a stored column with CHECK `available_quantity = quantity - reserved_quantity`. Two concurrent transactions can each satisfy the CHECK at their snapshot isolation level but produce incorrect final state. Example:

   ```
   T1: INSERT (qty=10, reserved=0, available=10)  -- OK
   T2: INSERT (qty=10, reserved=0, available=10)  -- OK at REPEATABLE READ
   T1: UPDATE SET reserved=5 → available=5  -- OK
   T2: UPDATE SET reserved=5 → available=5  -- OK
   -- Final: quantity=10, reserved=5 (T1's) + 5 (T2's) = 10, available=5
   -- Should be: quantity=10, reserved=10, available=0
   ```

   At SERIALIZABLE isolation, this would cause a serialization failure that must be retried. At READ COMMITTED (default), the CHECK constraint would NOT prevent this because each update reads its own snapshot.

   **Fix:** Remove `available_quantity` column entirely. Use a GENERATED column or compute at query time. Use `SELECT ... FOR UPDATE` on inventory rows before reservation.

2. **Null variant de-duplication bug:** UNIQUE constraint allows duplicate `(product_id, NULL, warehouse_id)` rows (see Section 2.1.2).

3. **Missing low_stock_threshold update history:** When `low_stock_threshold` changes, past inventory data's meaning is lost. But this is minor.

4. **No inventory reservation TTL:** Reserved inventory has no expiration. If an order is abandoned mid-checkout, inventory remains reserved indefinitely. Need `reserved_at` and a cron job to release reservations older than 30 minutes.

**Recommended schema changes:**
```sql
-- Step 1: Remove dangerous CHECK constraint
ALTER TABLE inventory DROP CONSTRAINT chk_inventory_available;

-- Step 2: Either make it a GENERATED column (PG 12+)
ALTER TABLE inventory ADD COLUMN available_quantity_generated 
  GENERATED ALWAYS AS (quantity - reserved_quantity) STORED;

-- Step 3: Or remove the column entirely and use a view
ALTER TABLE inventory DROP COLUMN available_quantity;
CREATE VIEW inventory_with_available AS
  SELECT *, (quantity - reserved_quantity) AS available_quantity
  FROM inventory;

-- Step 4: Fix NULL variant de-duplication
DROP INDEX IF EXISTS uq_inventory_product_variant_warehouse CASCADE;
CREATE UNIQUE INDEX uq_inventory_product_warehouse 
  ON inventory(product_id, warehouse_id) WHERE variant_id IS NULL;
CREATE UNIQUE INDEX uq_inventory_product_variant_warehouse
  ON inventory(product_id, variant_id, warehouse_id) WHERE variant_id IS NOT NULL;

-- Step 5: Add reservation timestamp and TTL
ALTER TABLE inventory ADD COLUMN reserved_at TIMESTAMPTZ;
ALTER TABLE inventory ADD COLUMN reservation_expires_at TIMESTAMPTZ;
```

### 11.6 `audit_logs` — Score: 4/10

Already covered extensively in Section 9. Key additional issues:

1. **No partition on `audit_logs` itself:** The separate archive table approach adds complexity. Partition in-place.
2. **IP address and user_agent as PII:** Must be pseudonymized or have shorter retention than other audit data.
3. **No index on `action` column:** Querying "all DELETE actions" requires full scan.
4. **Trigger fires for EVERY column change on EVERY update:** Updating `last_login_at` on user login fires the audit trigger, generates a diff, and writes to audit_logs. This will create 10,000+ audit entries per day just from user logins.
5. **Trigger uses `row_to_json` for each column comparison:** This is inefficient. A better approach is to use the `hstore` extension or `OLD` vs `NEW` direct column access.

### 11.7 `brand_store_orders` — Score: 2/10

Already covered. This table needs a fundamental redesign.

**Issues (recap):**
- No relationship to central `orders` table
- No payment tracking
- No fulfillment pipeline
- No inventory deduction
- Duplicates order numbering logic
- Employee ordering bypasses all financial controls

**Recommended redesign:**
```sql
-- Option A: Add relationship to existing orders table
ALTER TABLE brand_store_orders ADD COLUMN order_id UUID FK → orders(id);
-- Then create orders + order_items when a brand store order is placed

-- Option B: Merge into orders with a discriminator
ALTER TABLE orders ADD COLUMN brand_store_id UUID FK → brand_stores(id);
ALTER TABLE orders ADD COLUMN employee_id UUID FK → company_members(id);
-- This makes brand_store_orders redundant
```

### 11.8 `addresses` — Score: 5/10

**Issues:**

1. **No ownership context:** As discussed in Section 1.1.5, orphaned addresses accumulate.
2. **Pincode validation too loose:** `CHECK (pincode ~* '^[0-9]{5,10}$')` — Indian pincodes are exactly 6 digits. This allows 5-digit or 10-digit inputs that will fail at the courier API.
3. **Missing `is_geocoded` flag:** `lat` and `lng` can be NULL but there's no flag indicating whether geocoding was attempted or succeeded.
4. **Missing `delivery_instructions`:** For warehouse addresses, delivery instructions are useful.
5. **Missing `contact_phone`:** Each address could have a specific contact number (different from the entity's primary phone).

**Recommended fixes:**
```sql
-- Stricter pincode validation (India)
ALTER TABLE addresses DROP CONSTRAINT chk_addresses_pincode;
ALTER TABLE addresses ADD CONSTRAINT chk_addresses_pincode 
  CHECK (pincode ~* '^[0-9]{6}$');

-- Add geocoding status
ALTER TABLE addresses ADD COLUMN is_geocoded BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE addresses ADD COLUMN geocode_attempted_at TIMESTAMPTZ;

-- Add contact info
ALTER TABLE addresses ADD COLUMN contact_person VARCHAR(255);
ALTER TABLE addresses ADD COLUMN contact_phone VARCHAR(20);
ALTER TABLE addresses ADD COLUMN delivery_instructions TEXT;
```

### 11.9 `media` — Score: 4/10

**Issues:**

1. **Duplicate columns:** `alt` and `alt_text` (see Section 1.1.4).
2. **No FK to `media_folders`:** Folder organization is freetext string path (see Section 1.1.3).
3. **No file hash:** No `md5_hash` or `sha256` for file deduplication. Same image uploaded twice = two DB records + two S3 objects.
4. **Missing `is_deleted` flag:** Media is hard-deleted (Section 10.2), but CDN invalidation is best-effort. A soft-delete approach with GC would be safer.
5. **No `thumbnail_url`:** The admin media library generates thumbnails but there's no column for the thumbnail CDN URL.
6. **No `created_by_id` is NOT NULL:** `uploaded_by_id` is nullable. Should be NOT NULL for audit.

**Recommended fixes:**
```sql
-- Remove duplicate
ALTER TABLE media DROP COLUMN alt_text;

-- Add folder FK (if keeping media_folders)
ALTER TABLE media ADD COLUMN folder_id UUID FK → media_folders(id);

-- Add file hash for dedup
ALTER TABLE media ADD COLUMN content_hash VARCHAR(64);  -- SHA-256

-- Add thumbnail URL
ALTER TABLE media ADD COLUMN thumbnail_url VARCHAR(500);

-- Make uploader required
ALTER TABLE media ALTER COLUMN uploaded_by_id SET NOT NULL;
```

### 11.10 `company_members` — Score: 6/10

**Issues:**

1. **Permissions JSONB has no referential integrity:** `permissions` stores an array of permission slugs like `["orders.create", "orders.view"]`. There is no FK to the `permissions` table. A typo like `"orders.creat"` will be silently ignored and the user will mysteriously lack permissions.

   **Fix:** This is difficult to enforce at the DB level with JSONB. Either:
   - (a) Normalize into a `company_member_permissions` junction table (recommended for audit compliance)
   - (b) Add an application-level validation that checks permission slugs against the `permissions` table before saving

2. **Missing `joined_at`:** No timestamp for when the user joined the company. Only `created_at` exists.

3. **Missing `invited_by_id`:** No record of who invited/added this member.

4. **Deletion cascade concern:** `ON DELETE CASCADE` on `user_id` means deleting a user cascades to company_members. But what about their orders (`placed_by_id` uses RESTRICT), programs (`created_by_id` uses RESTRICT), etc.? The user cannot be deleted while they have orders, but company_members would already be gone.

**Recommended fixes:**
```sql
ALTER TABLE company_members ADD COLUMN joined_at TIMESTAMPTZ;
ALTER TABLE company_members ADD COLUMN invited_by_id UUID FK → users(id);
```

---

## 12. Specific Recommendations

### 12.1 Top 10 Schema Changes Required Before Implementation

| Priority | Change | Impact | Effort |
|---|---|---|---|
| **P0** | Fix `inventory.available_quantity` — replace CHECK with GENERATED column or remove | Prevents data corruption under concurrent access | 1 day |
| **P0** | Fix `idx_inventory_warehouse_available` — partial index with column reference is invalid | Prevents migration failure | 0.5 day |
| **P0** | Fix `idx_sessions_active` — volatile `now()` in partial index | Prevents silent auth failures | 0.5 day |
| **P0** | Fix NULL de-duplication in `inventory(variant_id)` | Prevents silent over-selling | 0.5 day |
| **P1** | Add `order_id FK` to `brand_store_orders` or merge into `orders` | Closes critical ER gap | 2 days |
| **P1** | Replace UNIQUE constraints with partial unique indexes (`WHERE deleted_at IS NULL`) on all soft-deletable entities | Prevents re-registration conflict | 1 day |
| **P1** | Add financial integrity CHECK constraints (`orders.total`, `order_items.total_price`) | Prevents silent financial bugs | 1 day |
| **P1** | Implement RLS on all tenant-scoped tables | Prevents cross-tenant data leaks | 3 days |
| **P2** | Partition `audit_logs` in-place by month (not separate archive table) | Prevents Year 1 performance cliff | 2 days |
| **P2** | Add BRIN index on `audit_logs(created_at)` and other append-heavy tables | Reduces index size by 95% | 0.5 day |

### 12.2 Performance Optimization Recommendations

| # | Optimization | Tables Affected | Est. Improvement |
|---|---|---|---|
| 1 | Add GIN index on `program_recipients.gift_choice` | 100K recipients | 40x faster gift-choice queries |
| 2 | Replace B-tree with BRIN on `audit_logs(created_at)` | Audit logs | 20x smaller index, faster range scans |
| 3 | Add composite index `order_status_history(order_id, created_at DESC)` | Status history | 10x faster status lookup |
| 4 | Add covering indexes for dashboard queries | orders, programs | 3-5x faster dashboard |
| 5 | Use UUID v7 for high-volume tables | audit_logs, inventory_transactions | Reduces index bloat by 60% |
| 6 | Add `GIN(jsonb_path_ops)` on JSONB fields used in WHERE | program_recipients, order_items | 20-50x faster JSONB filtering |
| 7 | Materialized view for order detail | orders + 8 joined tables | 100x faster order detail queries |
| 8 | Connection pooling config | All | Prevents connection exhaustion at Diwali peak |
| 9 | READ COMMITTED → REPEATABLE READ for inventory transactions | inventory | Prevents overselling (trade-off: more serialization errors) |
| 10 | pg_repack scheduled monthly | UUID PK tables | Prevents index bloat from random UUID inserts |

### 12.3 Migration Ordering (Dependency-Based)

Tables must be created in this order due to FK dependencies:

**Phase 1: Foundation (no dependencies)**
1. `addresses` (no FKs — but referenced by everything)
2. `permissions`, `roles`, `settings` (standalone system tables)
3. `media_folders` (self-referencing FK)
4. `blog_categories` (standalone)

**Phase 2: Core Business**
5. `users` (foundation entity)
6. `companies` (FK → addresses)
7. `company_members` (FK → users, companies)
8. `media` (FK → users)

**Phase 3: Product Catalog**
9. `categories` (self-referencing FK)
10. `products` (FK → categories)
11. `product_variants` (FK → products)
12. `product_images` (FK → products)
13. `product_customizations` (FK → products)
14. `product_reviews` (FK → products, users, companies)
15. `collections` (standalone)
16. `collection_products` (FK → collections, products)

**Phase 4: Programs**
17. `program_templates` (FK → companies)
18. `programs` (FK → companies, users)
19. `program_recipients` (FK → programs)
20. `program_gifts` (FK → programs, products, product_variants)
21. `program_budgets` (FK → programs)

**Phase 5: Orders**
22. `orders` (FK → companies, programs, users, addresses ×2)
23. `order_items` (FK → orders, products, product_variants)
24. `order_status_history` (FK → orders, users)
25. `payments` (FK → orders)
26. `invoices` (FK → orders)

**Phase 6: Fulfillment**
27. `warehouses` (FK → addresses)
28. `inventory` (FK → products, product_variants, warehouses)
29. `inventory_transactions` (FK → products, product_variants, warehouses, users)
30. `shipments` (FK → orders, addresses)
31. `shipment_items` (FK → shipments, order_items)
32. `shipment_status_history` (FK → shipments)

**Phase 7: Brand Stores**
33. `brand_stores` (FK → companies)
34. `brand_store_products` (FK → brand_stores, products)
35. `brand_store_orders` (FK → brand_stores, company_members)

**Phase 8: Content**
36. `blog_posts` (FK → users, blog_categories)
37. `pages`, `testimonials`, `faqs`, `case_studies` (standalone content)
38. `redirects`, `meta`, `schema` (standalone SEO)

**Phase 9: System**
39. `sessions` (FK → users)
40. `api_keys` (FK → companies)
41. `integrations` (FK → companies)
42. `notifications` (FK → users)
43. `audit_logs` (FK → users, companies — should be created early but depends on all entities for the trigger)

**Migration sequence caution:** `audit_logs` should be one of the FIRST tables created (for audit from day one), even though the audit trigger references other tables. Create the table first, attach triggers as each table is created.

---

## Appendix A: Enum Completeness Review

| Enum | Values Missing | Severity |
|---|---|---|
| `UserRole` | `COMPANY_OWNER` (above CLIENT_ADMIN for ownership without super admin) | LOW |
| `ProgramStatus` | `ON_HOLD`, `EXPIRED` | MEDIUM |
| `ProgramOccasion` | `MILAD`, `HOUSEWARMING`, `PROMOTION`, `RETIREMENT` | LOW |
| `PaymentStatus` | `AWAITING_CONFIRMATION` (for bank transfers) | MEDIUM |
| `ShipmentStatus` | `BOOKED`, `MANIFESTED`, `RTO_INITIATED`, `RTO_DELIVERED`, `LOST` | MEDIUM |
| `InventoryTransactionType` | `PICKING` (for pick-pack operations) | LOW |
| `IntegrationProvider` | `ZAPIER`, `MAKE` (webhook integrations), `SHOPIFY`, `WOOCOMMERCE` | LOW |
| `AddressType` | `PICKUP`, `RETURN` | LOW |
| `BudgetCategory` | `DISCOUNT`, `GIFT_WRAPPING`, `CONTINGENCY` (already present) | LOW |
| `CompanySize` | Missing: `STARTUP` (2-10), very similar to MICRO | LOW |
| Missing enum: `DeliveryFailureReason` | No enum for tracking WHY a delivery failed | MEDIUM |

---

## Appendix B: Prisma-Specific Issues

| Issue | Impact | Workaround |
|---|---|---|
| Prisma does not support partial indexes | All partial indexes must be maintained as raw SQL | Use `prisma migrate --create-only` + manual SQL editing |
| Prisma does not support expression indexes | Full-text search GIN indexes must be raw SQL | Same as above |
| Prisma does not support triggers | Audit, search_tsv, and updated_at triggers must be raw SQL | Create in `migration.sql`, test separately |
| Prisma does not support functions | All PL/pgSQL functions must be raw SQL | Same as above |
| Prisma native enum mapping requires exact name match | Enums must be created before Prisma migration runs | Create enums in a bootstrap migration |
| Prisma schema validation may break on complex CHECK constraints | `@@schema` constraints supported but limited | Use raw SQL for complex CHECK constraints |
| Prisma migration history conflicts in team dev | Multiple developers running `prisma migrate dev` in parallel can conflict | Use one migration database per developer or shadow database |
| Prisma does not support `GENERATED ALWAYS AS` columns | Inventory available_quantity fix requires raw SQL | Create view or use application-level computation |

---

## Appendix C: Schema Checklist — Pre-Implementation

- [ ] All P0 fixes from Section 12.1 applied
- [ ] BRIN indexes on append-heavy tables added
- [ ] GIN indexes on queryable JSONB fields added
- [ ] Partial unique indexes (`WHERE deleted_at IS NULL`) replace UNIQUE constraints
- [ ] Financial CHECK constraints on orders, order_items, invoices, payments
- [ ] RLS policies written and tested for all tenant-scoped tables
- [ ] PII encryption strategy finalized (column-level `pgcrypto` vs application-level)
- [ ] Migrations documented with expand-contract pattern for zero-downtime
- [ ] Audit trigger tested for all entity types listed in Section 9.1
- [ ] Audit trigger excludes sensitive columns (Section 9.2.1)
- [ ] `audit_logs` partitioned by month from day one
- [ ] `brand_store_orders` refactored to use central `orders` pipeline
- [ ] `media.alt_text` removed (duplicate of `media.alt`)
- [ ] `media` either linked to `media_folders` via FK, or `media_folders` removed
- [ ] `product_images.media_id` FK added
- [ ] `inventory` null variant de-duplication fixed
- [ ] Sequence or generator for `order_number` and `invoice_number` defined
- [ ] Soft-delete hard-cleanup policy documented in runbook
- [ ] PgBouncer configuration finalized

---

*Audit prepared by Database Architecture Review. Based on schema documentation in Book 07: Database Architecture (49 tables, PostgreSQL 16 + Prisma ORM).*
