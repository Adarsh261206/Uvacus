-- Advanced Indexes: BRIN, GIN, covering, partial unique, composite
-- Applied after Prisma schema migration

-- BRIN indexes for append-heavy tables (space-efficient)
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at_brin ON audit_logs USING BRIN(created_at) WITH (pages_per_range = 32);
CREATE INDEX IF NOT EXISTS idx_inventory_transactions_created_at_brin ON inventory_transactions USING BRIN(created_at) WITH (pages_per_range = 32);
CREATE INDEX IF NOT EXISTS idx_order_status_history_created_at_brin ON order_status_history USING BRIN(created_at) WITH (pages_per_range = 32);
CREATE INDEX IF NOT EXISTS idx_shipment_status_history_created_at_brin ON shipment_status_history USING BRIN(created_at) WITH (pages_per_range = 32);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at_brin ON notifications USING BRIN(created_at) WITH (pages_per_range = 32);

-- GIN indexes for JSONB queries
CREATE INDEX IF NOT EXISTS idx_program_recipients_gift_choice ON program_recipients USING GIN(gift_choice jsonb_path_ops);
CREATE INDEX IF NOT EXISTS idx_order_items_customization ON order_items USING GIN(customization jsonb_path_ops);
CREATE INDEX IF NOT EXISTS idx_product_variants_attributes ON product_variants USING GIN(attributes jsonb_path_ops);

-- Covering indexes (include columns to avoid heap lookups)
CREATE INDEX IF NOT EXISTS idx_orders_list ON orders(company_id, status, created_at DESC) INCLUDE (id, order_number, total, payment_status);
CREATE INDEX IF NOT EXISTS idx_recipients_list ON program_recipients(program_id, status) INCLUDE (id, first_name, last_name);

-- Partial unique indexes for soft-delete (enables email/SKU reuse)
CREATE UNIQUE INDEX IF NOT EXISTS uq_users_email_active ON users(email) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_companies_slug_active ON companies(slug) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_products_slug_active ON products(slug) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_products_sku_active ON products(sku) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_product_variants_sku_active ON product_variants(sku) WHERE deleted_at IS NULL;

-- Composite indexes for common filtered queries
CREATE INDEX IF NOT EXISTS idx_programs_company_status ON programs(company_id, status) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_orders_company_payment ON orders(company_id, payment_status) WHERE deleted_at IS NULL;
