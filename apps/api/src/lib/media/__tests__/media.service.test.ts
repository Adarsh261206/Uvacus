import type { PrismaClient } from "@uvacas/database";
import type { Logger } from "pino";
import { describe, it, expect, vi, beforeEach } from "vitest";

import type { StorageProvider, UploadResult, VariantResult } from "../provider.interface.js";
import { createMediaService } from "../service.js";

function createMockStorageProvider(): StorageProvider {
  const store = new Map<string, Buffer>();

  return {
    upload: vi.fn(async (buffer: Buffer, path: string): Promise<UploadResult> => {
      store.set(path, buffer);
      return { path, size: buffer.length, width: 800, height: 600 };
    }),
    delete: vi.fn(async (path: string) => {
      store.delete(path);
    }),
    move: vi.fn(async (source: string, destination: string) => {
      const buf = store.get(source);
      if (buf) {
        store.set(destination, buf);
        store.delete(source);
      }
    }),
    copy: vi.fn(async (source: string, destination: string) => {
      const buf = store.get(source);
      if (buf) store.set(destination, buf);
    }),
    exists: vi.fn(async (path: string) => store.has(path)),
    getUrl: vi.fn((path: string) => `/uploads/${path}`),
    getMetadata: vi.fn(async () => ({ size: 0, mimeType: "image/jpeg" })),
    generateVariants: vi.fn(async (_sourcePath: string): Promise<VariantResult> => {
      return {
        variants: [
          { format: "webp", width: 400, height: 300, path: "test/abc_400w.webp", size: 20000 },
          { format: "webp", width: 800, height: 600, path: "test/abc_800w.webp", size: 40000 },
          { format: "webp", width: 1200, height: 900, path: "test/abc_1200w.webp", size: 60000 },
          { format: "thumbnail", width: 150, height: 150, path: "test/abc_150w.webp", size: 5000 },
        ],
      };
    }),
  };
}

type MediaRecord = {
  id: string;
  company_id: string | null;
  module: string;
  original_filename: string;
  file_path: string;
  mime_type: string;
  size_bytes: number;
  width: number | null;
  height: number | null;
  sha256_hash: string;
  has_thumbnail: boolean;
  has_webp: boolean;
  thumbnail_path: string | null;
  webp_path: string | null;
  responsive_sizes: unknown;
  alt_text: string | null;
  usage_count: number;
  last_used_at: Date | null;
  is_orphan: boolean;
  orphan_detected_at: Date | null;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
};

function setupTest() {
  const logger = {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    fatal: vi.fn(),
    debug: vi.fn(),
    trace: vi.fn(),
    silent: vi.fn(),
    child: vi.fn(() => logger),
    level: "info",
  } as unknown as Logger;

  const storage = createMockStorageProvider();

  const mediaRecords: MediaRecord[] = [];
  let nextId = 1;

  const prisma = {
    media: {
      findFirst: vi.fn(
        async ({ where }: { where: { sha256_hash?: string; deleted_at?: null; file_path?: string } }) => {
          return (
            mediaRecords.find(
              (m) =>
                (where.sha256_hash ? m.sha256_hash === where.sha256_hash : true) &&
                (where.deleted_at === null ? m.deleted_at === null : true),
            ) ?? null
          );
        },
      ),
      findUniqueOrThrow: vi.fn(async ({ where }: { where: { id: string } }) => {
        const found = mediaRecords.find((m) => m.id === where.id);
        if (!found) throw new Error("Media not found");
        return found;
      }),
      create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
        const record: MediaRecord = {
          id: `media-${nextId++}`,
          company_id: (data.company_id as string) ?? null,
          module: data.module as string,
          original_filename: data.original_filename as string,
          file_path: data.file_path as string,
          mime_type: data.mime_type as string,
          size_bytes: data.size_bytes as number,
          width: (data.width as number) ?? null,
          height: (data.height as number) ?? null,
          sha256_hash: data.sha256_hash as string,
          has_thumbnail: data.has_thumbnail as boolean,
          has_webp: data.has_webp as boolean,
          thumbnail_path: (data.thumbnail_path as string) ?? null,
          webp_path: (data.webp_path as string) ?? null,
          responsive_sizes: data.responsive_sizes as unknown,
          alt_text: (data.alt_text as string) ?? null,
          usage_count: (data.usage_count as number) ?? 0,
          last_used_at: (data.last_used_at as Date) ?? null,
          is_orphan: false,
          orphan_detected_at: null,
          created_at: new Date(),
          updated_at: new Date(),
          deleted_at: null,
        };
        mediaRecords.push(record);
        return record;
      }),
      update: vi.fn(async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
        const idx = mediaRecords.findIndex((m) => m.id === where.id);
        if (idx === -1) throw new Error("Media not found");
        mediaRecords[idx] = { ...mediaRecords[idx], ...data } as MediaRecord;
        return mediaRecords[idx];
      }),
      findMany: vi.fn(async ({ where }: { where?: Record<string, unknown> } = {}) => {
        return mediaRecords.filter((m) => {
          if (!where) return true;
          return Object.entries(where).every(([key, value]) => {
            if (key === "deleted_at") return m.deleted_at === value;
            if (key === "is_orphan") return m.is_orphan === value;
            if (key === "usage_count") return m.usage_count === (value as number);
            if (key === "orphan_detected_at") {
              const val = value as { lte: Date };
              return m.orphan_detected_at !== null && m.orphan_detected_at <= val.lte;
            }
            return (m as Record<string, unknown>)[key] === value;
          });
        });
      }),
    },
  };

  const mediaService = createMediaService({
    storage,
    prisma: prisma as unknown as PrismaClient,
    logger,
  });

  return { mediaService, storage, prisma, mediaRecords, logger };
}

function createTestBuffer(mimeType: string = "image/jpeg"): Buffer {
  if (mimeType === "image/svg+xml") {
    return Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><rect width="100" height="100"/></svg>');
  }
  const header =
    mimeType === "image/png" ? Buffer.from([0x89, 0x50, 0x4e, 0x47]) : Buffer.from([0xff, 0xd8, 0xff, 0xe0]);
  const body = Buffer.alloc(1024, 0);
  return Buffer.concat([header, body]);
}

describe("MediaService", () => {
  let ctx: ReturnType<typeof setupTest>;

  beforeEach(() => {
    ctx = setupTest();
  });

  it("uploads a file and records in database", async () => {
    const buffer = createTestBuffer();
    const result = await ctx.mediaService.upload({
      buffer,
      originalFilename: "photo.jpg",
      mimeType: "image/jpeg",
      module: "products",
      altText: "A product photo",
    });

    expect(result.filePath).toMatch(/^products\//);
    expect(result.url).toMatch(/^\/uploads\//);
    expect(result.width).toBe(800);
    expect(result.height).toBe(600);
    expect(result.thumbnailUrl).toBeDefined();
    expect(result.webpUrl).toBeDefined();
    expect(result.responsiveUrls).toHaveLength(3);
    expect(ctx.prisma.media.create).toHaveBeenCalledOnce();
    expect(ctx.storage.upload).toHaveBeenCalledOnce();
    expect(ctx.storage.generateVariants).toHaveBeenCalledOnce();
  });

  it("deduplicates by sha256 hash", async () => {
    const buffer = createTestBuffer();
    const first = await ctx.mediaService.upload({
      buffer,
      originalFilename: "photo.jpg",
      mimeType: "image/jpeg",
      module: "products",
    });

    const second = await ctx.mediaService.upload({
      buffer,
      originalFilename: "photo.jpg",
      mimeType: "image/jpeg",
      module: "products",
    });

    expect(second.id).toBe(first.id);
    expect(ctx.storage.upload).toHaveBeenCalledTimes(1);
  });

  it("rejects unsupported MIME type", async () => {
    const buffer = Buffer.from("some text");
    await expect(
      ctx.mediaService.upload({
        buffer,
        originalFilename: "file.txt",
        mimeType: "text/plain",
        module: "general",
      }),
    ).rejects.toThrow("Unsupported file type");
  });

  it("rejects files larger than 10MB", async () => {
    const buffer = Buffer.alloc(11 * 1024 * 1024, 0);
    const jpegHeader = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);
    const oversized = Buffer.concat([jpegHeader, buffer]);

    await expect(
      ctx.mediaService.upload({
        buffer: oversized,
        originalFilename: "large.jpg",
        mimeType: "image/jpeg",
        module: "general",
      }),
    ).rejects.toThrow("File too large");
  });

  it("rejects MIME type mismatch with magic bytes", async () => {
    const buffer = Buffer.from("not-an-image");
    await expect(
      ctx.mediaService.upload({
        buffer,
        originalFilename: "fake.jpg",
        mimeType: "image/jpeg",
        module: "general",
      }),
    ).rejects.toThrow("File content does not match MIME type");
  });

  it("does not generate variants for SVG files", async () => {
    const buffer = createTestBuffer("image/svg+xml");
    const result = await ctx.mediaService.upload({
      buffer,
      originalFilename: "icon.svg",
      mimeType: "image/svg+xml",
      module: "logos",
    });

    expect(result.thumbnailUrl).toBeUndefined();
    expect(ctx.storage.generateVariants).not.toHaveBeenCalled();
  });

  it("soft-deletes media and removes file", async () => {
    const buffer = createTestBuffer();
    const result = await ctx.mediaService.upload({
      buffer,
      originalFilename: "delete.jpg",
      mimeType: "image/jpeg",
      module: "products",
    });

    await ctx.mediaService.delete(result.id);

    const record = ctx.mediaRecords.find((m) => m.id === result.id);
    expect(record?.deleted_at).toBeInstanceOf(Date);
    expect(ctx.storage.delete).toHaveBeenCalledWith(result.filePath);
  });

  it("moves media to a new module", async () => {
    const buffer = createTestBuffer();
    const result = await ctx.mediaService.upload({
      buffer,
      originalFilename: "move.jpg",
      mimeType: "image/jpeg",
      module: "products",
    });

    await ctx.mediaService.move(result.id, "blogs");

    expect(ctx.storage.move).toHaveBeenCalled();
    const record = ctx.mediaRecords.find((m) => m.id === result.id);
    expect(record?.module).toBe("blogs");
  });

  it("detects orphans", async () => {
    const buffer = createTestBuffer();
    const uploaded = await ctx.mediaService.upload({
      buffer,
      originalFilename: "orphan.jpg",
      mimeType: "image/jpeg",
      module: "general",
    });

    const record = ctx.mediaRecords.find((m) => m.id === uploaded.id);
    if (!record) throw new Error("Record not found");
    record.usage_count = 0;

    const count = await ctx.mediaService.detectOrphans();
    expect(count).toBe(1);
  });

  it("updates alt text", async () => {
    const buffer = createTestBuffer();
    const result = await ctx.mediaService.upload({
      buffer,
      originalFilename: "alt.jpg",
      mimeType: "image/jpeg",
      module: "general",
      altText: "old alt",
    });

    await ctx.mediaService.updateAltText(result.id, "new alt");

    const record = ctx.mediaRecords.find((m) => m.id === result.id);
    expect(record?.alt_text).toBe("new alt");
  });
});
