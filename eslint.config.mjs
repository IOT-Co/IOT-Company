import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Standard data-fetch-on-mount (useEffect + async load) is flagged; disabling until refactors use a single pattern.
      "react-hooks/set-state-in-effect": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Python backend and tooling (ESLint was traversing backend/.venv site-packages).
    "backend/**",
    "prisma/**",
    "node_modules/**",
  ]),
]);

export default eslintConfig;
