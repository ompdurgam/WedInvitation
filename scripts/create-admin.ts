/**
 * Create (or reset) an admin login.
 *
 *   npm run admin:create -- --username admin --name "Your Name"
 *   npm run admin:create -- --username admin --reset      # new password for an existing admin
 *
 * Prints the generated password once. Runs on Node's built-in TypeScript support.
 */
import { parseArgs } from "node:util";
import postgres from "postgres";
import { generatePassword, hashPassword } from "../src/lib/auth/password.ts";
import { USERNAME_PATTERN } from "../src/lib/auth/username.ts";

const { values } = parseArgs({
  options: {
    username: { type: "string", default: "admin" },
    name: { type: "string" },
    password: { type: "string" },
    reset: { type: "boolean", default: false },
  },
});

const username = values.username!.trim().toLowerCase();
if (!USERNAME_PATTERN.test(username)) {
  console.error("User ID: 3–32 characters, lowercase letters, numbers, dot, dash or underscore.");
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Run `npm run db:env` and `npm run db:up` first.");
  process.exit(1);
}

const sql = postgres(process.env.DATABASE_URL, { max: 1 });
const password = values.password ?? generatePassword();
const hash = await hashPassword(password);

try {
  const [existing] = await sql`select id, role from users where username = ${username}`;
  if (existing && !values.reset) {
    console.error(`"${username}" already exists. Add --reset to give it a new password.`);
    process.exitCode = 1;
  } else if (existing) {
    await sql`update users set password_hash = ${hash}, role = 'admin', is_active = true,
              must_change_password = true, updated_at = now() where id = ${existing.id}`;
    await sql`delete from sessions where user_id = ${existing.id}`;
    print("Admin password reset");
  } else {
    await sql`insert into users (username, password_hash, role, name, must_change_password)
              values (${username}, ${hash}, 'admin', ${values.name ?? null}, true)`;
    print("Admin created");
  }
} finally {
  await sql.end();
}

function print(title: string) {
  console.log(`\n${title}\n  User ID:  ${username}\n  Password: ${password}\n\nSign in at /login. Keep this password safe; it is not shown again.\n`);
}
