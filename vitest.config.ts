import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@mk/game-config': fileURLToPath(
        new URL('./packages/game-config/src/index.ts', import.meta.url),
      ),
      '@mk/game-core': fileURLToPath(new URL('./packages/game-core/src/index.ts', import.meta.url)),
      '@mk/observability': fileURLToPath(
        new URL('./packages/observability/src/index.ts', import.meta.url),
      ),
      '@mk/protocol': fileURLToPath(new URL('./packages/protocol/src/index.ts', import.meta.url)),
    },
  },
  test: {
    include: ['**/*.test.ts', '**/*.test.tsx'],
    exclude: ['**/node_modules/**', '**/dist/**'],
    testTimeout: 15_000,
    hookTimeout: 15_000,
    pool: 'forks',
  },
});
