-- Database user roles for principle of least privilege
-- Run as superuser

-- Application runtime user (no DDL)
-- CREATE USER uvacas_app WITH PASSWORD '...';
-- GRANT CONNECT ON DATABASE uvacas TO uvacas_app;
-- GRANT USAGE ON SCHEMA public TO uvacas_app;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO uvacas_app;
-- GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO uvacas_app;

-- Migration user (short-lived, DDL + DML)
-- CREATE USER uvacas_migrator WITH PASSWORD '...';
-- GRANT ALL PRIVILEGES ON DATABASE uvacas TO uvacas_migrator;

-- Read-only analytics user
-- CREATE USER uvacas_readonly WITH PASSWORD '...';
-- GRANT CONNECT ON DATABASE uvacas TO uvacas_readonly;
-- GRANT USAGE ON SCHEMA public TO uvacas_readonly;
-- GRANT SELECT ON ALL TABLES IN SCHEMA public TO uvacas_readonly;

-- Admin user (DBA operations)
-- CREATE USER uvacas_admin WITH PASSWORD '...';
-- GRANT ALL PRIVILEGES ON DATABASE uvacas TO uvacas_admin;
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO uvacas_admin;

-- Default privileges for future tables
-- ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO uvacas_app;
-- ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO uvacas_readonly;
