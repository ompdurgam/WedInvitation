// Database client for server code only (route handlers, server actions, server components).
import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local (or run `npm run db:env`).");
}

// Reuse one connection pool across hot reloads in development.
const globalForDb = globalThis as unknown as { pgClient?: ReturnType<typeof postgres> };
// Pool per server instance. With many instances (serverless), keep this small and put a pooler
// (PgBouncer / Supabase / Neon pooled URL) in DATABASE_URL; set DATABASE_POOLER=transaction then,
// because transaction-mode poolers can't keep prepared statements.
const client =
  globalForDb.pgClient ??
  postgres(url, {
    max: Number(process.env.DATABASE_POOL_MAX) || 10,
    idle_timeout: 20, // seconds before an idle connection is closed
    connect_timeout: 10,
    prepare: process.env.DATABASE_POOLER !== "transaction",
  });
if (process.env.NODE_ENV !== "production") globalForDb.pgClient = client;

export const db = drizzle(client, { schema, casing: "snake_case" });
export { schema };
