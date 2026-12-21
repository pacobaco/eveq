import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  oxc: { jsx: { runtime: 'automatic' } },
  resolve: {
    alias: [
      { find: 'eveq/server', replacement: path.resolve(import.meta.dirname, 'packages/eveq/src/server.ts') },
      { find: 'eveq/components', replacement: path.resolve(import.meta.dirname, 'packages/eveq/src/components/index.ts') },
      { find: 'eveq/brand', replacement: path.resolve(import.meta.dirname, 'packages/eveq/src/brand.ts') },
      { find: /^eveq$/, replacement: path.resolve(import.meta.dirname, 'packages/eveq/src/index.ts') },
      { find: 'eveq/setup', replacement: path.resolve(import.meta.dirname, 'packages/eveq/src/setup.ts') },
      { find: '@', replacement: path.resolve(import.meta.dirname, '.') },
    ],
  },
  test: { environment: 'node' },
});
