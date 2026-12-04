import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // รูปปกเกมจาก Steam CDN
    remotePatterns: [
      { protocol: "https", hostname: "shared.akamai.steamstatic.com" },
      { protocol: "https", hostname: "cdn.akamai.steamstatic.com" },
      { protocol: "https", hostname: "*.supabase.co" },
      // avatar จาก Steam (หน้า Settings)
      { protocol: "https", hostname: "**.steamstatic.com" },
    ],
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
