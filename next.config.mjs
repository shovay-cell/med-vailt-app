import { execSync } from 'child_process';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function getBuildVersion() {
  // package.json version is bumped by hand on every meaningful push, so it's the
  // clearest signal of "is this actually a new deploy" — the commit SHA and
  // timestamp are kept alongside it for precise traceability.
  const pkgVersion = (() => {
    try {
      const pkg = JSON.parse(readFileSync(path.join(__dirname, 'package.json'), 'utf-8'));
      return pkg.version || '0.0.0';
    } catch {
      return '0.0.0';
    }
  })();

  // Vercel exposes the deploy commit SHA as a system env var; fall back to reading
  // git directly for local dev, and to a timestamp if neither is available.
  const sha =
    process.env.VERCEL_GIT_COMMIT_SHA ||
    (() => {
      try {
        return execSync('git rev-parse HEAD').toString().trim();
      } catch {
        return '';
      }
    })();

  const shortSha = sha ? sha.slice(0, 7) : 'dev';
  const buildDate = new Date().toISOString().slice(0, 16).replace('T', ' ');
  return `v${pkgVersion} · ${shortSha} · ${buildDate}`;
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  env: {
    NEXT_PUBLIC_APP_VERSION: getBuildVersion(),
  },
};

export default nextConfig;
