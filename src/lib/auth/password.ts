/**
 * Password hashing with Node's built-in scrypt (no extra dependency).
 * Stored format: scrypt$N$r$p$<salt base64url>$<hash base64url>
 *
 * Kept free of Next.js imports so the create-admin script can use it too.
 */
import { randomBytes, randomInt, scrypt as scryptCb, type ScryptOptions, timingSafeEqual } from "node:crypto";

const N = 16384; // CPU/memory cost
const R = 8;
const P = 1;
const KEY_LENGTH = 32;

const scrypt = (password: string, salt: Buffer, keylen: number, options: ScryptOptions) =>
  new Promise<Buffer>((resolve, reject) =>
    scryptCb(password.normalize("NFKC"), salt, keylen, options, (err, key) => (err ? reject(err) : resolve(key))),
  );

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, KEY_LENGTH, { N, r: R, p: P });
  return ["scrypt", N, R, P, salt.toString("base64url"), key.toString("base64url")].join("$");
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [algo, n, r, p, saltB64, keyB64] = stored.split("$");
  if (algo !== "scrypt" || !saltB64 || !keyB64) return false;
  const expected = Buffer.from(keyB64, "base64url");
  try {
    const actual = await scrypt(password, Buffer.from(saltB64, "base64url"), expected.length, {
      N: Number(n),
      r: Number(r),
      p: Number(p),
    });
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch {
    return false; // malformed hash parameters: never a match
  }
}

/** A hash to compare against when the user doesn't exist, so timing doesn't reveal valid User IDs. */
export const DUMMY_HASH = "scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

// No 0/O, 1/l/I: easy to read out over the phone or type from WhatsApp.
const WORDS = ["mango", "lotus", "peacock", "jasmine", "saffron", "monsoon", "henna", "marigold", "tabla", "diya", "rangoli", "sitar"];
const DIGITS = "23456789";

/** A friendly, strong-enough temporary password, e.g. "Lotus-8427-saffron". */
export function generatePassword(): string {
  const pick = () => WORDS[randomInt(WORDS.length)];
  const first = pick();
  let second = pick();
  while (second === first) second = pick();
  const digits = Array.from({ length: 4 }, () => DIGITS[randomInt(DIGITS.length)]).join("");
  return `${first[0].toUpperCase()}${first.slice(1)}-${digits}-${second}`;
}

/** Rules for passwords people choose themselves. Returns an error message, or null if fine. */
export function passwordProblem(password: string): string | null {
  if (password.length < 8) return "Use at least 8 characters.";
  if (password.length > 128) return "Use at most 128 characters.";
  if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) return "Use both letters and numbers.";
  return null;
}

/** User IDs: lowercase letters, digits, dot, dash, underscore; 3-32 characters. Mirrors the DB check. */
export { USERNAME_PATTERN, suggestUsername } from "./username.ts";
