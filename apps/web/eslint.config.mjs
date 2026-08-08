import nextjsConfig from "@uvacas/eslint-config/nextjs";

export default [
  {
    ignores: ["vitest.config.ts"],
  },
  ...nextjsConfig,
];
