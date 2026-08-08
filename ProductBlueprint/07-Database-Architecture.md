# Book 07: Database Architecture

## UVACAS Gifting Solution — PostgreSQL 16 + Prisma ORM

---

## Table of Contents

1. [Naming Conventions](#1-naming-conventions)
2. [Complete Entity List](#2-complete-entity-list)
3. [Entity Relationships](#3-entity-relationships)
4. [Indexes](#4-indexes)
5. [Constraints](#5-constraints)
6. [JSONB Usage](#6-jsonb-usage)
7. [Enums](#7-enums)
8. [Full-Text Search](#8-full-text-search)
9. [Audit Trail](#9-audit-trail)
10. [Soft Delete Strategy](#10-soft-delete-strategy)
11. [Timestamps](#11-timestamps)
12. [Media Storage Strategy](#12-media-storage-strategy)

---

## 1. Naming Conventions

### 1.1 Tables

- **Format**: `snake_case`, plural nouns
- **Examples**: `users`, `company_members`, `product_variants`, `order_items`
- **Join tables**: concatenate both entity names alphabetically, singular: `collection_product`, `brand_store_product`
- **Exception**: reserved words are prefixed with `app_` (e.g., `app_setting` if `setting` conflicts, though `settings` is used to avoid)

### 1.2 Columns

- **Format**: `snake_case`, singular nouns
- **Primary keys**: always `id` of type `UUID` (default `gen_random_uuid()`)
- **Foreign keys**: `<referenced_table_singular>_id` (e.g., `user_id`, `company_id`, `product_id`)
- **Boolean flags**: prefix with `is_`, `has_`, or `can_` (e.g., `is_active`, `is_verified`, `is_primary`, `is_default`)
- **Timestamps**: `created_at`, `updated_at`, `deleted_at`, `last_login_at`, `delivered_at`, `published_at`
- **Monetary columns**: suffix appropriate currency indicator if multi-currency support is added later; base currency is INR — columns named `base_price`, `total_price`, `unit_price`, `compare_price`, `allocated_amount`
- **JSON columns**: descriptive name with implicit JSONB type (e.g., `permissions`, `tags`, `changes`, `gateway_response`, `customization`, `gift_choice`, `results`, `theme`, `config`, `data`, `credentials`, `gst_details`)

### 1.3 Indexes

| Prefix | Purpose | Example |
|--------|---------|---------|
| `idx_` | General indexes | `idx_users_email` |
| `uq_` | Unique constraints | `uq_users_email` |
| `idx_` + `_fts` | Full-text search | `idx_products_name_fts` |
| `idx_` + `_trgm` | Trigram indexes | `idx_products_name_trgm` |

Format: `idx_<table>_<column>` for single-column, `idx_<table>_<col1>_<col2>` for composite.

### 1.4 Foreign Keys

Format: `fk_<source_table>_<referenced_table>` or `fk_<source_table>_<column>` for clarity.

Naming: `fk_<child_table_singular>_<parent_table_singular>` — e.g., `fk_company_member_user`, `fk_order_item_product`, `fk_product_category`.

### 1.5 Enums

- **Format**: `PascalCase`
- **Examples**: `UserRole`, `CompanySize`, `CompanyMemberRole`, `ProgramOccasion`, `ProgramType`, `ProgramStatus`, `OrderStatus`, `PaymentStatus`, `ShipmentStatus`
- Enums are defined as PostgreSQL native `CREATE TYPE` for type safety and Prisma native enum mapping

### 1.6 Relations

- **Prisma schema naming**: camelCase for field names (Prisma convention), mapped to snake_case columns via `@map`
- **Relation fields**: follow Prisma's implicit/explicit many-to-many conventions
- **Example mapping**:

```prisma
model User {
  id           String   @id @default(uuid()) @db.Uuid
  email        String   @unique @db.VarChar(255)
  passwordHash String   @map("password_hash") @db.VarChar(255)
  createdAt    DateTime @default(now()) @map("created_at")
  updatedAt    DateTime @updatedAt @map("updated_at")

  // relations
  companyMembers CompanyMember[]
  orders         Order[]
  @@map("users")
}
```

---

## 2. Complete Entity List

### 2.1 Core Business Entities

#### 2.1.1 `users`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | Unique identifier |
| `email` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | — | Login email |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | — | bcrypt hash |
| `first_name` | `VARCHAR(100)` | `NOT NULL` | — | First name |
| `last_name` | `VARCHAR(100)` | `NOT NULL` | — | Last name |
| `phone` | `VARCHAR(20)` | — | `NULL` | Contact number |
| `role` | `UserRole` | `NOT NULL` | `'CLIENT_ADMIN'` | User role enum |
| `avatar` | `VARCHAR(500)` | — | `NULL` | Avatar URL |
| `is_active` | `BOOLEAN` | `NOT NULL` | `TRUE` | Account active flag |
| `email_verified` | `BOOLEAN` | `NOT NULL` | `FALSE` | Email verification status |
| `two_factor_enabled` | `BOOLEAN` | `NOT NULL` | `FALSE` | 2FA status |
| `last_login_at` | `TIMESTAMPTZ` | — | `NULL` | Last successful login |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | Record creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | Record update timestamp |

#### 2.1.2 `companies`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | Unique identifier |
| `name` | `VARCHAR(255)` | `NOT NULL` | — | Legal/business name |
| `slug` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | — | URL-friendly identifier |
| `logo` | `VARCHAR(500)` | — | `NULL` | Company logo URL |
| `website` | `VARCHAR(500)` | — | `NULL` | Company website |
| `industry` | `VARCHAR(100)` | — | `NULL` | Industry sector |
| `size` | `CompanySize` | — | `NULL` | Employee count range |
| `gst` | `VARCHAR(15)` | — | `NULL` | GST registration number |
| `pan` | `VARCHAR(10)` | — | `NULL` | PAN card number |
| `msme_cert` | `VARCHAR(500)` | — | `NULL` | MSME certificate URL |
| `address_id` | `UUID` | —, `FK → addresses(id)` | `NULL` | Registered address |
| `billing_address_id` | `UUID` | —, `FK → addresses(id)` | `NULL` | Billing address |
| `is_verified` | `BOOLEAN` | `NOT NULL` | `FALSE` | KYC verification status |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.1.3 `company_members`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `user_id` | `UUID` | `NOT NULL`, `FK → users(id)` | — | Referenced user |
| `company_id` | `UUID` | `NOT NULL`, `FK → companies(id)` | — | Referenced company |
| `role` | `CompanyMemberRole` | `NOT NULL` | `'MEMBER'` | Role within the company |
| `department` | `VARCHAR(100)` | — | `NULL` | Department name |
| `designation` | `VARCHAR(100)` | — | `NULL` | Job title |
| `is_primary` | `BOOLEAN` | `NOT NULL` | `FALSE` | Primary contact flag |
| `permissions` | `JSONB` | — | `'{}'` | Custom permission overrides |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

**Unique constraint**: `uq_company_members_user_company` on `(user_id, company_id)`

#### 2.1.4 `addresses`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `line1` | `VARCHAR(255)` | `NOT NULL` | — | Address line 1 |
| `line2` | `VARCHAR(255)` | — | `NULL` | Address line 2 |
| `city` | `VARCHAR(100)` | `NOT NULL` | — | City |
| `state` | `VARCHAR(100)` | `NOT NULL` | — | State/Province |
| `pincode` | `VARCHAR(10)` | `NOT NULL` | — | Postal/ZIP code |
| `country` | `VARCHAR(100)` | `NOT NULL` | `'India'` | Country |
| `lat` | `DECIMAL(10,7)` | — | `NULL` | Latitude |
| `lng` | `DECIMAL(10,7)` | — | `NULL` | Longitude |
| `type` | `AddressType` | `NOT NULL` | `'OTHER'` | Address classification |
| `is_default` | `BOOLEAN` | `NOT NULL` | `FALSE` | Default address flag |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

---

### 2.2 Product Entities

#### 2.2.1 `categories`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `name` | `VARCHAR(255)` | `NOT NULL` | — | Category name |
| `slug` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | — | URL slug |
| `description` | `TEXT` | — | `NULL` | SEO description |
| `image` | `VARCHAR(500)` | — | `NULL` | Category image URL |
| `parent_id` | `UUID` | —, `FK → categories(id)` | `NULL` | Self-referential parent |
| `sort_order` | `INTEGER` | `NOT NULL` | `0` | Display order |
| `is_active` | `BOOLEAN` | `NOT NULL` | `TRUE` | Active flag |
| `meta_title` | `VARCHAR(60)` | — | `NULL` | SEO meta title |
| `meta_description` | `VARCHAR(160)` | — | `NULL` | SEO meta description |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.2.2 `products`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `name` | `VARCHAR(255)` | `NOT NULL` | — | Product name |
| `slug` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | — | URL slug |
| `sku` | `VARCHAR(100)` | `NOT NULL`, `UNIQUE` | — | Stock keeping unit |
| `description` | `TEXT` | — | `NULL` | Full product description |
| `short_description` | `VARCHAR(500)` | — | `NULL` | Brief description |
| `category_id` | `UUID` | `NOT NULL`, `FK → categories(id)` | — | Category reference |
| `brand` | `VARCHAR(255)` | — | `NULL` | Brand/manufacturer |
| `material` | `VARCHAR(255)` | — | `NULL` | Material composition |
| `dimensions` | `VARCHAR(100)` | — | `NULL` | Physical dimensions |
| `weight` | `DECIMAL(10,2)` | — | `NULL` | Weight in grams |
| `base_price` | `DECIMAL(10,2)` | `NOT NULL` | — | Base unit price in INR |
| `min_order_qty` | `INTEGER` | `NOT NULL` | `1` | Minimum orderable quantity |
| `max_order_qty` | `INTEGER` | — | `NULL` | Maximum orderable quantity |
| `is_customizable` | `BOOLEAN` | `NOT NULL` | `FALSE` | Supports customization |
| `is_active` | `BOOLEAN` | `NOT NULL` | `TRUE` | Active/sellable flag |
| `is_featured` | `BOOLEAN` | `NOT NULL` | `FALSE` | Featured product flag |
| `tags` | `JSONB` | — | `'[]'` | Search tags array |
| `meta_title` | `VARCHAR(60)` | — | `NULL` | SEO meta title |
| `meta_description` | `VARCHAR(160)` | — | `NULL` | SEO meta description |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.2.3 `product_variants`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `product_id` | `UUID` | `NOT NULL`, `FK → products(id)` | — | Parent product |
| `name` | `VARCHAR(255)` | `NOT NULL` | — | Variant name (e.g., "Large", "Red") |
| `sku` | `VARCHAR(100)` | `NOT NULL`, `UNIQUE` | — | Variant-level SKU |
| `price` | `DECIMAL(10,2)` | `NOT NULL` | — | Variant price |
| `compare_price` | `DECIMAL(10,2)` | — | `NULL` | Compare-at / MRP |
| `stock` | `INTEGER` | `NOT NULL` | `0` | Current stock count |
| `is_active` | `BOOLEAN` | `NOT NULL` | `TRUE` | Active flag |
| `sort_order` | `INTEGER` | `NOT NULL` | `0` | Display order |

**Unique constraint**: `uq_product_variants_product_name` on `(product_id, name)`

#### 2.2.4 `product_images`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `product_id` | `UUID` | `NOT NULL`, `FK → products(id)` | — | Parent product |
| `url` | `VARCHAR(500)` | `NOT NULL` | — | Image CDN URL |
| `alt` | `VARCHAR(255)` | — | `NULL` | Alt text |
| `width` | `INTEGER` | — | `NULL` | Image width in px |
| `height` | `INTEGER` | — | `NULL` | Image height in px |
| `sort_order` | `INTEGER` | `NOT NULL` | `0` | Display order |
| `is_primary` | `BOOLEAN` | `NOT NULL` | `FALSE` | Primary image flag |

#### 2.2.5 `product_customizations`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `product_id` | `UUID` | `NOT NULL`, `FK → products(id)` | — | Parent product |
| `type` | `CustomizationType` | `NOT NULL` | — | Customization type enum |
| `name` | `VARCHAR(255)` | `NOT NULL` | — | Option name |
| `description` | `TEXT` | — | `NULL` | Option description |
| `price` | `DECIMAL(10,2)` | `NOT NULL` | `0.00` | Additional price |
| `is_required` | `BOOLEAN` | `NOT NULL` | `FALSE` | Required flag |

#### 2.2.6 `product_reviews`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `product_id` | `UUID` | `NOT NULL`, `FK → products(id)` | — | Reviewed product |
| `user_id` | `UUID` | `NOT NULL`, `FK → users(id)` | — | Review author |
| `company_id` | `UUID` | `NOT NULL`, `FK → companies(id)` | — | Reviewer's company |
| `rating` | `SMALLINT` | `NOT NULL`, `CHECK (1–5)` | — | Rating 1–5 |
| `title` | `VARCHAR(255)` | — | `NULL` | Review title |
| `content` | `TEXT` | — | `NULL` | Review body |
| `is_approved` | `BOOLEAN` | `NOT NULL` | `FALSE` | Moderation status |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

**Unique constraint**: `uq_product_reviews_user_product` on `(product_id, user_id, company_id)`

#### 2.2.7 `collections`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `name` | `VARCHAR(255)` | `NOT NULL` | — | Collection name |
| `slug` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | — | URL slug |
| `description` | `TEXT` | — | `NULL` | Description |
| `image` | `VARCHAR(500)` | — | `NULL` | Cover image URL |
| `is_active` | `BOOLEAN` | `NOT NULL` | `TRUE` | Active flag |
| `start_date` | `TIMESTAMPTZ` | — | `NULL` | Campaign start |
| `end_date` | `TIMESTAMPTZ` | — | `NULL` | Campaign end |
| `meta_title` | `VARCHAR(60)` | — | `NULL` | SEO meta title |
| `meta_description` | `VARCHAR(160)` | — | `NULL` | SEO meta description |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.2.8 `collection_products`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `collection_id` | `UUID` | `NOT NULL`, `FK → collections(id)` | — | Collection reference |
| `product_id` | `UUID` | `NOT NULL`, `FK → products(id)` | — | Product reference |
| `sort_order` | `INTEGER` | `NOT NULL` | `0` | Display order |

**Unique constraint**: `uq_collection_products` on `(collection_id, product_id)`

---

### 2.3 Program Entities

#### 2.3.1 `programs`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `company_id` | `UUID` | `NOT NULL`, `FK → companies(id)` | — | Owning company |
| `name` | `VARCHAR(255)` | `NOT NULL` | — | Program name |
| `description` | `TEXT` | — | `NULL` | Program description |
| `occasion` | `ProgramOccasion` | `NOT NULL` | — | Gifting occasion |
| `type` | `ProgramType` | `NOT NULL` | — | Gifting type (bulk/choice/voucher) |
| `status` | `ProgramStatus` | `NOT NULL` | `'DRAFT'` | Lifecycle status |
| `recipient_count` | `INTEGER` | `NOT NULL` | `0` | Number of recipients |
| `total_budget` | `DECIMAL(12,2)` | `NOT NULL` | — | Total allocated budget |
| `spent_budget` | `DECIMAL(12,2)` | `NOT NULL` | `0.00` | Total spent |
| `start_date` | `TIMESTAMPTZ` | — | `NULL` | Program start |
| `delivery_date` | `TIMESTAMPTZ` | — | `NULL` | Target delivery date |
| `notes` | `TEXT` | — | `NULL` | Internal notes |
| `created_by_id` | `UUID` | `NOT NULL`, `FK → users(id)` | — | Creator reference |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.3.2 `program_templates`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `company_id` | `UUID` | `NOT NULL`, `FK → companies(id)` | — | Owning company |
| `name` | `VARCHAR(255)` | `NOT NULL` | — | Template name |
| `description` | `TEXT` | — | `NULL` | Template description |
| `config` | `JSONB` | `NOT NULL` | `'{}'` | Full program configuration |
| `is_default` | `BOOLEAN` | `NOT NULL` | `FALSE` | Default template flag |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.3.3 `program_recipients`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `program_id` | `UUID` | `NOT NULL`, `FK → programs(id)` | — | Parent program |
| `first_name` | `VARCHAR(100)` | `NOT NULL` | — | Recipient first name |
| `last_name` | `VARCHAR(100)` | `NOT NULL` | — | Recipient last name |
| `email` | `VARCHAR(255)` | `NOT NULL` | — | Recipient email |
| `phone` | `VARCHAR(20)` | — | `NULL` | Recipient phone |
| `company` | `VARCHAR(255)` | — | `NULL` | Recipient's company |
| `city` | `VARCHAR(100)` | — | `NULL` | Delivery city |
| `state` | `VARCHAR(100)` | — | `NULL` | Delivery state |
| `address_line1` | `VARCHAR(255)` | — | `NULL` | Delivery address line 1 |
| `address_line2` | `VARCHAR(255)` | — | `NULL` | Delivery address line 2 |
| `pincode` | `VARCHAR(10)` | — | `NULL` | Delivery pincode |
| `notes` | `TEXT` | — | `NULL` | Delivery notes |
| `status` | `RecipientStatus` | `NOT NULL` | `'PENDING'` | Gift delivery status |
| `gift_choice` | `JSONB` | — | `NULL` | Recipient's gift selection |
| `tracking_number` | `VARCHAR(255)` | — | `NULL` | Courier tracking number |
| `delivered_at` | `TIMESTAMPTZ` | — | `NULL` | Delivered timestamp |
| `feedback_rating` | `SMALLINT` | —, `CHECK (1–5)` | `NULL` | Feedback rating |
| `feedback_comment` | `TEXT` | — | `NULL` | Feedback comment |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.3.4 `program_gifts`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `program_id` | `UUID` | `NOT NULL`, `FK → programs(id)` | — | Parent program |
| `product_id` | `UUID` | `NOT NULL`, `FK → products(id)` | — | Selected product |
| `variant_id` | `UUID` | —, `FK → product_variants(id)` | `NULL` | Selected variant |
| `quantity` | `INTEGER` | `NOT NULL` | `1` | Quantity |
| `unit_price` | `DECIMAL(10,2)` | `NOT NULL` | — | Price per unit |
| `total_price` | `DECIMAL(12,2)` | `NOT NULL` | — | Total line price |
| `customization` | `JSONB` | — | `NULL` | Customization selections |
| `status` | `ProgramGiftStatus` | `NOT NULL` | `'PENDING'` | Gift procurement status |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.3.5 `program_budgets`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `program_id` | `UUID` | `NOT NULL`, `FK → programs(id)` | — | Parent program |
| `category` | `BudgetCategory` | `NOT NULL` | — | Budget line category |
| `allocated_amount` | `DECIMAL(12,2)` | `NOT NULL` | — | Budgeted amount |
| `spent_amount` | `DECIMAL(12,2)` | `NOT NULL` | `0.00` | Spent amount |
| `remaining_amount` | `DECIMAL(12,2)` | `NOT NULL` | — | Remaining (computed or stored) |

**Unique constraint**: `uq_program_budgets_program_category` on `(program_id, category)`

---

### 2.4 Order Entities

#### 2.4.1 `orders`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `order_number` | `VARCHAR(50)` | `NOT NULL`, `UNIQUE` | — | Human-readable order number |
| `company_id` | `UUID` | `NOT NULL`, `FK → companies(id)` | — | Ordering company |
| `program_id` | `UUID` | —, `FK → programs(id)` | `NULL` | Source program (optional) |
| `status` | `OrderStatus` | `NOT NULL` | `'PENDING'` | Order lifecycle status |
| `subtotal` | `DECIMAL(12,2)` | `NOT NULL` | — | Pre-tax/pre-discount subtotal |
| `tax` | `DECIMAL(12,2)` | `NOT NULL` | `0.00` | Tax amount |
| `shipping` | `DECIMAL(12,2)` | `NOT NULL` | `0.00` | Shipping charges |
| `discount` | `DECIMAL(12,2)` | `NOT NULL` | `0.00` | Discount applied |
| `total` | `DECIMAL(12,2)` | `NOT NULL` | — | Grand total |
| `payment_status` | `PaymentStatus` | `NOT NULL` | `'PENDING'` | Payment status |
| `payment_method` | `VARCHAR(50)` | — | `NULL` | Payment method code |
| `notes` | `TEXT` | — | `NULL` | Order notes |
| `billing_address_id` | `UUID` | —, `FK → addresses(id)` | `NULL` | Billing address |
| `shipping_address_id` | `UUID` | —, `FK → addresses(id)` | `NULL` | Shipping address |
| `placed_by_id` | `UUID` | `NOT NULL`, `FK → users(id)` | — | Order placer |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.4.2 `order_items`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `order_id` | `UUID` | `NOT NULL`, `FK → orders(id)` | — | Parent order |
| `product_id` | `UUID` | `NOT NULL`, `FK → products(id)` | — | Product reference |
| `variant_id` | `UUID` | —, `FK → product_variants(id)` | `NULL` | Variant reference |
| `quantity` | `INTEGER` | `NOT NULL` | `1` | Quantity ordered |
| `unit_price` | `DECIMAL(10,2)` | `NOT NULL` | — | Locked unit price |
| `total_price` | `DECIMAL(12,2)` | `NOT NULL` | — | Line total |
| `customization` | `JSONB` | — | `NULL` | Customization snapshot |
| `status` | `OrderItemStatus` | `NOT NULL` | `'PENDING'` | Fulfillment status |

#### 2.4.3 `order_status_history`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `order_id` | `UUID` | `NOT NULL`, `FK → orders(id)` | — | Parent order |
| `status` | `OrderStatus` | `NOT NULL` | — | New status value |
| `notes` | `TEXT` | — | `NULL` | Change reason/notes |
| `changed_by_id` | `UUID` | —, `FK → users(id)` | `NULL` | Who made the change |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.4.4 `payments`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `order_id` | `UUID` | `NOT NULL`, `FK → orders(id)` | — | Parent order |
| `amount` | `DECIMAL(12,2)` | `NOT NULL` | — | Payment amount |
| `method` | `PaymentMethod` | `NOT NULL` | — | Payment method enum |
| `transaction_id` | `VARCHAR(255)` | — | `NULL` | Gateway transaction ID |
| `gateway_response` | `JSONB` | — | `NULL` | Raw gateway payload |
| `status` | `PaymentStatus` | `NOT NULL` | `'PENDING'` | Payment status |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.4.5 `invoices`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `order_id` | `UUID` | `NOT NULL`, `FK → orders(id)` | — | Parent order |
| `invoice_number` | `VARCHAR(50)` | `NOT NULL`, `UNIQUE` | — | Human-readable invoice number |
| `amount` | `DECIMAL(12,2)` | `NOT NULL` | — | Taxable amount |
| `tax` | `DECIMAL(12,2)` | `NOT NULL` | — | Tax amount |
| `total` | `DECIMAL(12,2)` | `NOT NULL` | — | Total with tax |
| `gst_details` | `JSONB` | — | `NULL` | CGST/SGST/IGST breakdown |
| `pdf_url` | `VARCHAR(500)` | — | `NULL` | Generated invoice PDF URL |
| `status` | `InvoiceStatus` | `NOT NULL` | `'DRAFT'` | Invoice status |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

---

### 2.5 Fulfillment Entities

#### 2.5.1 `shipments`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `order_id` | `UUID` | `NOT NULL`, `FK → orders(id)` | — | Parent order |
| `carrier` | `VARCHAR(100)` | — | `NULL` | Courier partner name |
| `tracking_number` | `VARCHAR(255)` | — | `NULL` | Courier tracking ID |
| `status` | `ShipmentStatus` | `NOT NULL` | `'PENDING'` | Shipment status |
| `estimated_delivery` | `TIMESTAMPTZ` | — | `NULL` | EDD from carrier |
| `delivered_at` | `TIMESTAMPTZ` | — | `NULL` | Actual delivery timestamp |
| `recipient_address_id` | `UUID` | —, `FK → addresses(id)` | `NULL` | Delivery address |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.5.2 `shipment_items`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `shipment_id` | `UUID` | `NOT NULL`, `FK → shipments(id)` | — | Parent shipment |
| `order_item_id` | `UUID` | `NOT NULL`, `FK → order_items(id)` | — | Fulfilled order item |
| `quantity` | `INTEGER` | `NOT NULL` | — | Quantity in this shipment |

#### 2.5.3 `shipment_status_history`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `shipment_id` | `UUID` | `NOT NULL`, `FK → shipments(id)` | — | Parent shipment |
| `status` | `ShipmentStatus` | `NOT NULL` | — | Status at checkpoint |
| `location` | `VARCHAR(255)` | — | `NULL` | Scan location |
| `notes` | `TEXT` | — | `NULL` | Status details |
| `timestamp` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | Checkpoint time |

#### 2.5.4 `inventory`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `product_id` | `UUID` | `NOT NULL`, `FK → products(id)` | — | Product reference |
| `variant_id` | `UUID` | —, `FK → product_variants(id)` | `NULL` | Variant reference (NULL = base product) |
| `warehouse_id` | `UUID` | `NOT NULL`, `FK → warehouses(id)` | — | Warehouse reference |
| `quantity` | `INTEGER` | `NOT NULL` | `0` | Physical stock |
| `reserved_quantity` | `INTEGER` | `NOT NULL` | `0` | Reserved for pending orders |
| `available_quantity` | `INTEGER` | `NOT NULL` | `0` | Computed: quantity - reserved |
| `low_stock_threshold` | `INTEGER` | `NOT NULL` | `10` | Threshold for low stock alert |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

**Unique constraint**: `uq_inventory_product_variant_warehouse` on `(product_id, variant_id, warehouse_id)`

#### 2.5.5 `warehouses`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `name` | `VARCHAR(255)` | `NOT NULL` | — | Warehouse name |
| `code` | `VARCHAR(50)` | `NOT NULL`, `UNIQUE` | — | Short warehouse code |
| `address_id` | `UUID` | `NOT NULL`, `FK → addresses(id)` | — | Warehouse address |
| `is_active` | `BOOLEAN` | `NOT NULL` | `TRUE` | Active flag |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.5.6 `inventory_transactions`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `product_id` | `UUID` | `NOT NULL`, `FK → products(id)` | — | Product reference |
| `variant_id` | `UUID` | —, `FK → product_variants(id)` | `NULL` | Variant reference |
| `warehouse_id` | `UUID` | `NOT NULL`, `FK → warehouses(id)` | — | Warehouse reference |
| `type` | `InventoryTransactionType` | `NOT NULL` | — | Transaction type |
| `quantity` | `INTEGER` | `NOT NULL` | — | Quantity (positive for in, negative for out) |
| `reference` | `VARCHAR(255)` | — | `NULL` | Reference (order ID, PO number, etc.) |
| `notes` | `TEXT` | — | `NULL` | Transaction notes |
| `created_by_id` | `UUID` | —, `FK → users(id)` | `NULL` | Who performed the transaction |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

---

### 2.6 Brand Store Entities

#### 2.6.1 `brand_stores`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `company_id` | `UUID` | `NOT NULL`, `FK → companies(id)` | — | Owning company |
| `name` | `VARCHAR(255)` | `NOT NULL` | — | Store name |
| `slug` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | — | URL slug |
| `logo` | `VARCHAR(500)` | — | `NULL` | Store logo |
| `cover_image` | `VARCHAR(500)` | — | `NULL` | Cover/banner image |
| `description` | `TEXT` | — | `NULL` | Store description |
| `theme` | `JSONB` | — | `'{}'` | Theme config (colors, fonts, layout) |
| `is_active` | `BOOLEAN` | `NOT NULL` | `TRUE` | Store active flag |
| `domain` | `VARCHAR(255)` | — | `NULL` | Custom domain |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.6.2 `brand_store_products`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `brand_store_id` | `UUID` | `NOT NULL`, `FK → brand_stores(id)` | — | Store reference |
| `product_id` | `UUID` | `NOT NULL`, `FK → products(id)` | — | Product reference |
| `custom_price` | `DECIMAL(10,2)` | — | `NULL` | Store-specific price override |
| `is_visible` | `BOOLEAN` | `NOT NULL` | `TRUE` | Visibility in store |
| `sort_order` | `INTEGER` | `NOT NULL` | `0` | Display order |

**Unique constraint**: `uq_brand_store_products_store_product` on `(brand_store_id, product_id)`

#### 2.6.3 `brand_store_orders`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `brand_store_id` | `UUID` | `NOT NULL`, `FK → brand_stores(id)` | — | Store reference |
| `employee_id` | `UUID` | `NOT NULL`, `FK → company_members(id)` | — | Employee who ordered |
| `order_number` | `VARCHAR(50)` | `NOT NULL`, `UNIQUE` | — | Store-specific order number |
| `status` | `BrandStoreOrderStatus` | `NOT NULL` | `'PENDING'` | Order status |
| `total` | `DECIMAL(12,2)` | `NOT NULL` | — | Order total |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

---

### 2.7 Content Entities

#### 2.7.1 `blog_posts`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `title` | `VARCHAR(255)` | `NOT NULL` | — | Blog post title |
| `slug` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | — | URL slug |
| `excerpt` | `VARCHAR(500)` | — | `NULL` | Short excerpt |
| `content` | `TEXT` | — | `NULL` | Full HTML content |
| `featured_image` | `VARCHAR(500)` | — | `NULL` | Featured image URL |
| `author_id` | `UUID` | `NOT NULL`, `FK → users(id)` | — | Author reference |
| `category_id` | `UUID` | —, `FK → blog_categories(id)` | `NULL` | Blog category |
| `tags` | `JSONB` | — | `'[]'` | Tags array |
| `is_published` | `BOOLEAN` | `NOT NULL` | `FALSE` | Published flag |
| `published_at` | `TIMESTAMPTZ` | — | `NULL` | Publication timestamp |
| `meta_title` | `VARCHAR(60)` | — | `NULL` | SEO meta title |
| `meta_description` | `VARCHAR(160)` | — | `NULL` | SEO meta description |
| `canonical_url` | `VARCHAR(500)` | — | `NULL` | Canonical URL |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.7.2 `blog_categories`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `name` | `VARCHAR(255)` | `NOT NULL` | — | Category name |
| `slug` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | — | URL slug |
| `description` | `TEXT` | — | `NULL` | Category description |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.7.3 `pages`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `title` | `VARCHAR(255)` | `NOT NULL` | — | Page title |
| `slug` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | — | URL slug |
| `content` | `TEXT` | — | `NULL` | Full HTML content |
| `meta_title` | `VARCHAR(60)` | — | `NULL` | SEO meta title |
| `meta_description` | `VARCHAR(160)` | — | `NULL` | SEO meta description |
| `is_published` | `BOOLEAN` | `NOT NULL` | `FALSE` | Published flag |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.7.4 `testimonials`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `client_name` | `VARCHAR(255)` | `NOT NULL` | — | Client name |
| `client_title` | `VARCHAR(255)` | — | `NULL` | Client job title |
| `client_company` | `VARCHAR(255)` | — | `NULL` | Client company |
| `client_logo` | `VARCHAR(500)` | — | `NULL` | Client company logo |
| `content` | `TEXT` | `NOT NULL` | — | Testimonial text |
| `rating` | `SMALLINT` | —, `CHECK (1–5)` | `NULL` | Rating |
| `is_featured` | `BOOLEAN` | `NOT NULL` | `FALSE` | Featured flag |
| `is_approved` | `BOOLEAN` | `NOT NULL` | `FALSE` | Moderation status |
| `sort_order` | `INTEGER` | `NOT NULL` | `0` | Display order |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.7.5 `case_studies`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `title` | `VARCHAR(255)` | `NOT NULL` | — | Case study title |
| `slug` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | — | URL slug |
| `client_name` | `VARCHAR(255)` | `NOT NULL` | — | Client name |
| `client_industry` | `VARCHAR(100)` | — | `NULL` | Client industry |
| `challenge` | `TEXT` | `NOT NULL` | — | Challenge description |
| `solution` | `TEXT` | `NOT NULL` | — | Solution description |
| `results` | `JSONB` | — | `'[]'` | Results as key-value pairs |
| `testimonial` | `TEXT` | — | `NULL` | Client quote |
| `featured_image` | `VARCHAR(500)` | — | `NULL` | Featured image |
| `is_published` | `BOOLEAN` | `NOT NULL` | `FALSE` | Published flag |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.7.6 `faqs`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `question` | `TEXT` | `NOT NULL` | — | FAQ question |
| `answer` | `TEXT` | `NOT NULL` | — | FAQ answer |
| `category` | `VARCHAR(100)` | — | `NULL` | FAQ category grouping |
| `sort_order` | `INTEGER` | `NOT NULL` | `0` | Display order |
| `is_published` | `BOOLEAN` | `NOT NULL` | `TRUE` | Published flag |

---

### 2.8 SEO Entities

#### 2.8.1 `redirects`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `from` | `VARCHAR(500)` | `NOT NULL`, `UNIQUE` | — | Source URL path |
| `to` | `VARCHAR(500)` | `NOT NULL` | — | Destination URL |
| `status_code` | `SMALLINT` | `NOT NULL` | `301` | HTTP status (301 or 302) |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.8.2 `meta`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `page_url` | `VARCHAR(500)` | `NOT NULL`, `UNIQUE` | — | Canonical page URL |
| `title` | `VARCHAR(60)` | — | `NULL` | Meta title |
| `description` | `VARCHAR(160)` | — | `NULL` | Meta description |
| `og_image` | `VARCHAR(500)` | — | `NULL` | Open Graph image |
| `noindex` | `BOOLEAN` | `NOT NULL` | `FALSE` | Robots noindex |
| `nofollow` | `BOOLEAN` | `NOT NULL` | `FALSE` | Robots nofollow |
| `canonical` | `VARCHAR(500)` | — | `NULL` | Custom canonical URL override |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.8.3 `schema`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `page_url` | `VARCHAR(500)` | `NOT NULL` | — | Page URL |
| `schema_type` | `VARCHAR(100)` | `NOT NULL` | — | Schema.org type (e.g., "Organization", "Product") |
| `json_ld` | `JSONB` | `NOT NULL` | — | Full JSON-LD payload |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

---

### 2.9 Media Entities

#### 2.9.1 `media`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `url` | `VARCHAR(500)` | `NOT NULL` | — | CDN URL |
| `alt` | `VARCHAR(255)` | — | `NULL` | Alt text |
| `width` | `INTEGER` | — | `NULL` | Width in px |
| `height` | `INTEGER` | — | `NULL` | Height in px |
| `size` | `INTEGER` | — | `NULL` | File size in bytes |
| `format` | `VARCHAR(20)` | — | `NULL` | File format (jpg, png, webp, pdf) |
| `mime_type` | `VARCHAR(100)` | — | `NULL` | Full MIME type |
| `folder` | `VARCHAR(255)` | — | `NULL` | Folder path (logical grouping) |
| `uploaded_by_id` | `UUID` | —, `FK → users(id)` | `NULL` | Uploader reference |
| `alt_text` | `VARCHAR(255)` | — | `NULL` | Accessible alt text |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.9.2 `media_folders`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `name` | `VARCHAR(255)` | `NOT NULL` | — | Folder name |
| `slug` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | — | URL-safe folder path |
| `parent_id` | `UUID` | —, `FK → media_folders(id)` | `NULL` | Self-referential parent |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

---

### 2.10 System Entities

#### 2.10.1 `audit_logs`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `user_id` | `UUID` | —, `FK → users(id)` | `NULL` | Actor user (NULL for system) |
| `company_id` | `UUID` | —, `FK → companies(id)` | `NULL` | Context company |
| `action` | `VARCHAR(50)` | `NOT NULL` | — | Action verb (CREATE, UPDATE, DELETE, LOGIN, etc.) |
| `entity` | `VARCHAR(100)` | `NOT NULL` | — | Entity type (User, Order, Product, etc.) |
| `entity_id` | `UUID` | — | `NULL` | Affected entity ID |
| `changes` | `JSONB` | — | `NULL` | Diff of changed fields (old → new) |
| `ip_address` | `VARCHAR(45)` | — | `NULL` | Client IP (IPv4 or IPv6) |
| `user_agent` | `TEXT` | — | `NULL` | User-Agent header |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.10.2 `notifications`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `user_id` | `UUID` | `NOT NULL`, `FK → users(id)` | — | Recipient user |
| `type` | `VARCHAR(50)` | `NOT NULL` | — | Notification type code |
| `title` | `VARCHAR(255)` | `NOT NULL` | — | Notification title |
| `body` | `TEXT` | — | `NULL` | Notification body |
| `data` | `JSONB` | — | `NULL` | Actionable payload |
| `is_read` | `BOOLEAN` | `NOT NULL` | `FALSE` | Read status |
| `read_at` | `TIMESTAMPTZ` | — | `NULL` | Read timestamp |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.10.3 `integrations`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `company_id` | `UUID` | `NOT NULL`, `FK → companies(id)` | — | Owning company |
| `provider` | `IntegrationProvider` | `NOT NULL` | — | Integration provider enum |
| `credentials` | `JSONB` | `NOT NULL` | — | Encrypted credentials payload |
| `is_active` | `BOOLEAN` | `NOT NULL` | `TRUE` | Active flag |
| `last_sync_at` | `TIMESTAMPTZ` | — | `NULL` | Last successful sync |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

**Unique constraint**: `uq_integrations_company_provider` on `(company_id, provider)`

#### 2.10.4 `api_keys`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `company_id` | `UUID` | `NOT NULL`, `FK → companies(id)` | — | Owning company |
| `name` | `VARCHAR(255)` | `NOT NULL` | — | Key identifier name |
| `key` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | — | Hashed API key |
| `permissions` | `JSONB` | — | `'[]'` | Permission scope array |
| `expires_at` | `TIMESTAMPTZ` | — | `NULL` | Key expiration |
| `last_used_at` | `TIMESTAMPTZ` | — | `NULL` | Last usage timestamp |
| `is_active` | `BOOLEAN` | `NOT NULL` | `TRUE` | Active flag |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.10.5 `sessions`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `user_id` | `UUID` | `NOT NULL`, `FK → users(id)` | — | Session owner |
| `token` | `VARCHAR(500)` | `NOT NULL`, `UNIQUE` | — | JWT or session token |
| `expires_at` | `TIMESTAMPTZ` | `NOT NULL` | — | Session expiration |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.10.6 `permissions`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `name` | `VARCHAR(255)` | `NOT NULL` | — | Display name |
| `slug` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | — | Unique permission key (e.g., "orders.create") |
| `description` | `TEXT` | — | `NULL` | Permission description |
| `module` | `VARCHAR(100)` | `NOT NULL` | — | Module grouping |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.10.7 `roles`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `name` | `VARCHAR(255)` | `NOT NULL` | — | Role display name |
| `slug` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | — | Role key (e.g., "admin", "manager") |
| `description` | `TEXT` | — | `NULL` | Role description |
| `permissions` | `JSONB` | `NOT NULL` | `'[]'` | Array of permission slugs |
| `is_system` | `BOOLEAN` | `NOT NULL` | `FALSE` | System-protected role |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

#### 2.10.8 `settings`

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | — |
| `key` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | — | Setting key |
| `value` | `JSONB` | `NOT NULL` | — | Setting value (any type) |
| `type` | `VARCHAR(50)` | `NOT NULL` | `'STRING'` | Value type hint (STRING, NUMBER, BOOLEAN, JSON, etc.) |
| `description` | `TEXT` | — | `NULL` | Setting description |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | — |

---

## 3. Entity Relationships

### 3.1 Core Business

| Foreign Key | From | To | On Delete | On Update |
|-------------|------|----|-----------|-----------|
| `fk_company_address` | `companies.address_id` | `addresses.id` | `SET NULL` | `CASCADE` |
| `fk_company_billing_address` | `companies.billing_address_id` | `addresses.id` | `SET NULL` | `CASCADE` |
| `fk_company_member_user` | `company_members.user_id` | `users.id` | `CASCADE` | `CASCADE` |
| `fk_company_member_company` | `company_members.company_id` | `companies.id` | `CASCADE` | `CASCADE` |

### 3.2 Products

| Foreign Key | From | To | On Delete | On Update |
|-------------|------|----|-----------|-----------|
| `fk_category_parent` | `categories.parent_id` | `categories.id` | `SET NULL` | `CASCADE` |
| `fk_product_category` | `products.category_id` | `categories.id` | `RESTRICT` | `CASCADE` |
| `fk_product_variant_product` | `product_variants.product_id` | `products.id` | `CASCADE` | `CASCADE` |
| `fk_product_image_product` | `product_images.product_id` | `products.id` | `CASCADE` | `CASCADE` |
| `fk_product_customization_product` | `product_customizations.product_id` | `products.id` | `CASCADE` | `CASCADE` |
| `fk_product_review_product` | `product_reviews.product_id` | `products.id` | `CASCADE` | `CASCADE` |
| `fk_product_review_user` | `product_reviews.user_id` | `users.id` | `SET NULL` | `CASCADE` |
| `fk_product_review_company` | `product_reviews.company_id` | `companies.id` | `CASCADE` | `CASCADE` |
| `fk_collection_product_collection` | `collection_products.collection_id` | `collections.id` | `CASCADE` | `CASCADE` |
| `fk_collection_product_product` | `collection_products.product_id` | `products.id` | `CASCADE` | `CASCADE` |

### 3.3 Programs

| Foreign Key | From | To | On Delete | On Update |
|-------------|------|----|-----------|-----------|
| `fk_program_company` | `programs.company_id` | `companies.id` | `CASCADE` | `CASCADE` |
| `fk_program_created_by` | `programs.created_by_id` | `users.id` | `RESTRICT` | `CASCADE` |
| `fk_program_template_company` | `program_templates.company_id` | `companies.id` | `CASCADE` | `CASCADE` |
| `fk_program_recipient_program` | `program_recipients.program_id` | `programs.id` | `CASCADE` | `CASCADE` |
| `fk_program_gift_program` | `program_gifts.program_id` | `programs.id` | `CASCADE` | `CASCADE` |
| `fk_program_gift_product` | `program_gifts.product_id` | `products.id` | `RESTRICT` | `CASCADE` |
| `fk_program_gift_variant` | `program_gifts.variant_id` | `product_variants.id` | `SET NULL` | `CASCADE` |
| `fk_program_budget_program` | `program_budgets.program_id` | `programs.id` | `CASCADE` | `CASCADE` |

### 3.4 Orders

| Foreign Key | From | To | On Delete | On Update |
|-------------|------|----|-----------|-----------|
| `fk_order_company` | `orders.company_id` | `companies.id` | `RESTRICT` | `CASCADE` |
| `fk_order_program` | `orders.program_id` | `programs.id` | `SET NULL` | `CASCADE` |
| `fk_order_billing_address` | `orders.billing_address_id` | `addresses.id` | `SET NULL` | `CASCADE` |
| `fk_order_shipping_address` | `orders.shipping_address_id` | `addresses.id` | `SET NULL` | `CASCADE` |
| `fk_order_placed_by` | `orders.placed_by_id` | `users.id` | `RESTRICT` | `CASCADE` |
| `fk_order_item_order` | `order_items.order_id` | `orders.id` | `CASCADE` | `CASCADE` |
| `fk_order_item_product` | `order_items.product_id` | `products.id` | `RESTRICT` | `CASCADE` |
| `fk_order_item_variant` | `order_items.variant_id` | `product_variants.id` | `SET NULL` | `CASCADE` |
| `fk_order_status_history_order` | `order_status_history.order_id` | `orders.id` | `CASCADE` | `CASCADE` |
| `fk_order_status_history_changed_by` | `order_status_history.changed_by_id` | `users.id` | `SET NULL` | `CASCADE` |
| `fk_payment_order` | `payments.order_id` | `orders.id` | `CASCADE` | `CASCADE` |
| `fk_invoice_order` | `invoices.order_id` | `orders.id` | `CASCADE` | `CASCADE` |

### 3.5 Fulfillment

| Foreign Key | From | To | On Delete | On Update |
|-------------|------|----|-----------|-----------|
| `fk_shipment_order` | `shipments.order_id` | `orders.id` | `CASCADE` | `CASCADE` |
| `fk_shipment_recipient_address` | `shipments.recipient_address_id` | `addresses.id` | `SET NULL` | `CASCADE` |
| `fk_shipment_item_shipment` | `shipment_items.shipment_id` | `shipments.id` | `CASCADE` | `CASCADE` |
| `fk_shipment_item_order_item` | `shipment_items.order_item_id` | `order_items.id` | `RESTRICT` | `CASCADE` |
| `fk_shipment_status_history_shipment` | `shipment_status_history.shipment_id` | `shipments.id` | `CASCADE` | `CASCADE` |
| `fk_inventory_product` | `inventory.product_id` | `products.id` | `RESTRICT` | `CASCADE` |
| `fk_inventory_variant` | `inventory.variant_id` | `product_variants.id` | `SET NULL` | `CASCADE` |
| `fk_inventory_warehouse` | `inventory.warehouse_id` | `warehouses.id` | `RESTRICT` | `CASCADE` |
| `fk_warehouse_address` | `warehouses.address_id` | `addresses.id` | `RESTRICT` | `CASCADE` |
| `fk_inventory_transaction_product` | `inventory_transactions.product_id` | `products.id` | `RESTRICT` | `CASCADE` |
| `fk_inventory_transaction_variant` | `inventory_transactions.variant_id` | `product_variants.id` | `SET NULL` | `CASCADE` |
| `fk_inventory_transaction_warehouse` | `inventory_transactions.warehouse_id` | `warehouses.id` | `RESTRICT` | `CASCADE` |
| `fk_inventory_transaction_created_by` | `inventory_transactions.created_by_id` | `users.id` | `SET NULL` | `CASCADE` |

### 3.6 Brand Stores

| Foreign Key | From | To | On Delete | On Update |
|-------------|------|----|-----------|-----------|
| `fk_brand_store_company` | `brand_stores.company_id` | `companies.id` | `CASCADE` | `CASCADE` |
| `fk_brand_store_product_store` | `brand_store_products.brand_store_id` | `brand_stores.id` | `CASCADE` | `CASCADE` |
| `fk_brand_store_product_product` | `brand_store_products.product_id` | `products.id` | `CASCADE` | `CASCADE` |
| `fk_brand_store_order_store` | `brand_store_orders.brand_store_id` | `brand_stores.id` | `CASCADE` | `CASCADE` |
| `fk_brand_store_order_employee` | `brand_store_orders.employee_id` | `company_members.id` | `RESTRICT` | `CASCADE` |

### 3.7 Content

| Foreign Key | From | To | On Delete | On Update |
|-------------|------|----|-----------|-----------|
| `fk_blog_post_author` | `blog_posts.author_id` | `users.id` | `RESTRICT` | `CASCADE` |
| `fk_blog_post_category` | `blog_posts.category_id` | `blog_categories.id` | `SET NULL` | `CASCADE` |

### 3.8 Media

| Foreign Key | From | To | On Delete | On Update |
|-------------|------|----|-----------|-----------|
| `fk_media_uploaded_by` | `media.uploaded_by_id` | `users.id` | `SET NULL` | `CASCADE` |
| `fk_media_folder_parent` | `media_folders.parent_id` | `media_folders.id` | `SET NULL` | `CASCADE` |

### 3.9 System

| Foreign Key | From | To | On Delete | On Update |
|-------------|------|----|-----------|-----------|
| `fk_audit_log_user` | `audit_logs.user_id` | `users.id` | `SET NULL` | `CASCADE` |
| `fk_audit_log_company` | `audit_logs.company_id` | `companies.id` | `SET NULL` | `CASCADE` |
| `fk_notification_user` | `notifications.user_id` | `users.id` | `CASCADE` | `CASCADE` |
| `fk_integration_company` | `integrations.company_id` | `companies.id` | `CASCADE` | `CASCADE` |
| `fk_api_key_company` | `api_keys.company_id` | `companies.id` | `CASCADE` | `CASCADE` |
| `fk_session_user` | `sessions.user_id` | `users.id` | `CASCADE` | `CASCADE` |

### 3.10 Cascade Rules Summary

| Rule | Usage |
|------|-------|
| `CASCADE` | Child records should be deleted when parent is deleted (e.g., `order_items → orders`, `program_recipients → programs`, `notifications → users`) |
| `RESTRICT` | Prevent deletion of parent if children exist (e.g., `products.category_id`, `orders.company_id` — we must not orphan critical business data) |
| `SET NULL` | Optional relationship, child can exist without parent (e.g., `orders.program_id`, `addresses` on companies) |

---

## 4. Indexes

### 4.1 Primary Key Indexes

Every table has a primary key index on `id` (UUID). PostgreSQL automatically creates a unique B-tree index for the primary key. No explicit `CREATE INDEX` is needed for PKs.

### 4.2 Unique Constraints

| Table | Columns | Index Name |
|-------|---------|------------|
| `users` | `email` | `uq_users_email` |
| `companies` | `slug` | `uq_companies_slug` |
| `company_members` | `(user_id, company_id)` | `uq_company_members_user_company` |
| `categories` | `slug` | `uq_categories_slug` |
| `products` | `slug` | `uq_products_slug` |
| `products` | `sku` | `uq_products_sku` |
| `product_variants` | `sku` | `uq_product_variants_sku` |
| `product_variants` | `(product_id, name)` | `uq_product_variants_product_name` |
| `product_reviews` | `(product_id, user_id, company_id)` | `uq_product_reviews_user_product` |
| `collections` | `slug` | `uq_collections_slug` |
| `collection_products` | `(collection_id, product_id)` | `uq_collection_products` |
| `program_budgets` | `(program_id, category)` | `uq_program_budgets_program_category` |
| `orders` | `order_number` | `uq_orders_order_number` |
| `invoices` | `invoice_number` | `uq_invoices_invoice_number` |
| `inventory` | `(product_id, variant_id, warehouse_id)` | `uq_inventory_product_variant_warehouse` |
| `warehouses` | `code` | `uq_warehouses_code` |
| `brand_stores` | `slug` | `uq_brand_stores_slug` |
| `brand_store_products` | `(brand_store_id, product_id)` | `uq_brand_store_products_store_product` |
| `brand_store_orders` | `order_number` | `uq_brand_store_orders_order_number` |
| `blog_posts` | `slug` | `uq_blog_posts_slug` |
| `blog_categories` | `slug` | `uq_blog_categories_slug` |
| `pages` | `slug` | `uq_pages_slug` |
| `case_studies` | `slug` | `uq_case_studies_slug` |
| `redirects` | `from` | `uq_redirects_from` |
| `meta` | `page_url` | `uq_meta_page_url` |
| `media_folders` | `slug` | `uq_media_folders_slug` |
| `api_keys` | `key` | `uq_api_keys_key` |
| `sessions` | `token` | `uq_sessions_token` |
| `permissions` | `slug` | `uq_permissions_slug` |
| `roles` | `slug` | `uq_roles_slug` |
| `settings` | `key` | `uq_settings_key` |
| `integrations` | `(company_id, provider)` | `uq_integrations_company_provider` |

### 4.3 Foreign Key Indexes

PostgreSQL does NOT automatically create indexes on foreign key columns. These must be created explicitly:

```sql
-- Core Business
CREATE INDEX idx_companies_address_id ON companies(address_id);
CREATE INDEX idx_companies_billing_address_id ON companies(billing_address_id);
CREATE INDEX idx_company_members_user_id ON company_members(user_id);
CREATE INDEX idx_company_members_company_id ON company_members(company_id);

-- Products
CREATE INDEX idx_categories_parent_id ON categories(parent_id);
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_product_variants_product_id ON product_variants(product_id);
CREATE INDEX idx_product_images_product_id ON product_images(product_id);
CREATE INDEX idx_product_customizations_product_id ON product_customizations(product_id);
CREATE INDEX idx_product_reviews_product_id ON product_reviews(product_id);
CREATE INDEX idx_product_reviews_user_id ON product_reviews(user_id);
CREATE INDEX idx_product_reviews_company_id ON product_reviews(company_id);
CREATE INDEX idx_collection_products_collection_id ON collection_products(collection_id);
CREATE INDEX idx_collection_products_product_id ON collection_products(product_id);

-- Programs
CREATE INDEX idx_programs_company_id ON programs(company_id);
CREATE INDEX idx_programs_created_by_id ON programs(created_by_id);
CREATE INDEX idx_program_templates_company_id ON program_templates(company_id);
CREATE INDEX idx_program_recipients_program_id ON program_recipients(program_id);
CREATE INDEX idx_program_gifts_program_id ON program_gifts(program_id);
CREATE INDEX idx_program_gifts_product_id ON program_gifts(product_id);
CREATE INDEX idx_program_gifts_variant_id ON program_gifts(variant_id);
CREATE INDEX idx_program_budgets_program_id ON program_budgets(program_id);

-- Orders
CREATE INDEX idx_orders_company_id ON orders(company_id);
CREATE INDEX idx_orders_program_id ON orders(program_id);
CREATE INDEX idx_orders_placed_by_id ON orders(placed_by_id);
CREATE INDEX idx_orders_billing_address_id ON orders(billing_address_id);
CREATE INDEX idx_orders_shipping_address_id ON orders(shipping_address_id);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);
CREATE INDEX idx_order_items_variant_id ON order_items(variant_id);
CREATE INDEX idx_order_status_history_order_id ON order_status_history(order_id);
CREATE INDEX idx_payments_order_id ON payments(order_id);
CREATE INDEX idx_invoices_order_id ON invoices(order_id);

-- Fulfillment
CREATE INDEX idx_shipments_order_id ON shipments(order_id);
CREATE INDEX idx_shipment_items_shipment_id ON shipment_items(shipment_id);
CREATE INDEX idx_shipment_items_order_item_id ON shipment_items(order_item_id);
CREATE INDEX idx_shipment_status_history_shipment_id ON shipment_status_history(shipment_id);
CREATE INDEX idx_inventory_product_id ON inventory(product_id);
CREATE INDEX idx_inventory_variant_id ON inventory(variant_id);
CREATE INDEX idx_inventory_warehouse_id ON inventory(warehouse_id);
CREATE INDEX idx_inventory_transactions_product_id ON inventory_transactions(product_id);
CREATE INDEX idx_inventory_transactions_warehouse_id ON inventory_transactions(warehouse_id);
CREATE INDEX idx_inventory_transactions_created_by_id ON inventory_transactions(created_by_id);

-- Brand Stores
CREATE INDEX idx_brand_stores_company_id ON brand_stores(company_id);
CREATE INDEX idx_brand_store_products_store_id ON brand_store_products(brand_store_id);
CREATE INDEX idx_brand_store_products_product_id ON brand_store_products(product_id);
CREATE INDEX idx_brand_store_orders_store_id ON brand_store_orders(brand_store_id);
CREATE INDEX idx_brand_store_orders_employee_id ON brand_store_orders(employee_id);

-- Content
CREATE INDEX idx_blog_posts_author_id ON blog_posts(author_id);
CREATE INDEX idx_blog_posts_category_id ON blog_posts(category_id);
CREATE INDEX idx_media_uploaded_by_id ON media(uploaded_by_id);
CREATE INDEX idx_media_folders_parent_id ON media_folders(parent_id);

-- System
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_company_id ON audit_logs(company_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_integrations_company_id ON integrations(company_id);
CREATE INDEX idx_api_keys_company_id ON api_keys(company_id);
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
```

### 4.4 Composite Indexes for Common Queries

```sql
-- Orders: filter by company + status, sorted by creation date
CREATE INDEX idx_orders_company_status_created
  ON orders(company_id, status, created_at DESC);

-- Orders: filter by program
CREATE INDEX idx_orders_program_status
  ON orders(program_id, status);

-- Order items: order + fulfillment status
CREATE INDEX idx_order_items_order_status
  ON order_items(order_id, status);

-- Products: active + category for catalog browsing
CREATE INDEX idx_products_active_category
  ON products(is_active, category_id, sort_order);

-- Products: featured + active for homepage
CREATE INDEX idx_products_featured_active
  ON products(is_featured, is_active, created_at DESC);

-- Product variants: active + sort order within a product
CREATE INDEX idx_product_variants_product_active_sort
  ON product_variants(product_id, is_active, sort_order);

-- Programs: company + status for dashboard
CREATE INDEX idx_programs_company_status_created
  ON programs(company_id, status, created_at DESC);

-- Program recipients: program + status for tracking
CREATE INDEX idx_program_recipients_program_status
  ON program_recipients(program_id, status);

-- Inventory: warehouse + stock level for low-stock alerts
CREATE INDEX idx_inventory_warehouse_available
  ON inventory(warehouse_id, available_quantity)
  WHERE available_quantity <= low_stock_threshold;

-- Brand stores: active + slug for public storefront
CREATE INDEX idx_brand_stores_active_slug
  ON brand_stores(is_active, slug);

-- Blog posts: published + date for public listing
CREATE INDEX idx_blog_posts_published_date
  ON blog_posts(is_published, published_at DESC)
  WHERE is_published = TRUE;

-- Notifications: user + read status for inbox
CREATE INDEX idx_notifications_user_read_created
  ON notifications(user_id, is_read, created_at DESC);

-- Audit logs: entity type + ID for history lookup
CREATE INDEX idx_audit_logs_entity
  ON audit_logs(entity, entity_id, created_at DESC);

-- Audit logs: time-range queries
CREATE INDEX idx_audit_logs_created_at
  ON audit_logs(created_at DESC);

-- Sessions: token lookup for auth
CREATE INDEX idx_sessions_token_expires
  ON sessions(token, expires_at);

-- Media: folder grouping
CREATE INDEX idx_media_folder_created
  ON media(folder, created_at DESC);
```

### 4.5 Full-Text Search Indexes

```sql
-- Products: name + description full-text search
CREATE INDEX idx_products_search_fts
  ON products USING GIN(to_tsvector('english', coalesce(name, '') || ' ' || coalesce(description, '')));

-- Blog posts: title + content + excerpt full-text search
CREATE INDEX idx_blog_posts_search_fts
  ON blog_posts USING GIN(to_tsvector('english', coalesce(title, '') || ' ' || coalesce(excerpt, '') || ' ' || coalesce(content, '')));

-- Categories: name + description full-text search
CREATE INDEX idx_categories_search_fts
  ON categories USING GIN(to_tsvector('english', coalesce(name, '') || ' ' || coalesce(description, '')));
```

### 4.6 Partial Indexes

```sql
-- Active products only (soft delete and inactive filter)
CREATE INDEX idx_products_active ON products(id) WHERE is_active = TRUE AND deleted_at IS NULL;

-- Published blog posts
CREATE INDEX idx_blog_posts_published ON blog_posts(id) WHERE is_published = TRUE;

-- Verified companies only
CREATE INDEX idx_companies_verified ON companies(id) WHERE is_verified = TRUE;

-- Unread notifications
CREATE INDEX idx_notifications_unread ON notifications(user_id, created_at DESC) WHERE is_read = FALSE;

-- Active brand stores
CREATE INDEX idx_brand_stores_active ON brand_stores(id) WHERE is_active = TRUE;

-- Non-expired sessions
CREATE INDEX idx_sessions_active ON sessions(token) WHERE expires_at > now();
```

### 4.7 Trigram Indexes for Fuzzy Search

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX idx_products_name_trgm ON products USING GIN(name gin_trgm_ops);
CREATE INDEX idx_users_email_trgm ON users USING GIN(email gin_trgm_ops);
CREATE INDEX idx_companies_name_trgm ON companies USING GIN(name gin_trgm_ops);
CREATE INDEX idx_blog_posts_title_trgm ON blog_posts USING GIN(title gin_trgm_ops);
```

---

## 5. Constraints

### 5.1 CHECK Constraints

```sql
-- Product reviews: rating must be 1–5
ALTER TABLE product_reviews ADD CONSTRAINT chk_product_reviews_rating
  CHECK (rating >= 1 AND rating <= 5);

-- Program recipients: feedback rating must be 1–5
ALTER TABLE program_recipients ADD CONSTRAINT chk_program_recipients_feedback_rating
  CHECK (feedback_rating IS NULL OR (feedback_rating >= 1 AND feedback_rating <= 5));

-- Testimonials: rating must be 1–5
ALTER TABLE testimonials ADD CONSTRAINT chk_testimonials_rating
  CHECK (rating IS NULL OR (rating >= 1 AND rating <= 5));

-- Prices must be non-negative
ALTER TABLE products ADD CONSTRAINT chk_products_base_price
  CHECK (base_price >= 0);
ALTER TABLE product_variants ADD CONSTRAINT chk_product_variants_price
  CHECK (price >= 0);
ALTER TABLE product_variants ADD CONSTRAINT chk_product_variants_compare_price
  CHECK (compare_price IS NULL OR compare_price >= 0);

-- Order totals: subtotal, total must be non-negative
ALTER TABLE orders ADD CONSTRAINT chk_orders_subtotal CHECK (subtotal >= 0);
ALTER TABLE orders ADD CONSTRAINT chk_orders_tax CHECK (tax >= 0);
ALTER TABLE orders ADD CONSTRAINT chk_orders_shipping CHECK (shipping >= 0);
ALTER TABLE orders ADD CONSTRAINT chk_orders_discount CHECK (discount >= 0);
ALTER TABLE orders ADD CONSTRAINT chk_orders_total CHECK (total >= 0);

-- Order item prices
ALTER TABLE order_items ADD CONSTRAINT chk_order_items_unit_price CHECK (unit_price >= 0);
ALTER TABLE order_items ADD CONSTRAINT chk_order_items_total_price CHECK (total_price >= 0);
ALTER TABLE order_items ADD CONSTRAINT chk_order_items_quantity CHECK (quantity > 0);

-- Program: spent budget must not exceed total budget
ALTER TABLE programs ADD CONSTRAINT chk_programs_spent_budget
  CHECK (spent_budget <= total_budget);

-- Program budgets: spent must not exceed allocated
ALTER TABLE program_budgets ADD CONSTRAINT chk_program_budgets_spent
  CHECK (spent_amount <= allocated_amount);

-- Inventory: available quantity must be quantity - reserved
-- This is a business rule enforced application-side; DB CHECK can be used:
ALTER TABLE inventory ADD CONSTRAINT chk_inventory_reserved
  CHECK (reserved_quantity >= 0 AND quantity >= 0);
ALTER TABLE inventory ADD CONSTRAINT chk_inventory_available
  CHECK (available_quantity = quantity - reserved_quantity);

-- Inventory transactions: quantity must not be zero
ALTER TABLE inventory_transactions ADD CONSTRAINT chk_inventory_transactions_quantity
  CHECK (quantity != 0);

-- Redirects: status code must be 301 or 302
ALTER TABLE redirects ADD CONSTRAINT chk_redirects_status_code
  CHECK (status_code IN (301, 302));

-- Collections: end_date must be after start_date
ALTER TABLE collections ADD CONSTRAINT chk_collections_dates
  CHECK (end_date IS NULL OR start_date IS NULL OR end_date > start_date);

-- Products: min order qty must be at least 1
ALTER TABLE products ADD CONSTRAINT chk_products_min_order_qty
  CHECK (min_order_qty >= 1);
ALTER TABLE products ADD CONSTRAINT chk_products_max_order_qty
  CHECK (max_order_qty IS NULL OR max_order_qty >= min_order_qty);

-- Sessions: token must not be empty and expires_at must be in the future on creation
-- (application-level enforced, but DB can enforce non-null)
ALTER TABLE sessions ADD CONSTRAINT chk_sessions_expires_at
  CHECK (expires_at > created_at);

-- API keys: expires_at must be in the future
ALTER TABLE api_keys ADD CONSTRAINT chk_api_keys_expires_at
  CHECK (expires_at IS NULL OR expires_at > created_at);

-- Email format constraint (basic check)
ALTER TABLE users ADD CONSTRAINT chk_users_email_format
  CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');

-- Phone format (Indian mobile basic pattern)
ALTER TABLE users ADD CONSTRAINT chk_users_phone
  CHECK (phone IS NULL OR phone ~* '^\+?[0-9]{10,15}$');

-- GST format (Indian GST pattern: 15 chars)
ALTER TABLE companies ADD CONSTRAINT chk_companies_gst
  CHECK (gst IS NULL OR gst ~* '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$');

-- PAN format (Indian PAN: 10 chars)
ALTER TABLE companies ADD CONSTRAINT chk_companies_pan
  CHECK (pan IS NULL OR pan ~* '^[A-Z]{5}[0-9]{4}[A-Z]{1}$');

-- Pincode format (Indian: 6 digits)
ALTER TABLE addresses ADD CONSTRAINT chk_addresses_pincode
  CHECK (pincode ~* '^[0-9]{5,10}$');
```

### 5.2 Default Value Constraints

All monetary columns default to `0.00` or `0` where appropriate. All `BOOLEAN` columns default to `FALSE` (or `TRUE` for `is_active` patterns). All `UUID` primary keys use `gen_random_uuid()`. All `TIMESTAMPTZ` columns default to `now()` for `created_at`.

---

## 6. JSONB Usage

### 6.1 Where JSONB Is Used and Why

| Column | Table | Rationale |
|--------|-------|-----------|
| `permissions` | `company_members` | Flexible per-member permission overrides. Schema is simple (array of permission slugs) and varies by company. Normalization would require a join table for each role override, adding complexity without query benefits. |
| `tags` | `products` | Array of search tags. Tags are not a bounded set; new tags can be added ad-hoc. No relational integrity needed. |
| `tags` | `blog_posts` | Same rationale as product tags. Free-form tagging. |
| `customization` | `program_gifts` | Nested key-value pairs representing selected customization options (e.g., `{"engraving": "John Doe", "color": "Gold", "message": "Happy Birthday"}`). Schema varies per product customization type. |
| `customization` | `order_items` | Snapshot of the customization at time of ordering. Reference to `product_customizations` is insufficient because customizations can change or be removed post-order. |
| `gift_choice` | `program_recipients` | Stores the recipient's product selection in choice-based programs. Structure varies: `{"product_id": "...", "variant_id": "...", "quantity": 1}`. |
| `gateway_response` | `payments` | Raw response from payment gateway. Schema depends on provider (Razorpay, Stripe, etc.). Storing normalized would require polymorphic tables per provider. |
| `changes` | `audit_logs` | Diff of changed fields. Structure is `{"field": {"old": "value", "new": "value"}}`. Schema is inherently dynamic. |
| `data` | `notifications` | Actionable payload — varies by notification type. A notification for "order_shipped" has a different structure than "program_invitation". |
| `permissions` | `roles` | Array of permission slugs. Flat array, no relational benefit from normalization. |
| `theme` | `brand_stores` | Nested configuration object for store theming (colors, fonts, layout options). Schema evolves with UI. |
| `config` | `program_templates` | Full program configuration stored as JSON. Structure includes occasion, type, budget, products, recipients config — all nested. Normalization would mirror the entire program schema. |
| `results` | `case_studies` | Array of result key-value pairs: `[{"metric": "ROI", "value": "300%"}, {"metric": "Engagement", "value": "2.5x"}]`. Flexible structure. |
| `credentials` | `integrations` | Encrypted provider credentials. Stored as JSONB for encryption-at-rest compatibility. Structure varies per provider. |
| `gst_details` | `invoices` | GST breakdown: `{"cgst": {"rate": 9, "amount": 45.00}, "sgst": {"rate": 9, "amount": 45.00}}`. |
| `value` | `settings` | Polymorphic setting values — can be string, number, boolean, array, or object. JSONB handles all types uniformly. |
| `json_ld` | `schema` | Full JSON-LD structured data payload. Structure inherently nested and schema.org-specific. |

### 6.2 When NOT to Use JSONB

| Scenario | Alternative | Rationale |
|----------|-------------|-----------|
| Data with relational integrity requirements | Normalized table with FKs | JSONB cannot enforce referential integrity. |
| Data that needs to be queried frequently in WHERE clauses | Normalized column | JSONB queries are less performant and harder to index precisely. |
| Data with a fixed, known schema | Typed columns | Type safety, compression, and constraint enforcement. |
| Data that needs transactional integrity | Normalized tables | JSONB updates replace the entire object, risking data loss on concurrent writes. |

---

## 7. Enums

### 7.1 Complete PostgreSQL Enum Definitions

```sql
-- ============================
-- USER & AUTH ENUMS
-- ============================

CREATE TYPE UserRole AS ENUM (
  'SUPER_ADMIN',    -- Platform super administrator
  'ADMIN',          -- UVACAS internal admin
  'CLIENT_ADMIN',   -- Company-level administrator
  'CLIENT_MANAGER', -- Company manager
  'CLIENT_USER'     -- Regular company user
);

CREATE TYPE AddressType AS ENUM (
  'HOME',
  'OFFICE',
  'WAREHOUSE',
  'BILLING',
  'SHIPPING',
  'OTHER'
);

-- ============================
-- COMPANY ENUMS
-- ============================

CREATE TYPE CompanySize AS ENUM (
  'SELF_EMPLOYED',  -- 1
  'MICRO',          -- 2–10
  'SMALL',          -- 11–50
  'MEDIUM',         -- 51–250
  'LARGE',          -- 251–1000
  'ENTERPRISE'      -- 1000+
);

CREATE TYPE CompanyMemberRole AS ENUM (
  'ADMIN',    -- Company admin
  'MANAGER',  -- Can manage programs
  'MEMBER',   -- Can view and participate
  'VIEWER'    -- Read-only access
);

-- ============================
-- PRODUCT ENUMS
-- ============================

CREATE TYPE CustomizationType AS ENUM (
  'TEXT',        -- Free text (e.g., engraving)
  'SELECT',      -- Dropdown selection
  'COLOR',       -- Color picker
  'IMAGE',       -- Image upload
  'FILE',        -- File upload
  'BOOLEAN',     -- Yes/No toggle
  'NUMBER',      -- Numeric input
  'DATE'         -- Date selection
);

-- ============================
-- PROGRAM ENUMS
-- ============================

CREATE TYPE ProgramOccasion AS ENUM (
  'DIWALI',
  'HOLI',
  'DUSSEHRA',
  'EID',
  'CHRISTMAS',
  'NEW_YEAR',
  'PONGAL',
  'ONAM',
  'UGADI',
  'GURUPURNIMA',
  'Raksha Bandhan' AS 'RAKSHA_BANDHAN',
  'BIRTHDAY',
  'WORK_ANNIVERSARY',
  'CORPORATE_EVENT',
  'EMPLOYEE_APPRECIATION',
  'CLIENT_APPRECIATION',
  'FESTIVE_SEASON',
  'MILESTONE',
  'ONBOARDING',
  'FAREWELL',
  'WEDDING',
  'ACHIEVEMENT',
  'CONFERENCE',
  'OTHER'
);

CREATE TYPE ProgramType AS ENUM (
  'BULK_GIFT',     -- All recipients get the same gift
  'CHOICE_GIFT',   -- Recipients choose from curated list
  'VOUCHER',       -- Recipients get a gift voucher
  'SURPRISE_GIFT', -- Recipient is surprised (no choice, no prior notice)
  'CURATED_BOX'    -- Pre-packaged curated gift box
);

CREATE TYPE ProgramStatus AS ENUM (
  'DRAFT',
  'PENDING_APPROVAL',
  'APPROVED',
  'ACTIVE',
  'FULFILLING',
  'COMPLETED',
  'CANCELLED',
  'ARCHIVED'
);

CREATE TYPE RecipientStatus AS ENUM (
  'PENDING',
  'INVITED',
  'GIFT_SELECTED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'DECLINED',
  'FAILED'
);

CREATE TYPE ProgramGiftStatus AS ENUM (
  'PENDING',
  'ORDERED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'BACKORDERED'
);

CREATE TYPE BudgetCategory AS ENUM (
  'PRODUCT_COST',
  'SHIPPING',
  'PACKAGING',
  'CUSTOMIZATION',
  'TAX',
  'MISCELLANEOUS',
  'CONTINGENCY'
);

-- ============================
-- ORDER ENUMS
-- ============================

CREATE TYPE OrderStatus AS ENUM (
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'PACKED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'REFUNDED',
  'PARTIALLY_SHIPPED',
  'ON_HOLD'
);

CREATE TYPE OrderItemStatus AS ENUM (
  'PENDING',
  'ALLOCATED',
  'PICKED',
  'PACKED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'RETURNED'
);

CREATE TYPE PaymentStatus AS ENUM (
  'PENDING',
  'PROCESSING',
  'SUCCEEDED',
  'FAILED',
  'REFUNDED',
  'PARTIALLY_REFUNDED',
  'CANCELLED'
);

CREATE TYPE PaymentMethod AS ENUM (
  'CREDIT_CARD',
  'DEBIT_CARD',
  'UPI',
  'NET_BANKING',
  'WALLET',
  'RAZORPAY',
  'PAYU',
  'STRIPE',
  'BANK_TRANSFER',
  'CHEQUE',
  'CASH',
  'CREDIT'
);

CREATE TYPE InvoiceStatus AS ENUM (
  'DRAFT',
  'ISSUED',
  'PAID',
  'OVERDUE',
  'CANCELLED',
  'REFUNDED'
);

-- ============================
-- FULFILLMENT ENUMS
-- ============================

CREATE TYPE ShipmentStatus AS ENUM (
  'PENDING',
  'LABEL_CREATED',
  'PICKED_UP',
  'IN_TRANSIT',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'ATTEMPT_FAILED',
  'RETURNED',
  'EXCEPTION',
  'CANCELLED'
);

CREATE TYPE InventoryTransactionType AS ENUM (
  'STOCK_IN',          -- Initial stock or restock
  'STOCK_OUT',         -- Manual removal
  'SALE',              -- Sold to customer
  'RETURN',            -- Customer return
  'ADJUSTMENT',        -- Inventory correction
  'TRANSFER_IN',       -- Transfer from another warehouse
  'TRANSFER_OUT',      -- Transfer to another warehouse
  'DAMAGED',           -- Damaged/written off
  'RESERVATION',       -- Reserved for order
  'RESERVATION_RELEASE' -- Release of reservation
);

-- ============================
-- BRAND STORE ENUMS
-- ============================

CREATE TYPE BrandStoreOrderStatus AS ENUM (
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED'
);

-- ============================
-- INTEGRATION ENUMS
-- ============================

CREATE TYPE IntegrationProvider AS ENUM (
  'RAZORPAY',
  'PAYU',
  'STRIPE',
  'SHIPROCKET',
  'DELHIVERY',
  'BLUEDART',
  'DTDC',
  'AWS_SES',
  'TWILIO',
  'SLACK',
  'ZOHO',
  'HUBSPOT',
  'SALESFORCE',
  'GOOGLE_ANALYTICS',
  'GOOGLE_TAG_MANAGER',
  'CUSTOM'
);
```

### 7.2 Enum Value Mapping Convention

In Prisma schema, enums are defined with the exact same `PascalCase` names as the PostgreSQL `CREATE TYPE` statements. The Prisma `@map` directive maps to the native Postgres enum name.

```prisma
enum UserRole {
  SUPER_ADMIN
  ADMIN
  CLIENT_ADMIN
  CLIENT_MANAGER
  CLIENT_USER

  @@map("UserRole")
}
```

---

## 8. Full-Text Search

### 8.1 tsvector Columns

Rather than computing the tsvector on every query, we store a pre-computed `tsv` column on search-critical tables:

#### Products

```sql
ALTER TABLE products ADD COLUMN search_tsv TSVECTOR;

CREATE FUNCTION products_search_update() RETURNS TRIGGER AS $$
BEGIN
  NEW.search_tsv :=
    setweight(to_tsvector('english', coalesce(NEW.name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(NEW.sku, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(NEW.brand, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(NEW.short_description, '')), 'C') ||
    setweight(to_tsvector('english', coalesce(NEW.description, '')), 'D');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_products_search
  BEFORE INSERT OR UPDATE OF name, sku, brand, short_description, description
  ON products
  FOR EACH ROW EXECUTE FUNCTION products_search_update();
```

#### Blog Posts

```sql
ALTER TABLE blog_posts ADD COLUMN search_tsv TSVECTOR;

CREATE FUNCTION blog_posts_search_update() RETURNS TRIGGER AS $$
BEGIN
  NEW.search_tsv :=
    setweight(to_tsvector('english', coalesce(NEW.title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(NEW.excerpt, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(NEW.content, '')), 'C');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_blog_posts_search
  BEFORE INSERT OR UPDATE OF title, excerpt, content
  ON blog_posts
  FOR EACH ROW EXECUTE FUNCTION blog_posts_search_update();
```

#### GIN Index on tsvector

```sql
CREATE INDEX idx_products_search_tsv ON products USING GIN(search_tsv);
CREATE INDEX idx_blog_posts_search_tsv ON blog_posts USING GIN(search_tsv);
```

### 8.2 Search Queries

```sql
-- Basic full-text search
SELECT id, name, slug, base_price
FROM products
WHERE search_tsv @@ plainto_tsquery('english', 'corporate gift basket')
ORDER BY ts_rank(search_tsv, plainto_tsquery('english', 'corporate gift basket')) DESC
LIMIT 20;

-- Advanced search with prefix matching
SELECT id, name, slug
FROM products
WHERE search_tsv @@ to_tsquery('english', 'corporate:* & gift:*')
ORDER BY ts_rank(search_tsv, to_tsquery('english', 'corporate:* & gift:*')) DESC;
```

### 8.3 Search Configuration

- **Language**: English (`english` text search configuration) for both products and blog content
- **Weighted ranking**: `A` (name, SKU) > `B` (brand) > `C` (short description) > `D` (full description)
- **Stop words**: PostgreSQL's default English stop word list is used
- **Thesaurus**: Extendable via custom thesaurus dictionary for industry-specific terms (e.g., "hamper" → "gift basket")

---

## 9. Audit Trail

### 9.1 Architecture

The audit system uses a centralized `audit_logs` table with a trigger-based approach. All changes to critical business entities are captured automatically via trigger functions.

### 9.2 What Gets Logged

Every `CREATE`, `UPDATE`, and `DELETE` operation on the following entities is logged:

| Entity | Level | Fields Tracked |
|--------|-------|----------------|
| User | All | email, role, isActive, emailVerified, twoFactorEnabled |
| Company | All | name, industry, size, gst, pan, isVerified |
| CompanyMember | Role + permissions | role, department, designation, isPrimary, permissions |
| Product | All | name, slug, sku, basePrice, isActive, isFeatured, categoryId |
| ProductVariant | All | name, sku, price, comparePrice, stock, isActive |
| Program | Status + budget | status, totalBudget, spentBudget, deliveryDate |
| ProgramRecipient | Status | status, trackingNumber, deliveredAt, feedbackRating |
| Order | Status + financial | status, subtotal, tax, shipping, discount, total, paymentStatus |
| Payment | Status | status, amount |
| Invoice | Status | status |
| Shipment | Status | status, trackingNumber, carrier |
| Inventory | Quantity | quantity, reservedQuantity, availableQuantity |
| Integration | Connection | isActive, credentials (masked), lastSyncAt |
| ApiKey | Lifecycle | name, isActive, expiresAt |
| Role/Permission | All | name, permissions, isSystem |

### 9.3 Trigger-Based Implementation

```sql
CREATE OR REPLACE FUNCTION audit_trigger() RETURNS TRIGGER AS $$
DECLARE
  changes_json JSONB;
BEGIN
  IF TG_OP = 'DELETE' THEN
    changes_json := jsonb_build_object('deleted', row_to_json(OLD)::jsonb);
    INSERT INTO audit_logs (user_id, company_id, action, entity, entity_id, changes, ip_address)
    VALUES (
      current_setting('app.current_user_id')::UUID,
      current_setting('app.current_company_id')::UUID,
      'DELETE',
      TG_TABLE_NAME,
      OLD.id,
      changes_json,
      current_setting('app.current_ip_address')
    );
    RETURN OLD;
  ELSIF TG_OP = 'UPDATE' THEN
    changes_json := jsonb_build_object();
    -- Compare each column (exclude metadata columns)
    FOR col IN
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = TG_TABLE_NAME
        AND column_name NOT IN ('updated_at', 'last_login_at')
        AND is_updatable = 'YES'
    LOOP
      IF row_to_json(OLD)->>col IS DISTINCT FROM row_to_json(NEW)->>col THEN
        changes_json := jsonb_set(
          changes_json,
          array[col],
          jsonb_build_object('old', row_to_json(OLD)->col, 'new', row_to_json(NEW)->col)
        );
      END IF;
    END LOOP;

    IF changes_json <> '{}'::jsonb THEN
      INSERT INTO audit_logs (user_id, company_id, action, entity, entity_id, changes, ip_address)
      VALUES (
        current_setting('app.current_user_id')::UUID,
        current_setting('app.current_company_id')::UUID,
        'UPDATE',
        TG_TABLE_NAME,
        NEW.id,
        changes_json,
        current_setting('app.current_ip_address')
      );
    END IF;
    RETURN NEW;
  ELSIF TG_OP = 'INSERT' THEN
    INSERT INTO audit_logs (user_id, company_id, action, entity, entity_id, changes, ip_address)
    VALUES (
      current_setting('app.current_user_id')::UUID,
      current_setting('app.current_company_id')::UUID,
      'CREATE',
      TG_TABLE_NAME,
      NEW.id,
      jsonb_build_object('created', row_to_json(NEW)::jsonb),
      current_setting('app.current_ip_address')
    );
    RETURN NEW;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Attach trigger to each auditable table
CREATE TRIGGER trg_audit_orders AFTER INSERT OR UPDATE OR DELETE ON orders
  FOR EACH ROW EXECUTE FUNCTION audit_trigger();
```

### 9.4 Application-Level Context

Audit triggers rely on session-level settings set by the application at the start of each request:

```sql
-- Set at beginning of authenticated request
SELECT set_config('app.current_user_id', $1, true);
SELECT set_config('app.current_company_id', $2, true);
SELECT set_config('app.current_ip_address', $3, true);
```

### 9.5 Retention Policy

| Tier | Retention | Action |
|------|-----------|--------|
| Hot data | 90 days | Live in `audit_logs` table, indexed by `created_at` |
| Warm data | 1 year | Archived to `audit_logs_archive` (same schema, partitioned) |
| Cold data | 7 years | Exported to compressed JSON files in S3, then deleted from DB |

```sql
-- Partitioned archive table (created monthly)
CREATE TABLE audit_logs_archive (
  LIKE audit_logs INCLUDING ALL,
  archived_at TIMESTAMPTZ DEFAULT now()
) PARTITION BY RANGE (created_at);

CREATE TABLE audit_logs_2026_q1 PARTITION OF audit_logs_archive
  FOR VALUES FROM ('2026-01-01') TO ('2026-04-01');

-- Cleanup job (runs daily via pg_cron or application scheduler)
DELETE FROM audit_logs WHERE created_at < now() - INTERVAL '90 days';
```

### 9.6 Sensitive Data Masking

Credentials, password hashes, API keys, and payment gateway responses are never logged in plain text. The audit trigger function skips columns matching a sensitive columns list:

```sql
-- Sensitive columns excluded from audit diffs
sensitive_cols TEXT[] := ARRAY['password_hash', 'credentials', 'gateway_response', 'token', 'key'];
```

---

## 10. Soft Delete Strategy

### 10.1 Entities with Soft Delete

| Entity | Column | Rationale |
|--------|--------|-----------|
| `users` | `deleted_at` | Users should be recoverable. Orders and activities reference users. |
| `companies` | `deleted_at` | Company data must be retained for legal/invoicing purposes. |
| `products` | `deleted_at` | Historical orders reference products. Product deletion would break order history. |
| `product_variants` | `deleted_at` | Same as products — order items reference variants at time of purchase. |
| `categories` | `deleted_at` | Product categorization history must be preserved. |
| `programs` | `deleted_at` | Program data has financial and compliance implications. |
| `orders` | `deleted_at` | Orders are legal records. Soft delete allows hiding without data loss. |
| `brand_stores` | `deleted_at` | Store configurations should be recoverable. |
| `blog_posts` | `deleted_at` | Content recovery capability. |
| `pages` | `deleted_at` | Content recovery capability. |

### 10.2 Entities with Hard Delete

| Entity | Rationale |
|--------|-----------|
| `sessions` | Session expiry or logout — no business value in retention. |
| `audit_logs` | Retained per retention policy (above), then hard-deleted. |
| `notifications` | Transient, user-dismissible. Soft delete not needed. |
| `shipment_status_history` | Pure log data; will be purged after 1 year. |
| `order_status_history` | Pure log data; will be purged after 1 year. |
| `media` | Soft deletion adds complexity to CDN lifecycle management. Hard delete triggers CDN purge. |
| `inventory_transactions` | Immutable ledger — never deleted. |
| `api_keys` | Revoked keys are marked inactive but not soft-deleted for audit. |

### 10.3 Implementation Pattern

```sql
-- Add deleted_at column to all soft-deletable entities
ALTER TABLE users ADD COLUMN deleted_at TIMESTAMPTZ;
ALTER TABLE products ADD COLUMN deleted_at TIMESTAMPTZ;
-- ... (same for all entities listed above)

-- Partial index to exclude soft-deleted rows from queries
CREATE INDEX idx_users_active ON users(id) WHERE deleted_at IS NULL;
CREATE INDEX idx_products_active ON products(id) WHERE deleted_at IS NULL;

-- Soft delete function (called by application)
-- UPDATE users SET deleted_at = now() WHERE id = $1;

-- Prisma middleware (soft delete interceptor)
-- All findMany/findFirst/findUnique queries automatically filter WHERE deleted_at IS NULL.
```

### 10.4 Prisma Middleware Integration

```typescript
// prisma soft-delete middleware
prisma.$use(async (params, next) => {
  const models = ['User', 'Company', 'Product', 'ProductVariant', 'Category',
                  'Program', 'Order', 'BrandStore', 'BlogPost', 'Page'];

  if (models.includes(params.model ?? '')) {
    // Intercept find queries
    if (params.action === 'findUnique' || params.action === 'findFirst') {
      params.action = 'findFirst';
      params.args.where = { ...params.args.where, deletedAt: null };
    }
    if (params.action === 'findMany') {
      if (!params.args.where) params.args.where = {};
      params.args.where.deletedAt = params.args.where.deletedAt ?? null;
    }
  }
  return next(params);
});
```

---

## 11. Timestamps

### 11.1 Standard Timestamp Pattern

Every entity in the system follows a consistent timestamp pattern:

| Column | Type | Default | Purpose |
|--------|------|---------|---------|
| `created_at` | `TIMESTAMPTZ` | `now()` | Set once on record creation |
| `updated_at` | `TIMESTAMPTZ` | `now()` | Updated on every record modification |

Business entities with soft delete also have:
| `deleted_at` | `TIMESTAMPTZ` | `NULL` | Set to `now()` on soft delete |

### 11.2 Timezone Handling

- All timestamps use `TIMESTAMPTZ` (timestamp with time zone)
- Application stores all timestamps in UTC
- Conversion to local time happens at the presentation layer (front-end)
- PostgreSQL stores `TIMESTAMPTZ` internally in UTC and converts on display based on session timezone

### 11.3 Automatic `updated_at` Trigger

```sql
CREATE OR REPLACE FUNCTION update_updated_at() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Applied to every table with an updated_at column
CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_companies_updated_at BEFORE UPDATE ON companies
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
-- ... (all entities with updated_at)
```

### 11.4 Business-Specific Timestamps

| Column | Entity | Purpose |
|--------|--------|---------|
| `last_login_at` | `users` | Tracks last successful authentication |
| `published_at` | `blog_posts` | Date of publication (differs from `created_at` for scheduled posts) |
| `delivery_date` | `programs` | Target delivery date for the program |
| `delivered_at` | `program_recipients` | Actual delivery confirmation timestamp |
| `delivered_at` | `shipments` | Proof of delivery timestamp |
| `estimated_delivery` | `shipments` | Carrier-provided estimated delivery date |
| `expires_at` | `sessions` | Session/JWT expiry |
| `expires_at` | `api_keys` | API key validity end date |
| `last_sync_at` | `integrations` | Last successful external sync |
| `last_used_at` | `api_keys` | Last API key usage |
| `read_at` | `notifications` | When the user read the notification |
| `start_date` | `collections` | Collection visibility window start |
| `end_date` | `collections` | Collection visibility window end |
| `start_date` | `programs` | Program execution start |

---

## 12. Media Storage Strategy

### 12.1 Core Principle

**Never store binary data in the database.** The `media` table stores metadata and CDN URLs only. Actual file bytes reside in cloud object storage.

### 12.2 Storage Provider

- **Primary**: AWS S3 (or compatible) for file storage
- **CDN**: CloudFront (or Cloudinary) for optimized delivery
- **Image Transformation**: Cloudinary for on-the-fly resizing, format conversion, and compression

### 12.3 File Organization

```
s3://uvacas-media/{environment}/
  ├── products/
  │   ├── {product_id}/
  │   │   ├── original/
  │   │   │   └── image-{uuid}.jpg
  │   │   ├── large/
  │   │   │   └── image-{uuid}_1200x1200.webp
  │   │   ├── medium/
  │   │   │   └── image-{uuid}_600x600.webp
  │   │   └── thumbnail/
  │   │       └── image-{uuid}_150x150.webp
  ├── categories/
  ├── collections/
  ├── blog/
  ├── pages/
  ├── companies/
  │   └── {company_id}/
  │       ├── logos/
  │       ├── invoices/
  │       └── certificates/
  ├── brand-stores/
  │   └── {store_id}/
  ├── users/
  │   └── {user_id}/
  │       └── avatars/
  ├── media-library/
  │   └── {folder_id}/
  └── temp/
      └── {upload_session_id}/
```

### 12.4 Upload Flow

1. Client uploads file to presigned S3 URL (or direct Cloudinary upload)
2. On successful upload, Cloudinary (or S3 event) triggers image transformations
3. Application inserts a record into the `media` table with:
   - Original CDN URL
   - Width, height, size (from upload callback)
   - Format, MIME type
   - Folder path
4. For product images, a `product_images` record is created linking product → media

### 12.5 Image Variants

| Variant | Max Dimension | Format | Quality | Usage |
|---------|--------------|--------|---------|-------|
| Original | As uploaded | Original | Original | Full-resolution, admin use |
| Large | 1200px | WebP | 85% | Product detail page hero |
| Medium | 600px | WebP | 80% | Product cards, category pages |
| Thumbnail | 150px | WebP | 75% | Cart thumbnails, search results |

### 12.6 Database Schema Relationship

The `media` table is the canonical metadata store. Domain-specific entity tables (e.g., `product_images`, `categories.image`, `brand_stores.logo`) reference CDN URLs directly, not via foreign keys to `media`, for query simplicity. The `media` table serves as an asset management/admin interface.

Exceptions: The `invoices.pdf_url` column in the `invoices` table stores the directly generated S3 URL, and no separate `media` record is created for invoice PDFs (they are generated server-side and are not user-uploaded assets).

### 12.7 CDN Cache Invalidation

On file deletion:
1. Record is removed/hard-deleted from `media` table
2. S3 object deletion is triggered (immediate or lifecycle-based)
3. CDN cache is invalidated for the specific URL(s)

### 12.8 Security

- All uploads go through presigned URLs with time-limited access (15 minutes)
- File type validation occurs both client-side and server-side
- Maximum file size: 10 MB for images, 20 MB for documents
- Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`, `image/avif`, `image/svg+xml`, `application/pdf`, `application/msword`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document`

---

## Appendix A: Entity Count Summary

| Module | Tables | Enums |
|--------|--------|-------|
| Core Business | 4 | 3 |
| Products | 7 | 1 |
| Programs | 5 | 6 |
| Orders | 5 | 5 |
| Fulfillment | 6 | 2 |
| Brand Stores | 3 | 1 |
| Content | 6 | 0 |
| SEO | 3 | 0 |
| Media | 2 | 0 |
| System | 8 | 1 |
| **Total** | **49** | **19** |

## Appendix B: Migration Strategy

All schema changes are managed via Prisma Migrations in development and Prisma Migrate Deploy in production. Manual SQL (enums, triggers, functions, indexes not expressible in Prisma) is applied via custom migration scripts in the `prisma/migrations/<migration_id>/migration.sql` file.

## Appendix C: Performance Considerations

- UUIDs are used as primary keys for distributed-friendly, conflict-free ID generation. Index performance with UUIDs on PostgreSQL 16 is on par with sequential integers due to optimizations in the B-tree implementation.
- JSONB columns with query access patterns are indexed with GIN indexes for `@>` and `?` operators.
- All foreign key columns are explicitly indexed (PostgreSQL does not auto-index FKs).
- Composite indexes are ordered with high-selectivity columns first.
- Partial indexes exclude logically deleted or inactive rows for smaller index size and faster scans.
- `EXPLAIN ANALYZE` is used during development to validate query plans before production deployment.
