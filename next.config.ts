import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Lets phones on the same Wi-Fi use the dev server (http://<this-pc-ip>:3000). Dev only.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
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
      { source: "/digital-invitations", destination: "/invitations", permanent: true },
      { source: "/aquarelle", destination: "/demo/aquarelle", permanent: true },
      { source: "/demo-aquarelle", destination: "/demo/aquarelle", permanent: true },
      { source: "/demo-:slug", destination: "/demo/:slug", permanent: true },
      { source: "/dashboard", destination: "/studio", permanent: false },
    ];
  },
};

export default nextConfig;
