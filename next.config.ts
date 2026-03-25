import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // Explicitly set the root to the current directory to avoid parent lockfile interference
    root: process.cwd(),
  },
};

export default nextConfig;
