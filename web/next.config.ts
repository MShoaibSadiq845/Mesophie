import fs from 'fs';
import path from 'path';
import type { NextConfig } from 'next';

const monorepoRoot = path.join(__dirname, '../..');
const hasMonorepoNext = fs.existsSync(path.join(monorepoRoot, 'node_modules/next'));

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  ...(hasMonorepoNext
    ? {
        turbopack: {
          root: monorepoRoot,
        },
      }
    : {}),
};

export default nextConfig;
