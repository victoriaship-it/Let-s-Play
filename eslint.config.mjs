import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  {
    // Rules stay separate from screens, so they can be tested alone and reused on a server later.
    files: ["src/games/*/rules.ts", "src/games/*/content.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: ["react", "next/*", "@/components/*", "@/core/session/store", "./screens/*"] },
      ],
    },
  },
  globalIgnores([".next/**", "next-env.d.ts", "playwright-report/**", "test-results/**"]),
]);
