import { constants } from "node:fs";
import { readFile, writeFile, unlink, mkdir, rename, copyFile, stat, access } from "node:fs/promises";
import { basename, dirname, extname, join, resolve } from "node:path";

import sharp from "sharp";

import type {
  FileMetadata,
  StorageProvider,
  UploadOptions,
  UploadResult,
  VariantOptions,
  VariantResult,
} from "../provider.interface.js";

export interface LocalStorageProviderConfig {
  basePath?: string;
  publicUrlPrefix?: string;
}

export class LocalStorageProvider implements StorageProvider {
  private basePath: string;
  private publicUrlPrefix: string;

  constructor(config?: LocalStorageProviderConfig) {
    this.basePath = resolve(config?.basePath ?? "./uploads");
    this.publicUrlPrefix = config?.publicUrlPrefix ?? "/uploads";
  }

  async upload(buffer: Buffer, filePath: string, options?: UploadOptions): Promise<UploadResult> {
    const absolutePath = this.resolvePath(filePath);
    await mkdir(dirname(absolutePath), { recursive: true });
    await writeFile(absolutePath, buffer);

    const result: UploadResult = {
      path: filePath,
      size: buffer.length,
    };

    if (options?.mimeType?.startsWith("image/")) {
      try {
        const metadata = await sharp(buffer).metadata();
        result.width = metadata.width;
        result.height = metadata.height;
      } catch {
        // Not an image sharp can parse
      }
    }

    return result;
  }

  async delete(filePath: string): Promise<void> {
    const absolutePath = this.resolvePath(filePath);
    try {
      await unlink(absolutePath);
    } catch (error: unknown) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }

  async move(source: string, destination: string): Promise<void> {
    const src = this.resolvePath(source);
    const dest = this.resolvePath(destination);
    await mkdir(dirname(dest), { recursive: true });
    await rename(src, dest);
  }

  async copy(source: string, destination: string): Promise<void> {
    const src = this.resolvePath(source);
    const dest = this.resolvePath(destination);
    await mkdir(dirname(dest), { recursive: true });
    await copyFile(src, dest);
  }

  async exists(filePath: string): Promise<boolean> {
    try {
      await access(this.resolvePath(filePath), constants.F_OK);
      return true;
    } catch {
      return false;
    }
  }

  getUrl(filePath: string): string {
    return `${this.publicUrlPrefix}/${filePath.replace(/\\/g, "/")}`;
  }

  async getMetadata(filePath: string): Promise<FileMetadata> {
    const absolutePath = this.resolvePath(filePath);
    const stats = await stat(absolutePath);
    const ext = extname(filePath).toLowerCase();
    const mimeTypes: Record<string, string> = {
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".webp": "image/webp",
      ".gif": "image/gif",
      ".svg": "image/svg+xml",
    };

    const result: FileMetadata = {
      size: stats.size,
      mimeType: mimeTypes[ext] ?? "application/octet-stream",
    };

    if (ext !== ".svg") {
      try {
        const buffer = await readFile(absolutePath);
        const metadata = await sharp(buffer).metadata();
        result.width = metadata.width;
        result.height = metadata.height;
      } catch {
        // Not an image
      }
    }

    return result;
  }

  async generateVariants(sourcePath: string, options: VariantOptions): Promise<VariantResult> {
    const absolutePath = this.resolvePath(sourcePath);
    const sourceDir = dirname(sourcePath);
    const sourceExt = extname(sourcePath);
    const sourceBase = basename(sourcePath, sourceExt);
    const buffer = await readFile(absolutePath);

    const variants: VariantResult["variants"] = [];

    for (const size of options.sizes) {
      const hasThumbnail = options.formats.includes("thumbnail");
      const format = hasThumbnail && size.width <= 150 && size.height ? "thumbnail" : "webp";

      let image = sharp(buffer);
      const fit = size.fit ?? "inside";

      if (size.height) {
        image = image.resize(size.width, size.height, { fit });
      } else {
        image = image.resize(size.width, undefined, { fit });
      }

      const webpBuffer = await image.webp({ quality: 80 }).toBuffer();
      const variantPath = `${sourceDir}/${sourceBase}_${size.width}w.webp`;
      const variantAbsolute = this.resolvePath(variantPath);
      await mkdir(dirname(variantAbsolute), { recursive: true });
      await writeFile(variantAbsolute, webpBuffer);

      const meta = await sharp(webpBuffer).metadata();
      variants.push({
        format,
        width: meta.width ?? size.width,
        height: meta.height ?? size.height ?? 0,
        path: variantPath,
        size: webpBuffer.length,
      });
    }

    return { variants };
  }

  private resolvePath(filePath: string): string {
    const normalized = filePath.replace(/^[/\\]/, "").replace(/\\/g, "/");
    return join(this.basePath, normalized);
  }
}
