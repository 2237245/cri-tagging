import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Keep verification builds separate when a local demo is already running.
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

export default nextConfig;
