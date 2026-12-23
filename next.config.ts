import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the root so a stray lockfile in a parent folder is never picked up.
  turbopack: { root: import.meta.dirname },
};

export default nextConfig;
