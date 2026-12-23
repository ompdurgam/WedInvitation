import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

// The picture shown when a link to the site is shared on WhatsApp, Facebook, X and others.
export const alt = `${siteConfig.name}: wedding invitations, cards and websites`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const logo = await readFile(join(process.cwd(), "public/brand/logo.png"), "base64");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          padding: "0 80px",
          gap: 64,
          background: "linear-gradient(135deg, #fffbf9 0%, #fbe7e4 100%)",
          fontFamily: "serif",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs a plain img */}
        <img src={`data:image/png;base64,${logo}`} alt="" width={340} height={311} style={{ objectFit: "contain" }} />
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontSize: 30, letterSpacing: 6, textTransform: "uppercase", color: "#b8923f" }}>{siteConfig.domain}</div>
          <div style={{ marginTop: 18, fontSize: 68, lineHeight: 1.08, color: "#2b1b1e" }}>
            Wedding invitations your guests will love
          </div>
          <div style={{ marginTop: 26, fontSize: 30, color: "#7a1f35" }}>
            Free cards · Animated invitations · Wedding websites
          </div>
        </div>
      </div>
    ),
    size,
  );
}
