#!/usr/bin/env bash
# ============================================================
# UVACAS — Deploy script. Run as the CloudPanel SITE USER
# from the site root (the folder where you uploaded the code):
#
#   ssh <site-user>@<server-ip>
#   cd ~/htdocs/<yourdomain.com>
#   bash deploy/deploy.sh
#
# Prerequisites (already done, see deploy guide):
#   - PostgreSQL running (deploy/setup-postgres.sh as root)
#   - .env.production present in repo root
#   - Node.js >= 22 available (CloudPanel Node.js site)
# ============================================================
set -euo pipefail

NODE_REQUIRED=22
APP_PORT_WEB="${APP_PORT_WEB:-3000}"
APP_PORT_API="${APP_PORT_API:-3001}"

echo ">> Node version check..."
node --version 2>/dev/null || { echo "ERROR: Node.js not found. Create this site as a Node.js site in CloudPanel (Node 22)."; exit 1; }
NODE_MAJOR=$(node -e "console.log(process.versions.node.split('.')[0])")
if [ "$NODE_MAJOR" -lt "$NODE_REQUIRED" ]; then
  echo "ERROR: Node >= $NODE_REQUIRED required, found $(node --version). Use CloudPanel Node.js tab to switch to 22 LTS."
  exit 1
fi

echo ">> Checking .env.production..."
if [ ! -f ".env.production" ]; then
  echo "ERROR: .env.production missing in repo root."
  echo "Copy from .env.production.example and fill in real values first."
  exit 1
fi

echo ">> Installing pnpm..."
if ! command -v pnpm &>/dev/null; then
  npm install -g pnpm@10.20.0
fi
pnpm --version

echo ">> Installing dependencies (frozen lockfile)..."
pnpm install --frozen-lockfile

echo ">> Generating Prisma client..."
pnpm db:generate

echo ">> Applying database migrations..."
pnpm db:migrate:deploy

echo ">> Building apps (web + api)..."
pnpm build

echo ">> Ensuring PM2..."
if ! command -v pm2 &>/dev/null; then
  npm install -g pm2@latest
fi

echo ">> Starting/restarting processes..."
pm2 startOrReload deploy/ecosystem.config.cjs
pm2 save

echo ""
echo "=========================================================="
echo "  DEPLOY DONE."
echo "  Web:  http://127.0.0.1:${APP_PORT_WEB}  (uvacas-web)"
echo "  API:  http://127.0.0.1:${APP_PORT_API}  (uvacas-api)"
echo "  Health check: curl http://127.0.0.1:${APP_PORT_API}/health"
echo "  Logs:  pm2 logs uvacas-web / pm2 logs uvacas-api"
echo "=========================================================="
