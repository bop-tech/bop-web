import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // The privacy and account deletion pages read their text from docs/legal; bundle it with them.
  outputFileTracingIncludes: {
    "/privacy": ["./docs/legal/*.md"],
    "/privacy/ko": ["./docs/legal/*.md"],
    "/delete-account": ["./docs/legal/*.md"],
    "/delete-account/ko": ["./docs/legal/*.md"],
  },
  partialPrefetching: true,
  // The files that let bop.global/u/… links open the BoP app. iPhones and Android only accept
  // them served as JSON; "apple-app-site-association" has no extension, so it needs saying.
  headers() {
    return [
      {
        source: "/.well-known/:file(apple-app-site-association|assetlinks.json)",
        headers: [{ key: "Content-Type", value: "application/json" }],
      },
    ];
  },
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
