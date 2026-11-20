/**
 * Loads the project's `.env` for CLI scripts (migrate, seed, db:test).
 *
 * `next dev` / `next start` load `.env` on their own, but plain `node` scripts do not,
 * so without this the migration runner connects with an empty user and fails with
 * "Access denied for user ''@'localhost'".
 *
 * Values in `.env` win over variables already exported in the shell, so a stale
 * DATABASE_URL left in the shell (e.g. from another site on the same server) cannot
 * make the migration hit the wrong database.
 */
import fs from "node:fs";
import path from "node:path";
import { parseEnv } from "node:util";

const envPath = path.join(process.cwd(), ".env");

if (fs.existsSync(envPath)) {
  const parsed = parseEnv(fs.readFileSync(envPath, "utf8")) as Record<string, string>;
  for (const [key, value] of Object.entries(parsed)) {
    process.env[key] = value;
  }
} else {
  console.warn(`[env] No .env found at ${envPath} — using shell environment only.`);
}
