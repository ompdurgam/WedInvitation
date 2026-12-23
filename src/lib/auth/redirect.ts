/**
 * Where to send someone after signing in: only paths on this site.
 * Rejects absolute URLs, protocol-relative "//evil.com", "/\evil.com" (browsers treat "\" as "/"),
 * and control characters that some browsers strip before navigating.
 */
export function safeNext(v: unknown): string | null {
  const s = typeof v === "string" ? v : "";
  if (!s.startsWith("/") || s.length > 512) return null;
  if (/[\u0000-\u001f\u007f\\]/.test(s)) return null;
  if (s.startsWith("//")) return null;
  return s;
}
