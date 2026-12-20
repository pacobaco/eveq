import path from 'node:path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: path.join(__dirname),
  transpilePackages: ['eveq'],
  headers: async () => [
    {
      source: '/control-sw.js',
      headers: [{ key: 'Service-Worker-Allowed', value: '/control' }, { key: 'Cache-Control', value: 'no-cache' }],
    },
  ],
  serverExternalPackages: ['pg'],
  eslint: {
    dirs: ['app', 'packages/eveq/src'],
  },
};

export default nextConfig;
