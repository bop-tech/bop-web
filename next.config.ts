import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // The privacy pages read their text from docs/legal; bundle it with those routes.
  outputFileTracingIncludes: {
    "/privacy": ["./docs/legal/*.md"],
    "/privacy/ko": ["./docs/legal/*.md"],
  },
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
