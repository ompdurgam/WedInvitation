type PgError = { code?: string; constraint_name?: string; message?: string; cause?: unknown };

/** True when Postgres rejected a duplicate on the named unique constraint (Drizzle wraps the error in `cause`). */
export function isUniqueViolation(e: unknown, constraint: string): boolean {
  if (typeof e !== "object" || e === null) return false;
  const err = e as PgError;
  if (err.code === "23505") return String(err.constraint_name ?? err.message ?? "").includes(constraint);
  return isUniqueViolation(err.cause, constraint);
}
