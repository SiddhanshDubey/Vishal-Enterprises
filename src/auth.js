"use strict";
/** Authentication + server-side authorization. No hard-coded credentials. */
const crypto = require("crypto");

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}
function verifyPassword(password, stored) {
  try {
    const [salt, hash] = String(stored).split(":");
    if (!salt || !hash) return false;
    const candidate = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(hash, "hex");
    return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
  } catch { return false; }
}
function tokenHash(token) { return crypto.createHash("sha256").update(token).digest("hex"); }
function newToken() { return crypto.randomBytes(32).toString("hex"); }
function newCsrf() { return crypto.randomBytes(24).toString("hex"); }

function parseAdminEmails(raw) {
  return String(raw || "").split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
}
function isAdminEmail(email, adminEmails) {
  if (!adminEmails || adminEmails.length === 0) return false; // fail closed
  return adminEmails.includes(String(email || "").trim().toLowerCase());
}

function parseCookies(req) {
  const out = {};
  for (const part of String(req.headers.cookie || "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}
function sessionCookie(token, secure) {
  return `ve_session=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${12 * 3600}${secure ? "; Secure" : ""}`;
}
function clearCookie() { return "ve_session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0"; }

function createSession(db, userId) {
  const token = newToken();
  const csrf = newCsrf();
  const expires = new Date(Date.now() + 12 * 3600 * 1000).toISOString();
  db.prepare("INSERT INTO sessions (id, user_id, csrf_token, expires_at) VALUES (?, ?, ?, ?)")
    .run(tokenHash(token), userId, csrf, expires);
  return { token, csrf };
}
function getSession(db, req) {
  const token = parseCookies(req).ve_session;
  if (!token) return null;
  const row = db.prepare(
    `SELECT s.csrf_token, s.expires_at, u.id AS user_id, u.email
     FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ?`
  ).get(tokenHash(token));
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare("DELETE FROM sessions WHERE id = ?").run(tokenHash(token));
    return null;
  }
  return row;
}
function deleteSession(db, req) {
  const token = parseCookies(req).ve_session;
  if (token) db.prepare("DELETE FROM sessions WHERE id = ?").run(tokenHash(token));
}
function findUserByEmail(db, email) {
  return db.prepare("SELECT * FROM users WHERE email = ? COLLATE NOCASE").get(String(email || "").trim().toLowerCase());
}
function createUser(db, email, password) {
  const normalized = String(email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) throw new Error("Enter a valid email address.");
  if (!password || password.length < 10) throw new Error("Password must be at least 10 characters.");
  if (findUserByEmail(db, normalized)) throw new Error("An account with this email already exists.");
  const info = db.prepare("INSERT INTO users (email, password_hash) VALUES (?, ?)").run(normalized, hashPassword(password));
  return { id: info.lastInsertRowid, email: normalized };
}

module.exports = { hashPassword, verifyPassword, tokenHash, parseAdminEmails, isAdminEmail, parseCookies, sessionCookie, clearCookie, createSession, getSession, deleteSession, findUserByEmail, createUser };
