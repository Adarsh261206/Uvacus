import nodeConfig from "@uvacas/eslint-config/node";

export default [
  {
    ignores: ["vitest.config.ts"],
  },
  ...nodeConfig,
];
