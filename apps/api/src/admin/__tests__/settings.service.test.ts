import type { PrismaClient } from "@uvacas/database";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { createSettingsService } from "../settings.service.js";

type SettingRecord = {
  id: string;
  key: string;
  value: unknown;
  updated_by_id: string | null;
  created_at: Date;
  updated_at: Date;
};

type FlagRecord = {
  id: string;
  key: string;
  name: string;
  description: string | null;
  enabled: boolean;
  rules: unknown;
  created_at: Date;
  updated_at: Date;
};

function setupTest() {
  const settings: SettingRecord[] = [];
  const flags: FlagRecord[] = [];
  let settingIdCounter = 1;
  const flagIdCounter = 1;

  const prisma = {
    platform_settings: {
      findUnique: vi.fn(async ({ where: { key } }: { where: { key: string } }) => {
        const setting = settings.find((s) => s.key === key);
        return setting ?? null;
      }),
      findMany: vi.fn(async () => [...settings]),
      upsert: vi.fn(
        async ({
          where: { key },
          update,
          create,
        }: {
          where: { key: string };
          update: Record<string, unknown>;
          create: Record<string, unknown>;
        }) => {
          const existing = settings.findIndex((s) => s.key === key);
          if (existing >= 0) {
            const prev = settings[existing] as SettingRecord;
            settings[existing] = {
              id: prev.id,
              key: prev.key,
              created_at: prev.created_at,
              value: update.value as never,
              updated_by_id: (update.updated_by_id as string) ?? null,
              updated_at: new Date(),
            };
            return settings[existing];
          }
          const record: SettingRecord = {
            id: `setting-${settingIdCounter++}`,
            key,
            value: create.value as never,
            updated_by_id: (create.updated_by_id as string) ?? null,
            created_at: new Date(),
            updated_at: new Date(),
          };
          settings.push(record);
          return record;
        },
      ),
      delete: vi.fn(async ({ where: { key } }: { where: { key: string } }) => {
        const idx = settings.findIndex((s) => s.key === key);
        if (idx >= 0) settings.splice(idx, 1);
      }),
    },
    feature_flags: {
      findMany: vi.fn(async () => [...flags]),
      findUnique: vi.fn(async ({ where: { id } }: { where: { id: string } }) => {
        return flags.find((f) => f.id === id) ?? null;
      }),
      update: vi.fn(
        async ({ where: { id }, data }: { where: { id: string }; data: Record<string, unknown> }) => {
          const idx = flags.findIndex((f) => f.id === id);
          if (idx === -1) throw new Error("Feature flag not found");
          flags[idx] = { ...flags[idx], ...data } as FlagRecord;
        },
      ),
    },
  };

  const settingsService = createSettingsService({
    prisma: prisma as unknown as PrismaClient,
  });

  return { settingsService, settings, flags, prisma, flagIdCounter };
}

describe("SettingsService", () => {
  let ctx: ReturnType<typeof setupTest>;

  beforeEach(() => {
    ctx = setupTest();
  });

  it("sets and gets a setting", async () => {
    await ctx.settingsService.set("password_policy", {
      minLength: 8,
      requireSpecialChar: true,
    });

    const value = await ctx.settingsService.get("password_policy");
    expect(value).toEqual({ minLength: 8, requireSpecialChar: true });
  });

  it("returns null for missing setting", async () => {
    const value = await ctx.settingsService.get("nonexistent");
    expect(value).toBeNull();
  });

  it("returns all settings", async () => {
    await ctx.settingsService.set("key1", "val1");
    await ctx.settingsService.set("key2", "val2");

    const all = await ctx.settingsService.getAll();
    expect(all.key1).toBe("val1");
    expect(all.key2).toBe("val2");
  });

  it("removes a setting", async () => {
    await ctx.settingsService.set("temp", "value");
    await ctx.settingsService.remove("temp");

    const value = await ctx.settingsService.get("temp");
    expect(value).toBeNull();
  });

  it("updates existing setting via upsert", async () => {
    await ctx.settingsService.set("theme", { color: "blue" });
    await ctx.settingsService.set("theme", { color: "red" }, "admin-1");

    const value = await ctx.settingsService.get("theme");
    expect(value).toEqual({ color: "red" });
  });
});
