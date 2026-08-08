import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const KEY = Buffer.from(
  process.env.RECIPIENT_ENCRYPTION_KEY ?? "uvacas-recipient-encryption-key-32chars!!",
).slice(0, 32);

export function encryptText(value: string | null | undefined): Uint8Array<ArrayBuffer> | null {
  if (!value) return null;
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", KEY, iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  const buf = Buffer.concat([iv, tag, encrypted]);
  const out = new Uint8Array(buf.length);
  out.set(buf);
  return out;
}

export function decryptText(buffer: Uint8Array | null | undefined): string {
  if (!buffer || buffer.length <= 28) return "";
  try {
    const buf = Buffer.from(buffer);
    const iv = buf.subarray(0, 12);
    const tag = buf.subarray(12, 28);
    const data = buf.subarray(28);
    const decipher = createDecipheriv("aes-256-gcm", KEY, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
  } catch {
    return "";
  }
}
