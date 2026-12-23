/**
 * Normalises an Indian mobile number to E.164 (+91XXXXXXXXXX).
 * Accepts "98123 45678", "+91-98123-45678", "0981234567 8"… Returns null if it isn't a valid number.
 */
export function normalisePhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  if (!digits) return null;
  if (/^[6-9]\d{9}$/.test(digits)) return `+91${digits}`;
  if (/^0[6-9]\d{9}$/.test(digits)) return `+91${digits.slice(1)}`;
  if (/^91[6-9]\d{9}$/.test(digits)) return `+${digits}`;
  // other countries: accept 8-15 digits when written with a +
  if (input.trim().startsWith("+") && digits.length >= 8 && digits.length <= 15) return `+${digits}`;
  return null;
}

/** Digits for a wa.me link (no plus). */
export const waDigits = (e164: string | null | undefined) => (e164 ?? "").replace(/\D/g, "");
