import nodeConfig from "@uvacas/eslint-config/node";

export default [
  {
    ignores: ["dist/**", "vitest.config.ts"],
  },
  ...nodeConfig,
];
