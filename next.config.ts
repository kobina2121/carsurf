import type { NextConfig } from "next";
import { withSerwist } from "@serwist/turbopack";

const nextConfig: NextConfig = {
  cacheComponents: true,
  images: {
    // Only our own uploads: local dev files and the Vercel Blob store.
    localPatterns: [{ pathname: "/uploads/**", search: "" }],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
        pathname: "/**",
        search: "",
      },
    ],
    formats: ["image/avif", "image/webp"],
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

// Serves the service worker from /serwist/sw.js (see src/app/serwist and src/app/sw.ts).
export default withSerwist(nextConfig);
