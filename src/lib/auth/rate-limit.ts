// Simple in-memory limiter for login attempts (per User ID and per IP).
// Fine for one server; with several servers, move this to the database or Redis.
import "server-only";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;

const failures = new Map<string, { count: number; first: number }>();

export function isLimited(key: string, max = MAX_FAILURES): boolean {
  const entry = failures.get(key);
  if (!entry) return false;
  if (Date.now() - entry.first > WINDOW_MS) {
    failures.delete(key);
    return false;
  }
  return entry.count >= max;
}

/** Upper bound on tracked keys, so a flood of made-up User IDs or IPs can't grow memory forever. */
const MAX_KEYS = 50_000;

function prune(now: number) {
  for (const [k, v] of failures) if (now - v.first > WINDOW_MS) failures.delete(k);
  // still full: drop the oldest entries (Map keeps insertion order)
  for (const k of failures.keys()) {
    if (failures.size < MAX_KEYS) break;
    failures.delete(k);
  }
}

export function recordFailure(key: string) {
  const now = Date.now();
  if (failures.size >= MAX_KEYS) prune(now);
  const entry = failures.get(key);
  if (!entry || now - entry.first > WINDOW_MS) failures.set(key, { count: 1, first: now });
  else entry.count++;
}

export function clearFailures(key: string) {
  failures.delete(key);
}
