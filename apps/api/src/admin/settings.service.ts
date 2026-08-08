import type { PrismaClient } from "@uvacas/database";

export interface SettingsServiceDeps {
  prisma: PrismaClient;
}

export function createSettingsService(deps: SettingsServiceDeps) {
  async function get(key: string): Promise<unknown> {
    const setting = await deps.prisma.platform_settings.findUnique({
      where: { key },
    });
    return setting?.value ?? null;
  }

  async function set(key: string, value: unknown, updatedById?: string): Promise<void> {
    await deps.prisma.platform_settings.upsert({
      where: { key },
      update: { value: value as never, updated_by_id: updatedById },
      create: { key, value: value as never, updated_by_id: updatedById },
    });
  }

  async function getAll(): Promise<Record<string, unknown>> {
    const all = await deps.prisma.platform_settings.findMany();
    const result: Record<string, unknown> = {};
    for (const s of all) {
      result[s.key] = s.value;
    }
    return result;
  }

  async function remove(key: string): Promise<void> {
    await deps.prisma.platform_settings.delete({ where: { key } });
  }

  async function listFeatureFlags() {
    return deps.prisma.feature_flags.findMany({
      orderBy: { key: "asc" },
    });
  }

  async function toggleFeatureFlag(flagId: string): Promise<void> {
    const flag = await deps.prisma.feature_flags.findUnique({
      where: { id: flagId },
    });
    if (!flag) throw new Error("Feature flag not found");

    await deps.prisma.feature_flags.update({
      where: { id: flagId },
      data: { enabled: !flag.enabled },
    });
  }

  return { get, set, getAll, remove, listFeatureFlags, toggleFeatureFlag };
}

export type SettingsService = ReturnType<typeof createSettingsService>;
