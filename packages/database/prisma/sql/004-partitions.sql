-- Table partitioning setup (run after initial schema creation)

-- Note: These tables must be created as partitioned tables.
-- If using Prisma migrations, convert existing tables:
--   1. Rename existing table
--   2. Create partitioned table with same schema
--   3. Insert data from old table
--   4. Drop old table

-- Audit logs (partitioned by month)
-- CREATE TABLE audit_logs_partitioned (
--   LIKE audit_logs INCLUDING DEFAULTS INCLUDING CONSTRAINTS
-- ) PARTITION BY RANGE (created_at);
--
-- ALTER TABLE audit_logs RENAME TO audit_logs_old;
-- ALTER TABLE audit_logs_partitioned RENAME TO audit_logs;

-- Monthly partition template:
-- CREATE TABLE audit_logs_2026_07 PARTITION OF audit_logs
--   FOR VALUES FROM ('2026-07-01') TO ('2026-08-01');

-- Orders (partitioned by month, same pattern)
-- Order status history (partitioned by month, same pattern)
-- Notifications (partitioned by month, same pattern)
-- Inventory transactions (partitioned by month, same pattern)
-- Shipment status history (partitioned by month, same pattern)

-- Partition creation managed by cron job (1 month ahead + 3 month retention)
