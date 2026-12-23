import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "api.qrserver.com" }],
  },
  async redirects() {
    return [
      { source: "/websites", destination: "/websites/create", permanent: true },
      { source: "/aquarelle", destination: "/demo/aquarelle", permanent: true },
      { source: "/demo-aquarelle", destination: "/demo/aquarelle", permanent: true },
      { source: "/demo-:slug", destination: "/demo/:slug", permanent: true },
    ];
  },
};

export default nextConfig;
