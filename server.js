"use strict";
/**
 * Vishal Enterprises — server.
 * Public catalog + secure admin. Node stdlib only (no dependencies).
 * Storage: SQLite file (see src/db.js). Postgres/Supabase schema in supabase/.
 * Authorization: only signed-in users whose email is in ADMIN_EMAIL allowlist
 * can access /admin/* or /api/admin/* (server-side, fail-closed).
 */
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { initDb } = require("./src/db");
const auth = require("./src/auth");
const store = require("./src/store");
const admin = require("./src/admin");

/* ---------- env (tiny .env loader, no dependency) ---------- */
function loadEnv(file = path.join(__dirname, ".env")) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
loadEnv();

const ROOT = __dirname;
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".json": "application/json; charset=utf-8", ".ico": "image/x-icon" };

function send(res, status, body, type = "text/html; charset=utf-8", extra = {}) {
  res.writeHead(status, { "Content-Type": type, "X-Content-Type-Options": "nosniff", "X-Frame-Options": "SAMEORIGIN", "Referrer-Policy": "strict-origin-when-cross-origin", ...extra });
  res.end(body);
}
function sendJson(res, status, obj) { send(res, status, JSON.stringify(obj), "application/json; charset=utf-8"); }
function redirect(res, location, extra = {}) { res.writeHead(302, { Location: location, ...extra }); res.end(); }

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on("data", c => { size += c.length; if (size > 1_000_000) { reject(new Error("Body too large")); req.destroy(); } else chunks.push(c); });
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      const type = req.headers["content-type"] || "";
      if (type.includes("application/json")) { try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); } }
      else { const out = {}; for (const [k, v] of new URLSearchParams(raw)) out[k] = v; resolve(out); }
    });
    req.on("error", reject);
  });
}

function createApp(opts = {}) {
  const dbPath = opts.dbPath || process.env.DATABASE_PATH || path.join(ROOT, "data", "app.db");
  const adminEmails = auth.parseAdminEmails(opts.adminEmails ?? process.env.ADMIN_EMAIL);
  const sessionSecret = opts.sessionSecret || process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");
  const secureCookies = opts.secureCookies ?? (process.env.NODE_ENV === "production");
  if (!process.env.SESSION_SECRET && !opts.sessionSecret) console.warn("[warn] SESSION_SECRET not set — using an ephemeral secret (sessions reset on restart). Set it in .env for production.");
  if (adminEmails.length === 0) console.warn("[warn] ADMIN_EMAIL not set — admin access is disabled (fail closed). Set ADMIN_EMAIL in .env.");
  const db = initDb(dbPath);

  const loginAttempts = new Map(); // email -> {count, first}
  function rateLimited(email) {
    const now = Date.now(); const rec = loginAttempts.get(email) || { count: 0, first: now };
    if (now - rec.first > 15 * 60 * 1000) { loginAttempts.set(email, { count: 1, first: now }); return false; }
    rec.count++; loginAttempts.set(email, rec);
    return rec.count > 10;
  }

  function checkCsrf(req, body) {
    const session = auth.getSession(db, req);
    if (!session) return false;
    const token = (body && (body._csrf || body.csrf)) || req.headers["x-csrf-token"] || "";
    return token && token === session.csrf_token;
  }
  function adminSession(req) {
    const s = auth.getSession(db, req);
    if (!s) return null;
    if (!auth.isAdminEmail(s.email, adminEmails)) return { forbidden: true, session: s };
    return { session: s };
  }
  function requireAdminPage(req, res) {
    const r = adminSession(req);
    if (!r) { redirect(res, "/admin/login"); return null; }
    if (r.forbidden) { send(res, 403, admin.layout("Access denied", `<div class="card"><h1>Access denied</h1><p>Only the owner email (<code>ADMIN_EMAIL</code>) can use the admin area. You are signed in as <b>${admin.esc(r.session.email)}</b>.</p><p><a href="/admin/logout">Sign out</a> · <a href="/">Back to website</a></p></div>`, { user: r.session })); return null; }
    return r.session;
  }
  function requireAdminApi(req, res) {
    const r = adminSession(req);
    if (!r) { sendJson(res, 401, { error: "Not signed in." }); return null; }
    if (r.forbidden) { sendJson(res, 403, { error: "Forbidden: only the ADMIN_EMAIL account can do this." }); return null; }
    return r.session;
  }

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://localhost");
      const p = url.pathname;
      const method = req.method;

      /* ----- public API ----- */
      if (p === "/api/health" && method === "GET") return sendJson(res, 200, { ok: true });
      if (p === "/api/public/categories" && method === "GET") return sendJson(res, 200, { categories: store.listCategories(db) });
      if (p === "/api/public/items" && method === "GET") {
        const kind = url.searchParams.get("kind") === "service" ? "service" : "product";
        return sendJson(res, 200, { items: store.listItems(db, { kind, publishedOnly: true }) });
      }
      if (p === "/api/public/settings" && method === "GET") return sendJson(res, 200, { settings: store.getSettings(db) });
      if (p === "/api/enquiries" && method === "POST") {
        const body = await readBody(req);
        const { errors, value } = store.validateEnquiry(body);
        if (errors.length) return sendJson(res, 400, { errors });
        store.createEnquiry(db, value);
        return sendJson(res, 201, { ok: true });
      }

      /* ----- admin JSON API (same server-side auth) ----- */
      if (p.startsWith("/api/admin/")) {
        const session = requireAdminApi(req, res); if (!session) return;
        return handleAdminApi(req, res, p, method, session);
      }

      /* ----- admin pages ----- */
      if (p === "/admin/login" && method === "GET") return send(res, 200, admin.loginPage());
      if (p === "/admin/login" && method === "POST") {
        const body = await readBody(req);
        const email = String(body.email || "").trim().toLowerCase();
        if (rateLimited(email)) return send(res, 429, admin.loginPage({ errors: ["Too many attempts. Try again in 15 minutes."] }));
        const user = auth.findUserByEmail(db, email);
        if (!user || !auth.verifyPassword(String(body.password || ""), user.password_hash)) {
          return send(res, 401, admin.loginPage({ errors: ["Invalid email or password."] }));
        }
        if (!auth.isAdminEmail(user.email, adminEmails)) {
          return send(res, 403, admin.loginPage({ errors: ["This account is not the owner admin (ADMIN_EMAIL). Access denied."] }));
        }
        const { token } = auth.createSession(db, user.id);
        return redirect(res, "/admin", { "Set-Cookie": auth.sessionCookie(token, secureCookies) });
      }
      if ((p === "/admin/logout") && (method === "GET" || method === "POST")) {
        auth.deleteSession(db, req);
        return redirect(res, "/admin/login", { "Set-Cookie": auth.clearCookie() });
      }
      if (p === "/admin" && method === "GET") {
        const s = requireAdminPage(req, res); if (!s) return;
        return send(res, 200, admin.dashboard(db, s, { flash: url.searchParams.get("flash") || undefined, csrf: s.csrf_token }));
      }
      if (p === "/admin/items" && method === "GET") {
        const s = requireAdminPage(req, res); if (!s) return;
        const kind = url.searchParams.get("kind") === "service" ? "service" : "product";
        return send(res, 200, admin.itemsPage(db, s, kind, { flash: url.searchParams.get("flash") || undefined, q: url.searchParams.get("q") || "", csrf: s.csrf_token }));
      }
      if (p === "/admin/items/new" && method === "GET") {
        const s = requireAdminPage(req, res); if (!s) return;
        const kind = url.searchParams.get("kind") === "service" ? "service" : "product";
        return send(res, 200, admin.itemFormPage(db, s, kind, null, { csrf: s.csrf_token }));
      }
      if (p === "/admin/items" && method === "POST") {
        const s = requireAdminPage(req, res); if (!s) return;
        const body = await readBody(req);
        if (!checkCsrf(req, body)) return send(res, 403, admin.layout("Error", `<div class="card"><h1>Security check failed</h1><p>Please go back and try again.</p></div>`, { user: s }));
        const kind = body.kind === "service" ? "service" : "product";
        const { errors, item } = store.createItem(db, body);
        if (errors.length) return send(res, 400, admin.itemFormPage(db, s, kind, body, { errors, csrf: s.csrf_token }));
        return redirect(res, `/admin/items?kind=${kind}&flash=${encodeURIComponent("Saved: " + item.name_en)}`);
      }
      const itemMatch = p.match(/^\/admin\/items\/(\d+)(?:\/(edit|archive|unarchive|delete|move-up|move-down))?$/);
      if (itemMatch) {
        const s = requireAdminPage(req, res); if (!s) return;
        const id = Number(itemMatch[1]); const action = itemMatch[2];
        const item = store.getItem(db, id);
        if (!item) return send(res, 404, admin.layout("Not found", `<div class="card"><h1>Not found</h1></div>`, { user: s }));
        if (method === "GET" && action === "edit") return send(res, 200, admin.itemFormPage(db, s, item.kind, item, { csrf: s.csrf_token }));
        if (method === "POST") {
          const body = await readBody(req);
          if (!checkCsrf(req, body)) return send(res, 403, admin.layout("Error", `<div class="card"><h1>Security check failed</h1></div>`, { user: s }));
          if (!action) {
            const { errors } = store.updateItem(db, id, body);
            if (errors.length) return send(res, 400, admin.itemFormPage(db, s, item.kind, { ...item, ...body }, { errors, csrf: s.csrf_token }));
            return redirect(res, `/admin/items?kind=${item.kind}&flash=${encodeURIComponent("Changes saved.")}`);
          }
          if (action === "archive") store.setArchived(db, id, true);
          if (action === "unarchive") store.setArchived(db, id, false);
          if (action === "delete") store.deleteItem(db, id);
          if (action === "move-up") store.moveItem(db, id, -1);
          if (action === "move-down") store.moveItem(db, id, 1);
          const flash = action === "delete" ? "Deleted." : action === "archive" ? "Archived (hidden from website)." : action === "unarchive" ? "Restored." : "Order updated.";
          return redirect(res, `/admin/items?kind=${item.kind}&flash=${encodeURIComponent(flash)}`);
        }
      }
      if (p === "/admin/categories" && method === "GET") {
        const s = requireAdminPage(req, res); if (!s) return;
        return send(res, 200, admin.categoriesPage(db, s, { flash: url.searchParams.get("flash") || undefined, csrf: s.csrf_token }));
      }
      if (p === "/admin/categories" && method === "POST") {
        const s = requireAdminPage(req, res); if (!s) return;
        const body = await readBody(req);
        if (!checkCsrf(req, body)) return send(res, 403, admin.layout("Error", `<div class="card"><h1>Security check failed</h1></div>`, { user: s }));
        const { errors } = store.createCategory(db, body);
        if (errors.length) return send(res, 400, admin.categoriesPage(db, s, { errors, csrf: s.csrf_token }));
        return redirect(res, "/admin/categories?flash=Category+added.");
      }
      const catMatch = p.match(/^\/admin\/categories\/(\d+)\/(edit|delete)$/);
      if (catMatch && method === "POST") {
        const s = requireAdminPage(req, res); if (!s) return;
        const body = await readBody(req);
        if (!checkCsrf(req, body)) return send(res, 403, admin.layout("Error", `<div class="card"><h1>Security check failed</h1></div>`, { user: s }));
        const id = Number(catMatch[1]);
        if (catMatch[2] === "edit") {
          const existing = store.getCategory(db, id);
          const { errors } = store.updateCategory(db, id, { ...existing, ...body });
          if (errors.length) return send(res, 400, admin.categoriesPage(db, s, { errors, csrf: s.csrf_token }));
        } else store.deleteCategory(db, id);
        return redirect(res, "/admin/categories?flash=Saved.");
      }
      if (p === "/admin/settings" && method === "GET") {
        const s = requireAdminPage(req, res); if (!s) return;
        return send(res, 200, admin.settingsPage(db, s, { flash: url.searchParams.get("flash") || undefined, csrf: s.csrf_token }));
      }
      if (p === "/admin/settings" && method === "POST") {
        const s = requireAdminPage(req, res); if (!s) return;
        const body = await readBody(req);
        if (!checkCsrf(req, body)) return send(res, 403, admin.layout("Error", `<div class="card"><h1>Security check failed</h1></div>`, { user: s }));
        const { errors } = store.saveSettings(db, body);
        if (errors.length) return send(res, 400, admin.settingsPage(db, s, { errors, csrf: s.csrf_token }));
        return redirect(res, "/admin/settings?flash=Business+details+saved.+The+website+is+updated.");
      }
      if (p === "/admin/enquiries" && method === "GET") {
        const s = requireAdminPage(req, res); if (!s) return;
        return send(res, 200, admin.enquiriesPage(db, s, { flash: url.searchParams.get("flash") || undefined, csrf: s.csrf_token }));
      }
      const enqMatch = p.match(/^\/admin\/enquiries\/(\d+)\/delete$/);
      if (enqMatch && method === "POST") {
        const s = requireAdminPage(req, res); if (!s) return;
        const body = await readBody(req);
        if (!checkCsrf(req, body)) return send(res, 403, admin.layout("Error", `<div class="card"><h1>Security check failed</h1></div>`, { user: s }));
        store.deleteEnquiry(db, Number(enqMatch[1]));
        return redirect(res, "/admin/enquiries?flash=Enquiry+deleted.");
      }

      /* ----- static files ----- */
      const staticPaths = { "/": "index.html", "/index.html": "index.html" };
      let file = staticPaths[p] || p.replace(/^\//, "");
      if (file.startsWith("css/") || file.startsWith("js/") || file.startsWith("assets/") || file === "index.html") {
        const full = path.join(ROOT, file);
        if (full.startsWith(ROOT) && fs.existsSync(full) && fs.statSync(full).isFile()) {
          return send(res, 200, fs.readFileSync(full), MIME[path.extname(full)] || "application/octet-stream", { "Cache-Control": "public, max-age=300" });
        }
      }
      return send(res, 404, "Not found. <a href='/'>Home</a>");
    } catch (err) {
      console.error(err);
      return send(res, 500, "Something went wrong. Please try again.");
    }
  });

  async function handleAdminApi(req, res, p, method, session) {
    const body = method === "GET" ? {} : await readBody(req);
    if (method !== "GET" && !checkCsrf(req, body)) return sendJson(res, 403, { error: "CSRF check failed." });
    if (p === "/api/admin/items" && method === "GET") return sendJson(res, 200, { items: store.listItems(db, {}) });
    if (p === "/api/admin/items" && method === "POST") {
      const { errors, item } = store.createItem(db, body);
      if (errors.length) return sendJson(res, 400, { errors });
      return sendJson(res, 201, { item });
    }
    const m = p.match(/^\/api\/admin\/items\/(\d+)$/);
    if (m) {
      const id = Number(m[1]);
      if (method === "GET") { const item = store.getItem(db, id); return item ? sendJson(res, 200, { item }) : sendJson(res, 404, { error: "Not found." }); }
      if (method === "PUT" || method === "PATCH") {
        const { errors, item } = store.updateItem(db, id, body);
        if (errors.length) return sendJson(res, 400, { errors });
        return sendJson(res, 200, { item });
      }
      if (method === "DELETE") { store.deleteItem(db, id); return sendJson(res, 200, { ok: true }); }
    }
    if (p === "/api/admin/settings" && method === "GET") return sendJson(res, 200, { settings: store.getSettings(db) });
    if (p === "/api/admin/settings" && method === "PUT") {
      const { errors, settings } = store.saveSettings(db, body);
      if (errors.length) return sendJson(res, 400, { errors });
      return sendJson(res, 200, { settings });
    }
    if (p === "/api/admin/enquiries" && method === "GET") return sendJson(res, 200, { enquiries: store.listEnquiries(db) });
    return sendJson(res, 404, { error: "Not found." });
  }

  return { server, db, adminEmails };
}

if (require.main === module) {
  const port = Number(process.env.PORT || 8000);
  const { server } = createApp();
  server.listen(port, "0.0.0.0", () => console.log(`Vishal Enterprises running at http://localhost:${port}  (admin: /admin)`));
}

module.exports = { createApp, loadEnv };
