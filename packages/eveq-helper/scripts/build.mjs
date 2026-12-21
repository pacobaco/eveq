import { build } from 'esbuild';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const pkg = path.join(root, '..');
mkdirSync(path.join(pkg, 'dist'), { recursive: true });

await build({
  entryPoints: [path.join(pkg, 'src/main.ts')],
  outfile: path.join(pkg, 'dist/main.js'),
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  external: ['electron', 'easymidi', 'obs-websocket-js'],
  banner: { js: "import { createRequire } from 'module'; const require = createRequire(import.meta.url);" },
});

await build({
  entryPoints: [path.join(pkg, 'src/preload.ts')],
  outfile: path.join(pkg, 'dist/preload.cjs'),
  bundle: true,
  platform: 'node',
  format: 'cjs',
  target: 'node22',
  external: ['electron'],
});
