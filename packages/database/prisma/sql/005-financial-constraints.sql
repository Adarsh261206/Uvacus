-- Financial integrity CHECK constraints

ALTER TABLE orders ADD CONSTRAINT IF NOT EXISTS chk_orders_total
  CHECK (total = subtotal + tax + shipping - discount AND total >= 0);

ALTER TABLE payments ADD CONSTRAINT IF NOT EXISTS chk_payments_amount
  CHECK (amount > 0);

ALTER TABLE invoices ADD CONSTRAINT IF NOT EXISTS chk_invoices_total
  CHECK (total = amount + tax);

ALTER TABLE product_variants ADD CONSTRAINT IF NOT EXISTS chk_variants_stock
  CHECK (stock >= 0);

ALTER TABLE inventory ADD CONSTRAINT IF NOT EXISTS chk_inventory_quantity
  CHECK (quantity >= 0 AND reserved_quantity >= 0 AND reserved_quantity <= quantity);
