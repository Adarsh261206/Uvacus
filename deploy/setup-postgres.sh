#!/usr/bin/env bash
# ============================================================
# UVACAS — Run this as ROOT (one-time server setup)
#   sudo bash deploy/setup-postgres.sh
# ============================================================
set -euo pipefail

DB_USER="${DB_USER:-uvacas}"
DB_NAME="${DB_NAME:-uvacas}"
DB_PASS="${DB_PASS:-}"

if [ -z "$DB_PASS" ]; then
  DB_PASS="$(openssl rand -hex 16)"
  echo ">> Generated database password: $DB_PASS"
  echo ">> SAVE THIS — go into .env.production -> DATABASE_URL"
fi

echo ">> Installing PostgreSQL..."
apt-get update -y
apt-get install -y postgresql postgresql-contrib

echo ">> Starting PostgreSQL..."
systemctl enable --now postgresql || service postgresql start

echo ">> Creating database user + database (idempotent)..."
sudo -u postgres psql -v ON_ERROR_STOP=1 <<SQL
DO \$\$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = '${DB_USER}') THEN
    CREATE ROLE ${DB_USER} LOGIN PASSWORD '${DB_PASS}';
  ELSE
    ALTER ROLE ${DB_USER} WITH LOGIN PASSWORD '${DB_PASS}';
  END IF;
END
\$\$;
SQL

sudo -u postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname='${DB_NAME}'" | grep -q 1 || \
  sudo -u postgres createdb -O "${DB_USER}" "${DB_NAME}"

echo ">> Granting privileges..."
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE ${DB_NAME} TO ${DB_USER};"

echo ">> Allowing local TCP connections (CloudPanel apps connect via 127.0.0.1)..."
PG_HBA="/etc/postgresql/$(ls /etc/postgresql | head -1)/main/pg_hba.conf"
grep -q "^host.*127.0.0.1/32.*scram-sha-256" "$PG_HBA" || \
  sed -i '/^host\s\+all\s\+all\s\+127.0.0.1\/32\s\+/s/peer\|md5/scram-sha-256/' "$PG_HBA"

systemctl restart postgresql

echo ""
echo "=========================================================="
echo "  DONE. Database '${DB_NAME}' + user '${DB_USER}' created."
echo "  DATABASE_URL=postgresql://${DB_USER}:${DB_PASS}@127.0.0.1:5432/${DB_NAME}?schema=public"
echo "=========================================================="
