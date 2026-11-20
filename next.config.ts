import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "2mb",
    },
  },
  async redirects() {
    // Horsepower bands were widened so every engine (e.g. 2.3, 35 and 100 HP) belongs to one.
    return [
      { source: "/outboards/2-5-to-9-9-hp", destination: "/outboards/under-15-hp", permanent: true },
      { source: "/outboards/15-to-30-hp", destination: "/outboards/15-to-35-hp", permanent: true },
      { source: "/outboards/40-to-90-hp", destination: "/outboards/40-to-100-hp", permanent: true },
      { source: "/outboards/225-to-450-hp", destination: "/outboards/225-hp-and-over", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
