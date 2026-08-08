-- Generated columns: race-condition-proof computed values

-- Inventory available quantity (eliminates CHECK race condition)
ALTER TABLE inventory ADD COLUMN IF NOT EXISTS available_quantity INTEGER
  GENERATED ALWAYS AS (quantity - reserved_quantity) STORED;

-- Order item total price (ensures financial integrity)
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS total_price DECIMAL(12,2)
  GENERATED ALWAYS AS (unit_price * quantity) STORED;
