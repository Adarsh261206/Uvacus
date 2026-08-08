/**
 * PM2 ecosystem for UVACAS (web + api)
 *
 * Run from repo root (as CloudPanel site user):
 *   pm2 startOrReload deploy/ecosystem.config.cjs
 *
 * Env vars are loaded from ../.env.production (repo root).
 */
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const ENV_FILE = path.join(ROOT, ".env.production");

const env = {};
if (fs.existsSync(ENV_FILE)) {
  for (const line of fs.readFileSync(ENV_FILE, "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (match) {
      env[match[1]] = match[2].replace(/^["']|["']$/g, "");
    }
  }
}
env.NODE_ENV = "production";

module.exports = {
  apps: [
    {
      name: "uvacas-web",
      cwd: path.join(ROOT, "apps/web"),
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3000",
      env,
      instances: 1,
      autorestart: true,
      max_memory_restart: "700M",
      out_file: "/dev/null",
      error_file: "/dev/null",
    },
    {
      name: "uvacas-api",
      cwd: path.join(ROOT, "apps/api"),
      script: "dist/index.js",
      env,
      instances: 1,
      autorestart: true,
      max_memory_restart: "500M",
      out_file: "/dev/null",
      error_file: "/dev/null",
    },
  ],
};
