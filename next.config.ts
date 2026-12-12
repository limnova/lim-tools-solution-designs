import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["company.localhost"],
  cacheComponents: true,
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
