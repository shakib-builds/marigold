import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cacheComponents and partialPrefetching are off: the Cloudflare adapter (OpenNext) does not support them yet,
  // and pages hang on Workers with them on. Every page here is static, so nothing is lost.
  // The room step was removed: dates and room are chosen on the room page.
  async redirects() {
    return [{ source: "/booking", destination: "/rooms", permanent: false }];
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
