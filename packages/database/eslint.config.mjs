import nodeConfig from "@uvacas/eslint-config/node";

export default [
  {
    ignores: ["prisma/**", "dist/**"],
  },
  ...nodeConfig,
];
