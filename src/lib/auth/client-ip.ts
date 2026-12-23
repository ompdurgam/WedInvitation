// The visitor's IP address, for rate limits.
import "server-only";
import { headers } from "next/headers";

/**
 * X-Forwarded-For is a list the client can start itself ("X-Forwarded-For: 1.2.3.4"), so the
 * first entry can't be trusted. Each proxy in front of the app appends the address it saw;
 * TRUSTED_PROXY_HOPS (default 1: one load balancer/CDN, as on Vercel) says how many entries
 * from the right were added by our own infrastructure. That entry is the real client.
 */
export async function clientIp(): Promise<string> {
  const h = await headers();
  const hops = Math.max(1, Number(process.env.TRUSTED_PROXY_HOPS) || 1);
  const list = (h.get("x-forwarded-for") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const ip = list.length ? list[Math.max(0, list.length - hops)] : h.get("x-real-ip")?.trim();
  return (ip || "local").slice(0, 64);
}
