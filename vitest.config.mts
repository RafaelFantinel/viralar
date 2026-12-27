import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const SUITE_SUPABASE = "tests/integration/supabase/**/*.test.ts";

export default defineConfig({
  oxc: { jsx: { runtime: "automatic" } },
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    environment: "node",
    setupFiles: ["tests/setup.ts"],
    // Testes de componente declaram `// @vitest-environment happy-dom` no topo do arquivo.
    projects: [
      { extends: true, test: { name: "padrao", include: ["tests/**/*.test.{ts,tsx}"], exclude: [SUITE_SUPABASE] } },
      {
        extends: true,
        // Precisa do Supabase local (`npx supabase start`). Os arquivos dividem o mesmo banco, então rodam um de cada vez.
        test: { name: "supabase", include: [SUITE_SUPABASE], fileParallelism: false, testTimeout: 20_000, hookTimeout: 60_000 },
      },
    ],
  },
});
