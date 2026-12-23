import { defineConfig } from "drizzle-kit";

// Drizzle Kit runs outside Next.js, so load .env.local ourselves.
try {
  process.loadEnvFile(".env.local");
} catch {
  // no .env.local: fall back to variables already in the environment (e.g. CI)
}

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. Run `npm run db:env` to create .env.local.");
}

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  casing: "snake_case",
  dbCredentials: { url: process.env.DATABASE_URL },
  strict: true,
  verbose: true,
});
