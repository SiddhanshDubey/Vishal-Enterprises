"use strict";
/**
 * Create the first admin account. No credentials are hard-coded.
 * Usage:
 *   ADMIN_EMAIL=owner@example.com ADMIN_PASSWORD='a-strong-password' npm run create-admin
 *   node scripts/create-admin.js owner@example.com 'a-strong-password'
 * Then set ADMIN_EMAIL in .env to the same email (only that email can use /admin).
 */
const path = require("path");
const { loadEnv } = require("../server");
loadEnv();
const { initDb } = require("../src/db");
const auth = require("../src/auth");

const email = process.argv[2] || process.env.ADMIN_EMAIL;
const password = process.argv[3] || process.env.ADMIN_PASSWORD;
if (!email || !password) {
  console.error("Usage: node scripts/create-admin.js <email> <password>  (password min 10 chars)");
  console.error("Or set ADMIN_EMAIL and ADMIN_PASSWORD in .env, then run: npm run create-admin");
  process.exit(1);
}
const dbPath = process.env.DATABASE_PATH || path.join(__dirname, "..", "data", "app.db");
const db = initDb(dbPath);
try {
  const user = auth.createUser(db, email, password);
  console.log(`Admin account created: ${user.email}`);
  console.log(`Next: set ADMIN_EMAIL=${user.email} in .env, then run: npm start  →  open /admin`);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
