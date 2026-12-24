/** WhatsApp reminders the admin sends with one tap. Pure, so it can be tested. */

export type ReminderType = "publish" | "renew" | "expired";

/** wa.me wants the number with country code and digits only. Ten digits are taken as Indian. */
export function waNumber(phone: string | null | undefined): string | null {
  const digits = (phone ?? "").replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) return `91${digits.slice(1)}`;
  return digits.length >= 11 && digits.length <= 15 ? digits : null;
}

/** Which reminder fits a page right now. */
export function reminderFor(page: { status: string; expiresAt: Date | null }, now = new Date()): ReminderType {
  if (page.status === "draft") return "publish";
  if (page.status === "expired" || (page.expiresAt && page.expiresAt <= now)) return "expired";
  return "renew";
}

export const REMINDER_LABEL: Record<ReminderType, string> = {
  publish: "Nudge to publish",
  renew: "Remind to renew",
  expired: "Offer to bring back",
};

export function reminderText(type: ReminderType, p: { name: string | null; username: string; product: string; url: string; studioUrl: string; brand: string; until: Date | null }): string {
  const first = (p.name ?? "").trim().split(/\s+/)[0] || p.username;
  const date = p.until?.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
  const hi = `Hi ${first}, this is ${p.brand}.`;
  switch (type) {
    case "publish":
      return `${hi} Your ${p.product} is looking lovely! Whenever you're ready, publish it so your guests can see it: ${p.studioUrl}\n\nAny questions, just reply here.`;
    case "renew":
      return `${hi} Your ${p.product} (${p.url}) goes offline on ${date ?? "its end date"}. Reply here if you'd like to keep it online for another year.`;
    case "expired":
      return `${hi} Your ${p.product} (${p.url}) went offline on ${date ?? "its end date"}. Reply here if you'd like it back online for another year.`;
  }
}

export const waLink = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

/** The reminder button for a page in a list, or null when it needs no reminder yet. */
export function remindLabel(state: "live" | "draft" | "expired", expiresAt: Date | null, now = new Date()): string | null {
  if (state === "draft") return "Nudge";
  if (state === "expired") return "Bring back";
  return expiresAt && expiresAt.getTime() - now.getTime() < 30 * 86_400_000 ? "Remind" : null;
}
