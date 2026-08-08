-- RLS Policies: Multi-tenant data isolation (defense-in-depth)
-- Applied after Prisma schema migration

-- Enable pgcrypto extension
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Enable RLS on tenant-scoped tables
ALTER TABLE programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE program_recipients ENABLE ROW LEVEL SECURITY;
ALTER TABLE program_budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE program_gifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE brand_stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE brand_store_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_transactions ENABLE ROW LEVEL SECURITY;

-- Session-level context set by Prisma middleware
-- SET app.current_company_id = '...';
-- SET app.current_user_role = '...';

-- Tenant isolation policy (applied to each RLS-enabled table)
CREATE POLICY tenant_isolation ON programs
  FOR ALL
  USING (company_id = current_setting('app.current_company_id')::UUID)
  WITH CHECK (company_id = current_setting('app.current_company_id')::UUID);

CREATE POLICY tenant_isolation ON orders
  FOR ALL
  USING (company_id = current_setting('app.current_company_id')::UUID)
  WITH CHECK (company_id = current_setting('app.current_company_id')::UUID);

CREATE POLICY tenant_isolation ON order_items
  FOR ALL
  USING (order_id IN (SELECT id FROM orders WHERE company_id = current_setting('app.current_company_id')::UUID));

CREATE POLICY tenant_isolation ON shipments
  FOR ALL
  USING (order_id IN (SELECT id FROM orders WHERE company_id = current_setting('app.current_company_id')::UUID));

CREATE POLICY tenant_isolation ON invoices
  FOR ALL
  USING (company_id = current_setting('app.current_company_id')::UUID)
  WITH CHECK (company_id = current_setting('app.current_company_id')::UUID);

CREATE POLICY tenant_isolation ON program_recipients
  FOR ALL
  USING (company_id = current_setting('app.current_company_id')::UUID)
  WITH CHECK (company_id = current_setting('app.current_company_id')::UUID);

CREATE POLICY tenant_isolation ON program_budgets
  FOR ALL
  USING (program_id IN (SELECT id FROM programs WHERE company_id = current_setting('app.current_company_id')::UUID));

CREATE POLICY tenant_isolation ON program_gifts
  FOR ALL
  USING (program_id IN (SELECT id FROM programs WHERE company_id = current_setting('app.current_company_id')::UUID));

CREATE POLICY tenant_isolation ON brand_stores
  FOR ALL
  USING (company_id = current_setting('app.current_company_id')::UUID)
  WITH CHECK (company_id = current_setting('app.current_company_id')::UUID);

CREATE POLICY tenant_isolation ON brand_store_orders
  FOR ALL
  USING (company_id = current_setting('app.current_company_id')::UUID)
  WITH CHECK (company_id = current_setting('app.current_company_id')::UUID);

CREATE POLICY tenant_isolation ON inventory
  FOR ALL
  USING (product_id IN (SELECT id FROM products WHERE company_id = current_setting('app.current_company_id')::UUID));

CREATE POLICY tenant_isolation ON inventory_transactions
  FOR ALL
  USING (product_id IN (SELECT id FROM products WHERE company_id = current_setting('app.current_company_id')::UUID));

-- Super admin bypass policy (applied to each RLS-enabled table)
CREATE POLICY super_admin_bypass ON programs
  FOR ALL
  USING (current_setting('app.current_user_role') = 'SUPER_ADMIN')
  WITH CHECK (true);

CREATE POLICY super_admin_bypass ON orders
  FOR ALL
  USING (current_setting('app.current_user_role') = 'SUPER_ADMIN')
  WITH CHECK (true);

CREATE POLICY super_admin_bypass ON order_items
  FOR ALL
  USING (current_setting('app.current_user_role') = 'SUPER_ADMIN')
  WITH CHECK (true);

CREATE POLICY super_admin_bypass ON shipments
  FOR ALL
  USING (current_setting('app.current_user_role') = 'SUPER_ADMIN')
  WITH CHECK (true);

CREATE POLICY super_admin_bypass ON invoices
  FOR ALL
  USING (current_setting('app.current_user_role') = 'SUPER_ADMIN')
  WITH CHECK (true);

CREATE POLICY super_admin_bypass ON program_recipients
  FOR ALL
  USING (current_setting('app.current_user_role') = 'SUPER_ADMIN')
  WITH CHECK (true);

CREATE POLICY super_admin_bypass ON program_budgets
  FOR ALL
  USING (current_setting('app.current_user_role') = 'SUPER_ADMIN')
  WITH CHECK (true);

CREATE POLICY super_admin_bypass ON program_gifts
  FOR ALL
  USING (current_setting('app.current_user_role') = 'SUPER_ADMIN')
  WITH CHECK (true);

CREATE POLICY super_admin_bypass ON brand_stores
  FOR ALL
  USING (current_setting('app.current_user_role') = 'SUPER_ADMIN')
  WITH CHECK (true);

CREATE POLICY super_admin_bypass ON brand_store_orders
  FOR ALL
  USING (current_setting('app.current_user_role') = 'SUPER_ADMIN')
  WITH CHECK (true);

CREATE POLICY super_admin_bypass ON inventory
  FOR ALL
  USING (current_setting('app.current_user_role') = 'SUPER_ADMIN')
  WITH CHECK (true);

CREATE POLICY super_admin_bypass ON inventory_transactions
  FOR ALL
  USING (current_setting('app.current_user_role') = 'SUPER_ADMIN')
  WITH CHECK (true);
