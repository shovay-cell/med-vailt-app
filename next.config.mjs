import { execSync } from 'child_process';

function getBuildVersion() {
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
  return `${shortSha} · ${buildDate}`;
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
