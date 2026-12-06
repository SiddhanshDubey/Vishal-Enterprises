"use strict";
/** Tests: unauthorized access, authorization, CRUD, validation, public visibility. */
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { createApp } = require("../server");
const auth = require("../src/auth");
const store = require("../src/store");

const ADMIN = "owner@example.com";
const OTHER = "staff@example.com";
const PASS = "test-password-123";
let server, db, base, adminCookie, otherCookie, adminCsrf, otherCsrf;

function cookieHeader(res) {
  const c = res.headers.get("set-cookie") || "";
  const m = c.match(/ve_session=([^;]+)/);
  return m ? `ve_session=${m[1]}` : "";
}
async function login(email, password) {
  const res = await fetch(base + "/admin/login", {
    method: "POST", redirect: "manual",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ email, password }).toString()
  });
  return { res, cookie: cookieHeader(res) };
}
async function getCsrf(cookie) {
  const res = await fetch(base + "/admin", { headers: { Cookie: cookie } });
  const html = await res.text();
  const m = html.match(/name="csrf" content="([^"]+)"/);
  return m ? m[1] : "";
}
function form(obj) { return new URLSearchParams(obj).toString(); }

before(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ve-test-"));
  const dbPath = path.join(tmp, "test.db");
  const app = createApp({ dbPath, adminEmails: ADMIN, sessionSecret: "test-secret" });
  db = app.db; server = app.server;
  auth.createUser(db, ADMIN, PASS);
  auth.createUser(db, OTHER, PASS);
  // seed one category + one published product directly via store
  const cat = store.createCategory(db, { name_en: "Machinery" }).category;
  store.createItem(db, { kind: "product", name_en: "Seed Lathe", category_id: cat.id, price: 1000, published: 1 });
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${server.address().port}`;
  const a = await login(ADMIN, PASS); adminCookie = a.cookie;
  // Non-admin login is blocked at sign-in (403, no session). To test the
  // server-side forbidden path, create a session directly for the other user
  // (simulates a session issued before ADMIN_EMAIL changed).
  const otherUser = auth.findUserByEmail(db, OTHER);
  const s = auth.createSession(db, otherUser.id);
  otherCookie = `ve_session=${s.token}`; otherCsrf = s.csrf;
  adminCsrf = await getCsrf(adminCookie);
});
after(() => { server.close(); if (server.closeAllConnections) server.closeAllConnections(); });

test("unauthenticated cannot open admin pages", async () => {
  const res = await fetch(base + "/admin", { redirect: "manual" });
  assert.equal(res.status, 302);
  assert.match(res.headers.get("location"), /\/admin\/login/);
});
test("unauthenticated cannot call admin API", async () => {
  const res = await fetch(base + "/api/admin/items");
  assert.equal(res.status, 401);
});
test("wrong password is rejected", async () => {
  const { res } = await login(ADMIN, "wrong-password");
  assert.equal(res.status, 401);
});
test("non-admin signed-in user is forbidden (page + API)", async () => {
  // Login itself must also be blocked for non-admin emails:
  const blocked = await login(OTHER, PASS);
  assert.equal(blocked.res.status, 403);
  const page = await fetch(base + "/admin", { headers: { Cookie: otherCookie }, redirect: "manual" });
  assert.equal(page.status, 403);
  const api = await fetch(base + "/api/admin/items", { headers: { Cookie: otherCookie } });
  assert.equal(api.status, 403);
  const mutate = await fetch(base + "/api/admin/items", { method: "POST", headers: { Cookie: otherCookie, "Content-Type": "application/json", "x-csrf-token": otherCsrf }, body: JSON.stringify({ name_en: "Hack" }) });
  assert.equal(mutate.status, 403);
});
test("admin can sign in and open dashboard", async () => {
  const res = await fetch(base + "/admin", { headers: { Cookie: adminCookie } });
  assert.equal(res.status, 200);
  assert.match(await res.text(), /Dashboard/);
});
test("public catalog only shows published items", async () => {
  store.createItem(db, { kind: "product", name_en: "Draft Secret", price: 5, published: 0 });
  const res = await fetch(base + "/api/public/items?kind=product");
  const { items } = await res.json();
  assert.ok(items.some(i => i.name_en === "Seed Lathe"));
  assert.ok(!items.some(i => i.name_en === "Draft Secret"));
});
test("admin CRUD via API: create, update, archive, delete", async () => {
  const headers = { Cookie: adminCookie, "Content-Type": "application/json", "x-csrf-token": adminCsrf };
  const created = await fetch(base + "/api/admin/items", { method: "POST", headers, body: JSON.stringify({ kind: "product", name_en: "Test Widget", price: 499, price_label: "per unit", published: 1 }) });
  assert.equal(created.status, 201);
  const { item } = await created.json();
  assert.equal(item.name_en, "Test Widget");
  // visible publicly
  let pub = await (await fetch(base + "/api/public/items?kind=product")).json();
  assert.ok(pub.items.some(i => i.id === item.id));
  // update
  const upd = await fetch(base + `/api/admin/items/${item.id}`, { method: "PUT", headers, body: JSON.stringify({ kind: "product", name_en: "Test Widget Pro", price: 599, published: 1 }) });
  assert.equal(upd.status, 200);
  assert.equal((await upd.json()).item.name_en, "Test Widget Pro");
  // validation: missing name
  const bad = await fetch(base + "/api/admin/items", { method: "POST", headers, body: JSON.stringify({ kind: "product", name_en: "" }) });
  assert.equal(bad.status, 400);
  // delete
  const del = await fetch(base + `/api/admin/items/${item.id}`, { method: "DELETE", headers });
  assert.equal(del.status, 200);
  pub = await (await fetch(base + "/api/public/items?kind=product")).json();
  assert.ok(!pub.items.some(i => i.id === item.id));
});
test("admin can create a service and reorder items", async () => {
  const headers = { Cookie: adminCookie, "Content-Type": "application/json", "x-csrf-token": adminCsrf };
  const svc = await (await fetch(base + "/api/admin/items", { method: "POST", headers, body: JSON.stringify({ kind: "service", name_en: "Test Service", price_label: "On request", published: 1 }) })).json();
  assert.equal(svc.item.kind, "service");
  const pub = await (await fetch(base + "/api/public/items?kind=service")).json();
  assert.ok(pub.items.some(i => i.id === svc.item.id));
  // reorder via store (move-up/down are form endpoints; store logic tested here)
  const a = store.createItem(db, { kind: "product", name_en: "Order A", published: 1 }).item;
  const b = store.createItem(db, { kind: "product", name_en: "Order B", published: 1 }).item;
  store.moveItem(db, b.id, -1);
  const list = store.listItems(db, { kind: "product" });
  assert.ok(list.findIndex(i => i.id === b.id) < list.findIndex(i => i.id === a.id));
});
test("settings update is reflected publicly; invalid email rejected", async () => {
  const headers = { Cookie: adminCookie, "Content-Type": "application/json", "x-csrf-token": adminCsrf };
  const bad = await fetch(base + "/api/admin/settings", { method: "PUT", headers, body: JSON.stringify({ email: "not-an-email" }) });
  assert.equal(bad.status, 400);
  const ok = await fetch(base + "/api/admin/settings", { method: "PUT", headers, body: JSON.stringify({ phone: "+91 9000000000", address: "Plot 1, MIDC, Amravati" }) });
  assert.equal(ok.status, 200);
  const pub = await (await fetch(base + "/api/public/settings")).json();
  assert.equal(pub.settings.phone, "+91 9000000000");
  assert.equal(pub.settings.address, "Plot 1, MIDC, Amravati");
  // Partial update must not wipe other keys (regression: saveSettings wipe bug)
  const part = await fetch(base + "/api/admin/settings", { method: "PUT", headers, body: JSON.stringify({ hours: "Mon–Sat" }) });
  assert.equal(part.status, 200);
  const after = await (await fetch(base + "/api/public/settings")).json();
  assert.equal(after.settings.hours, "Mon–Sat");
  assert.equal(after.settings.phone, "+91 9000000000");
  assert.equal(after.settings.address, "Plot 1, MIDC, Amravati");
});
test("public enquiry is stored and visible to admin only", async () => {
  const bad = await fetch(base + "/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "A", phone: "123", message: "hi" }) });
  assert.equal(bad.status, 400);
  const ok = await fetch(base + "/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "Test User", phone: "9876543210", message: "Need 10 units" }) });
  assert.equal(ok.status, 201);
  const adminView = await (await fetch(base + "/api/admin/enquiries", { headers: { Cookie: adminCookie } })).json();
  assert.ok(adminView.enquiries.some(e => e.name === "Test User"));
  const otherView = await fetch(base + "/api/admin/enquiries", { headers: { Cookie: otherCookie } });
  assert.equal(otherView.status, 403);
});
test("CSRF is required for admin mutations", async () => {
  const res = await fetch(base + "/api/admin/items", { method: "POST", headers: { Cookie: adminCookie, "Content-Type": "application/json" }, body: JSON.stringify({ name_en: "No CSRF" }) });
  assert.equal(res.status, 403);
});
