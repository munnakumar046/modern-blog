#!/usr/bin/env node
/**
 * Generates a bcrypt hash for the admin password.
 *
 * Usage:
 *   npm run hash-password -- "YourStrongPassword"
 *
 * The hash contains `$` characters, which Next.js would otherwise treat as
 * variable references when loading `.env` files. The printed `ADMIN_PASSWORD_HASH=`
 * line therefore has every `$` escaped with a backslash, ready to paste into
 * `.env.local`. (Hosting dashboards store env vars literally — use the raw
 * hash printed at the end there.)
 */
import bcrypt from "bcryptjs";

const password = process.argv[2];

if (!password) {
  console.error('Usage: npm run hash-password -- "YourStrongPassword"');
  process.exit(1);
}

if (password.length < 8) {
  console.error("Password must be at least 8 characters long.");
  process.exit(1);
}

const SALT_ROUNDS = 12;
const hash = await bcrypt.hash(password, SALT_ROUNDS);
const escapedForEnvFile = hash.replaceAll("$", "\\$");

console.log("");
console.log("Paste this line into .env.local (replacing the existing one):");
console.log("");
console.log(`ADMIN_PASSWORD_HASH=${escapedForEnvFile}`);
console.log("");
console.log(
  "The backslashes escape `$` because Next.js expands $variables in .env files.",
);
console.log(
  "For hosting dashboards (Vercel, Railway, etc.) set ADMIN_PASSWORD_HASH to the raw hash:",
);
console.log("");
console.log(hash);
console.log("");
