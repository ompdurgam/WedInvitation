import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

/**
 * Security headers for every response. Wedding-website routes add their own stricter
 * sandbox CSP on top (see features/website-builder/lib/site/headers.ts).
 * script-src is not locked down here: Next.js needs inline bootstrap scripts, and a nonce
 * CSP would make every page dynamic. All user content is escaped by React or by the site
 * renderer, and user HTML is only ever served sandboxed.
 */
/** Portal pages only: wedding sites (/w, /website) send their own sandbox CSP, which this would replace. */
const portalCsp = {
  key: "Content-Security-Policy",
  value: ["frame-ancestors 'self'", "base-uri 'self'", "form-action 'self'", "object-src 'none'"].join("; "),
};

const securityHeaders = [
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: 'camera=(), microphone=(), geolocation=(), payment=(self "https://api.razorpay.com"), usb=(), interest-cohort=()' },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  ...(isProd ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }] : []),
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Separate build folder when set (CI, or a production build while `npm run dev` is running).
  distDir: process.env.NEXT_DIST_DIR || ".next",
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
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/", headers: [portalCsp] },
      { source: "/:first((?!(?:w|website)(?:/|$))[^/]+)/:rest*", headers: [portalCsp] },
      // signed-in pages must never be cached by shared caches or the back/forward cache
      ...["/studio", "/studio/:path*", "/admin", "/admin/:path*", "/login"].map((source) => ({
        source,
        headers: [{ key: "Cache-Control", value: "private, no-store" }],
      })),
    ];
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
