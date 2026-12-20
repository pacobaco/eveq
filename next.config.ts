import path from 'node:path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: path.join(__dirname),
  transpilePackages: ['eveq'],
  serverExternalPackages: ['pg'],
  eslint: {
    dirs: ['app', 'packages/eveq/src'],
  },
};

export default nextConfig;
