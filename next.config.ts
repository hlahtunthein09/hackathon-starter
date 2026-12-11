import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: false,
  experimental:{serverActions:{bodySizeLimit:'6mb'}},
};

export default nextConfig;
