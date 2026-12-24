import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

/** Web app manifest: lets phones install the site to the home screen (served at /manifest.webmanifest). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: siteConfig.name,
    short_name: siteConfig.name,
    description: "Digital wedding invitations, wedding websites and RSVP on WhatsApp.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fffbf9",
    theme_color: "#fffbf9",
    categories: ["lifestyle", "productivity"],
    icons: [
      { src: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/android-chrome-512x512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
    shortcuts: [
      { name: "My studio", short_name: "Studio", url: "/studio", icons: [{ src: "/android-chrome-192x192.png", sizes: "192x192" }] },
      { name: "Invitation designs", short_name: "Designs", url: "/invitations", icons: [{ src: "/android-chrome-192x192.png", sizes: "192x192" }] },
    ],
  };
}
