import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

/**
 * Content Security Policy for the portal (every page except served wedding sites, /w and
 * /website, which send their own sandbox CSP; see features/website-builder/lib/site/headers.ts).
 *
 * Scripts may only come from this site and Razorpay Checkout. That is the script allow-list
 * PCI DSS 4.0 (req. 6.4.3) expects on pages that open a payment form. 'unsafe-inline' stays
 * because Next.js writes inline bootstrap scripts and a nonce CSP would make every page
 * dynamic; all user content is escaped by React or the site renderer, and couple-written
 * HTML is only ever served sandboxed. Fonts, embeds and images are what the studio's
 * live previews and the invitations load.
 */
const razorpay = ["https://checkout.razorpay.com", "https://api.razorpay.com"];
const portalCsp = {
  key: "Content-Security-Policy",
  value: [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline' ${isProd ? "" : "'unsafe-eval' "}https://checkout.razorpay.com`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: blob: https:",
    "media-src 'self' data: blob:",
    `connect-src 'self' ${razorpay.join(" ")} https://lumberjack.razorpay.com${isProd ? "" : " ws: wss:"}`,
    `frame-src 'self' ${razorpay.join(" ")} https://www.youtube-nocookie.com https://player.vimeo.com https://www.google.com`,
    "worker-src 'self' blob:",
    "frame-ancestors 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    ...(isProd ? ["upgrade-insecure-requests"] : []),
  ].join("; "),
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
      // the service worker must update as soon as it changes
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }] },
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
