// Creates .env.local from .env.example with a random database password.
// Safe to re-run: it never overwrites an existing .env.local.
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const target = new URL("../.env.local", import.meta.url);
const template = new URL("../.env.example", import.meta.url);

if (existsSync(target)) {
  console.log(".env.local already exists, leaving it unchanged.");
} else {
  const password = randomBytes(18).toString("base64url");
  const body = readFileSync(template, "utf8")
    .replaceAll("change-me", password)
    .replace(/^# Copy this file.*$/m, "# Local development settings, generated from .env.example. Not committed.");
  writeFileSync(target, body);
  console.log("Created .env.local with a random database password.");
}
