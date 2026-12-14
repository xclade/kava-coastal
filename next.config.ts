import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Allows loading live product photography directly from any Xclade CDN / S3 bucket
    // alongside optimized local photography in public/images/
    remotePatterns: [
      { protocol: "https", hostname: "**.xclade.com" },
      { protocol: "https", hostname: "**.myxclade.com" },
      { protocol: "https", hostname: "**.amazonaws.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
