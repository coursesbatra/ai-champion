import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone", // the only new line: a small folder for Docker
  cacheComponents: true,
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
