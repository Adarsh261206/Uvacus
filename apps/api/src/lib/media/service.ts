import { createHash, randomUUID } from "node:crypto";

import type { PrismaClient } from "@uvacas/database";
import type { Logger } from "pino";

import type { StorageProvider, UploadResult } from "./provider.interface.js";

export interface MediaUploadInput {
  buffer: Buffer;
  originalFilename: string;
  mimeType: string;
  module: "products" | "categories" | "blogs" | "brands" | "testimonials" | "logos" | "company" | "general";
  altText?: string;
  companyId?: string;
}

export interface MediaServiceDeps {
  storage: StorageProvider;
  prisma: PrismaClient;
  logger: Logger;
}

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"];

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const MAGIC_SIGNATURES: Record<string, string[]> = {
  "image/jpeg": ["FFD8FFE0", "FFD8FFE1", "FFD8FFE2"],
  "image/png": ["89504E47"],
  "image/webp": ["52494646"],
  "image/gif": ["47494638"],
  "image/svg+xml": ["3C3F786D", "3C737667"],
};

function validateFile(buffer: Buffer, mimeType: string): void {
  if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
    throw new Error(`Unsupported file type: ${mimeType}`);
  }
  if (buffer.length > MAX_FILE_SIZE) {
    throw new Error(`File too large: ${buffer.length} bytes (max 10MB)`);
  }

  const magicBytes = buffer.subarray(0, 4).toString("hex").toUpperCase();
  const valid = MAGIC_SIGNATURES[mimeType]?.some((sig) => magicBytes.startsWith(sig));
  if (!valid) {
    throw new Error("File content does not match MIME type");
  }
}

const STORAGE_FORMATS = ["webp", "thumbnail"] as const;

const RESPONSIVE_SIZES = [
  { width: 400, fit: "inside" as const },
  { width: 800, fit: "inside" as const },
  { width: 1200, fit: "inside" as const },
  { width: 150, height: 150, fit: "cover" as const },
];

export function createMediaService(deps: MediaServiceDeps) {
  async function upload(input: MediaUploadInput): Promise<{
    id: string;
    filePath: string;
    url: string;
    width?: number;
    height?: number;
    thumbnailUrl?: string;
    webpUrl?: string;
    responsiveUrls: { width: number; path: string }[];
  }> {
    validateFile(input.buffer, input.mimeType);

    const sha256Hash = createHash("sha256").update(input.buffer).digest("hex");

    const existing = await deps.prisma.media.findFirst({
      where: { sha256_hash: sha256Hash, deleted_at: null },
    });
    if (existing) {
      await deps.prisma.media.update({
        where: { id: existing.id },
        data: { usage_count: { increment: 1 }, last_used_at: new Date() },
      });
      deps.logger.info({ mediaId: existing.id }, "Deduplicated media upload");
      return {
        id: existing.id,
        filePath: existing.file_path,
        url: deps.storage.getUrl(existing.file_path),
        width: existing.width ?? undefined,
        height: existing.height ?? undefined,
        thumbnailUrl: existing.thumbnail_path ? deps.storage.getUrl(existing.thumbnail_path) : undefined,
        webpUrl: existing.webp_path ? deps.storage.getUrl(existing.webp_path) : undefined,
        responsiveUrls: (existing.responsive_sizes as { width: number; path: string }[]) ?? [],
      };
    }

    const ext = input.originalFilename.split(".").pop() ?? "bin";
    const uuid = randomUUID();
    const originalPath = `${input.module}/${uuid}.${ext}`;

    const uploaded: UploadResult = await deps.storage.upload(input.buffer, originalPath, {
      mimeType: input.mimeType,
    });

    let hasThumbnail = false;
    let thumbnailPath: string | undefined;
    let hasWebp = false;
    let webpPath: string | undefined;
    const responsiveSizes: { width: number; path: string }[] = [];

    if (input.mimeType.startsWith("image/") && input.mimeType !== "image/svg+xml") {
      const variants = await deps.storage.generateVariants(originalPath, {
        formats: [...STORAGE_FORMATS],
        sizes: [...RESPONSIVE_SIZES],
      });

      for (const v of variants.variants) {
        if (v.format === "thumbnail") {
          hasThumbnail = true;
          thumbnailPath = v.path;
        } else {
          hasWebp = true;
          if (v.width === 1200) {
            webpPath = v.path;
          }
          responsiveSizes.push({ width: v.width, path: v.path });
        }
      }
    }

    const media = await deps.prisma.media.create({
      data: {
        company_id: input.companyId,
        module: input.module,
        original_filename: input.originalFilename,
        file_path: originalPath,
        mime_type: input.mimeType,
        size_bytes: uploaded.size,
        width: uploaded.width,
        height: uploaded.height,
        sha256_hash: sha256Hash,
        has_thumbnail: hasThumbnail,
        has_webp: hasWebp,
        thumbnail_path: thumbnailPath,
        webp_path: webpPath,
        responsive_sizes: responsiveSizes,
        alt_text: input.altText,
        usage_count: 1,
        last_used_at: new Date(),
      },
    });

    deps.logger.info({ mediaId: media.id, module: input.module, size: uploaded.size }, "Media uploaded");

    return {
      id: media.id,
      filePath: originalPath,
      url: deps.storage.getUrl(originalPath),
      width: uploaded.width,
      height: uploaded.height,
      thumbnailUrl: thumbnailPath ? deps.storage.getUrl(thumbnailPath) : undefined,
      webpUrl: webpPath ? deps.storage.getUrl(webpPath) : undefined,
      responsiveUrls: responsiveSizes,
    };
  }

  async function deleteMedia(mediaId: string): Promise<void> {
    const media = await deps.prisma.media.findUniqueOrThrow({
      where: { id: mediaId },
    });
    await deps.storage.delete(media.file_path);
    await deps.prisma.media.update({
      where: { id: mediaId },
      data: { deleted_at: new Date(), usage_count: { decrement: 1 } },
    });
    deps.logger.info({ mediaId }, "Media deleted");
  }

  async function moveMedia(mediaId: string, newModule: string): Promise<void> {
    const media = await deps.prisma.media.findUniqueOrThrow({
      where: { id: mediaId },
    });
    const newPath = `${newModule}/${media.file_path.split("/").pop()}`;
    await deps.storage.move(media.file_path, newPath);
    await deps.prisma.media.update({
      where: { id: mediaId },
      data: { file_path: newPath, module: newModule as MediaUploadInput["module"] },
    });
  }

  async function detectOrphans(): Promise<number> {
    const orphans = await deps.prisma.media.findMany({
      where: {
        usage_count: 0,
        is_orphan: false,
        deleted_at: null,
      },
    });

    for (const media of orphans) {
      await deps.prisma.media.update({
        where: { id: media.id },
        data: { is_orphan: true, orphan_detected_at: new Date() },
      });
    }

    return orphans.length;
  }

  async function cleanupOrphans(olderThanDays: number = 30): Promise<number> {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - olderThanDays);

    const orphans = await deps.prisma.media.findMany({
      where: {
        is_orphan: true,
        orphan_detected_at: { lte: cutoff },
        deleted_at: null,
      },
    });

    for (const media of orphans) {
      await deps.storage.delete(media.file_path);
      await deps.prisma.media.update({
        where: { id: media.id },
        data: { deleted_at: new Date(), is_orphan: false },
      });
    }

    deps.logger.info({ count: orphans.length }, "Orphaned media cleaned up");
    return orphans.length;
  }

  async function getStorageAnalytics(): Promise<{
    totalFiles: number;
    totalSizeBytes: number;
    byMimeType: Record<string, { count: number; size: number }>;
  }> {
    const all = await deps.prisma.media.findMany({
      where: { deleted_at: null },
      select: { mime_type: true, size_bytes: true },
    });

    const totalFiles = all.length;
    const totalSizeBytes = all.reduce((acc, m) => acc + m.size_bytes, 0);
    const byMimeType: Record<string, { count: number; size: number }> = {};

    for (const m of all) {
      const entry = byMimeType[m.mime_type] ?? { count: 0, size: 0 };
      entry.count++;
      entry.size += m.size_bytes;
      byMimeType[m.mime_type] = entry;
    }

    return { totalFiles, totalSizeBytes, byMimeType };
  }

  async function updateAltText(mediaId: string, altText: string): Promise<void> {
    await deps.prisma.media.update({
      where: { id: mediaId },
      data: { alt_text: altText },
    });
  }

  return {
    upload,
    delete: deleteMedia,
    move: moveMedia,
    detectOrphans,
    cleanupOrphans,
    getStorageAnalytics,
    updateAltText,
  };
}

export type MediaService = ReturnType<typeof createMediaService>;
