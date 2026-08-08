export interface UploadOptions {
  mimeType?: string;
}

export interface UploadResult {
  path: string;
  size: number;
  width?: number;
  height?: number;
}

export interface VariantOptions {
  formats: Array<"webp" | "jpeg" | "png" | "thumbnail">;
  sizes: Array<{
    width: number;
    height?: number;
    fit?: "inside" | "cover" | "contain";
  }>;
}

export interface VariantResult {
  variants: Array<{
    format: string;
    width: number;
    height: number;
    path: string;
    size: number;
  }>;
}

export interface FileMetadata {
  size: number;
  mimeType: string;
  width?: number;
  height?: number;
}

export interface StorageProvider {
  upload(buffer: Buffer, path: string, options?: UploadOptions): Promise<UploadResult>;
  delete(path: string): Promise<void>;
  move(source: string, destination: string): Promise<void>;
  copy(source: string, destination: string): Promise<void>;
  exists(path: string): Promise<boolean>;
  getUrl(path: string): string;
  getMetadata(path: string): Promise<FileMetadata>;
  generateVariants(sourcePath: string, options: VariantOptions): Promise<VariantResult>;
}
