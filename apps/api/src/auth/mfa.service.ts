import { randomBytes } from "crypto";

import QRCode from "qrcode";
import speakeasy from "speakeasy";

export interface MfaSetupResult {
  secret: string;
  qrCodeDataUrl: string;
  backupCodes: string[];
}

export function createMfaService() {
  return {
    generateSecret(email: string): speakeasy.GeneratedSecret {
      return speakeasy.generateSecret({
        name: `UVACAS:${email}`,
        issuer: "UVACAS",
      });
    },

    async generateSetup(email: string): Promise<MfaSetupResult> {
      const secret = this.generateSecret(email);
      const otpauthUrl = secret.otpauth_url;
      const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl ?? "");

      const backupCodes: string[] = [];
      for (let i = 0; i < 10; i++) {
        backupCodes.push(randomBytes(6).toString("hex"));
      }

      return {
        secret: secret.base32,
        qrCodeDataUrl,
        backupCodes,
      };
    },

    verifyToken(secret: string, token: string): boolean {
      return speakeasy.totp.verify({
        secret,
        encoding: "base32",
        token,
        window: 1,
      });
    },

    generateBackupCode(): string {
      return randomBytes(6).toString("hex");
    },
  };
}

export type MfaService = ReturnType<typeof createMfaService>;
