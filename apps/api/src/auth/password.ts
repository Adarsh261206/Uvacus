import { randomBytes } from "crypto";

import { hash, compare, genSalt } from "bcryptjs";

export function createPasswordService() {
  return {
    async hash(plaintext: string): Promise<string> {
      const salt = await genSalt(12);
      return hash(plaintext, salt);
    },

    async verify(plaintext: string, hashed: string): Promise<boolean> {
      return compare(plaintext, hashed);
    },

    generateResetToken(): string {
      return randomBytes(32).toString("hex");
    },
  };
}

export type PasswordService = ReturnType<typeof createPasswordService>;
