import type { StorageProvider } from "../provider.interface.js";

import { LocalStorageProvider } from "./local.js";

const STORAGE_PROVIDER_MAP: Record<string, () => StorageProvider> = {
  local: () => new LocalStorageProvider(),
};

export function createStorageProvider(driver?: string): StorageProvider {
  const resolved = driver ?? process.env.STORAGE_DRIVER ?? "local";
  const factory = STORAGE_PROVIDER_MAP[resolved];
  if (!factory) {
    throw new Error(`Unknown storage provider: ${resolved}`);
  }
  return factory();
}

export { LocalStorageProvider };
