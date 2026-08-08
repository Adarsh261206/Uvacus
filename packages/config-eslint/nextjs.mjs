import baseConfig from "./base.mjs";
import reactPlugin from "eslint-plugin-react";
import reactHooksPlugin from "eslint-plugin-react-hooks";

export default [
  {
    ignores: ["**/next-env.d.ts"],
  },
  ...baseConfig,
  {
    files: ["**/*.tsx"],
    plugins: {
      "react": reactPlugin,
      "react-hooks": reactHooksPlugin,
    },
    settings: {
      react: { version: "detect" },
    },
    rules: {
      ...reactPlugin.configs.recommended.rules,
      ...reactHooksPlugin.configs.recommended.rules,
      "react/react-in-jsx-scope": "off",
      "react/prop-types": "off",
      "react/jsx-no-target-blank": "error",
      "react/no-array-index-key": "warn",
      "react/jsx-key": "error",
      "no-restricted-syntax": [
        "error",
        {
          selector: 'Program > ExpressionStatement > Directive[value="use client"]',
          message: 'Remove "use client" from pages/layouts. Extract interactive parts to client components.',
        },
      ],
    },
  },
];
