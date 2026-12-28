import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next.js 16 Cache Components: enables `"use cache"`, `cacheLife`, `cacheTag`
  // and Partial Prerendering (static shell + streamed dynamic content).
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  poweredByHeader: false,

  // Keep Mongoose (a native/CommonJS dependency) outside the bundler.
  serverExternalPackages: ["mongoose"],

  images: {
    // Featured images are supplied as arbitrary HTTPS URLs by admins.
    // Only HTTPS is allowed; the optimizer still resizes/re-encodes them.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },

  // Tailwind CSS v4 is compiled through the Turbopack CSS loader.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  // Basic hardening headers applied to every response.
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
