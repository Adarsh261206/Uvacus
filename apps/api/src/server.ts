import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger as honoLogger } from "hono/logger";
import { secureHeaders } from "hono/secure-headers";
import pino from "pino";

import { authRouter } from "./auth/router.js";
import { prisma } from "./lib/prisma.js";

const logger = pino({ name: "uvacas-api" });
export const app = new Hono();

const allowedOrigins = (process.env.CORS_ORIGINS ?? "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use("*", cors({ origin: allowedOrigins, credentials: true }));
app.use("*", honoLogger());
app.use("*", secureHeaders());

app.get("/health", (c) => c.json({ status: "ok", timestamp: new Date().toISOString() }));

app.route("/api/v1/auth", authRouter);

const PORT = parseInt(process.env.API_PORT ?? "3001", 10);

if (!process.env.VITEST) {
  serve({ fetch: app.fetch, port: PORT }, (info) => {
    logger.info({ port: info.port }, "UVACAS API server started");
  });

  async function gracefulShutdown() {
    logger.info("Shutting down...");
    await prisma.$disconnect();
    process.exit(0);
  }

  process.on("SIGTERM", gracefulShutdown);
  process.on("SIGINT", gracefulShutdown);
  process.on("unhandledRejection", (reason) => {
    logger.error({ reason }, "Unhandled rejection");
  });
  process.on("uncaughtException", (error) => {
    logger.fatal({ error }, "Uncaught exception");
    process.exit(1);
  });
}
