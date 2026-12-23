import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    // Editors save the whole site in one request, photos included (as data URLs until
    // object storage is added). Keep in step with MAX_CONTENT_BYTES in features/studio.
    serverActions: { bodySizeLimit: "8mb" },
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "api.qrserver.com" }],
  },
  async redirects() {
    return [
      { source: "/websites", destination: "/websites/create", permanent: true },
      { source: "/aquarelle", destination: "/demo/aquarelle", permanent: true },
      { source: "/demo-aquarelle", destination: "/demo/aquarelle", permanent: true },
      { source: "/demo-:slug", destination: "/demo/:slug", permanent: true },
      { source: "/dashboard", destination: "/studio", permanent: false },
    ];
  },
};

export default nextConfig;
