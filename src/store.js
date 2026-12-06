"use strict";
/** Data access + validation for items, categories, settings, enquiries. */

const PUBLIC_SETTING_KEYS = ["phone", "whatsapp", "email", "address", "hours", "about_title", "about_text", "hero_title", "hero_subtitle"];
const STOCK = ["in_stock", "low_stock", "out_of_stock"];

function slugify(s) {
  return String(s || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "category";
}
function bool(v) { return v === true || v === 1 || v === "1" || v === "on" || v === "true" ? 1 : 0; }
function numOrNull(v) {
  if (v === "" || v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

/* ---------- Categories ---------- */
function listCategories(db) {
  return db.prepare("SELECT * FROM categories ORDER BY sort_order, id").all();
}
function getCategory(db, id) { return db.prepare("SELECT * FROM categories WHERE id = ?").get(id) || null; }
function validateCategory(input) {
  const errors = [];
  const name_en = String(input.name_en || "").trim();
  if (name_en.length < 2) errors.push("Category name (English) is required (min 2 characters).");
  if (name_en.length > 80) errors.push("Category name must be 80 characters or fewer.");
  return { errors, value: {
    name_en, name_hi: String(input.name_hi || "").trim().slice(0, 80),
    name_mr: String(input.name_mr || "").trim().slice(0, 80),
    icon: String(input.icon || "📦").trim().slice(0, 8) || "📦",
    slug: slugify(input.slug || name_en),
    sort_order: Number.isFinite(Number(input.sort_order)) ? Math.max(0, parseInt(input.sort_order, 10) || 0) : 0
  }};
}
function createCategory(db, input) {
  const { errors, value } = validateCategory(input);
  if (errors.length) return { errors };
  if (db.prepare("SELECT id FROM categories WHERE slug = ?").get(value.slug)) return { errors: ["A category with this name already exists."] };
  const info = db.prepare("INSERT INTO categories (slug, name_en, name_hi, name_mr, icon, sort_order) VALUES (?, ?, ?, ?, ?, ?)")
    .run(value.slug, value.name_en, value.name_hi, value.name_mr, value.icon, value.sort_order);
  return { errors: [], category: getCategory(db, info.lastInsertRowid) };
}
function updateCategory(db, id, input) {
  const { errors, value } = validateCategory(input);
  if (errors.length) return { errors };
  const dup = db.prepare("SELECT id FROM categories WHERE slug = ? AND id != ?").get(value.slug, id);
  if (dup) return { errors: ["A category with this name already exists."] };
  db.prepare("UPDATE categories SET slug=?, name_en=?, name_hi=?, name_mr=?, icon=?, sort_order=? WHERE id=?")
    .run(value.slug, value.name_en, value.name_hi, value.name_mr, value.icon, value.sort_order, id);
  return { errors: [], category: getCategory(db, id) };
}
function deleteCategory(db, id) {
  db.prepare("UPDATE items SET category_id = NULL WHERE category_id = ?").run(id);
  db.prepare("DELETE FROM categories WHERE id = ?").run(id);
}

/* ---------- Items (products + services) ---------- */
function listItems(db, { kind, includeArchived = true, publishedOnly = false } = {}) {
  let sql = "SELECT * FROM items WHERE 1=1";
  const args = [];
  if (kind) { sql += " AND kind = ?"; args.push(kind); }
  if (publishedOnly) { sql += " AND published = 1 AND archived = 0"; }
  else if (!includeArchived) { sql += " AND archived = 0"; }
  sql += " ORDER BY sort_order ASC, featured DESC, id ASC";
  return db.prepare(sql).all(...args);
}
function getItem(db, id) { return db.prepare("SELECT * FROM items WHERE id = ?").get(id) || null; }

function validateItem(db, input, existingId = null) {
  const errors = [];
  const kind = input.kind === "service" ? "service" : "product";
  const name_en = String(input.name_en || "").trim();
  if (name_en.length < 2) errors.push("Name (English) is required (min 2 characters).");
  if (name_en.length > 120) errors.push("Name must be 120 characters or fewer.");
  const category_id = input.category_id ? Number(input.category_id) : null;
  if (category_id !== null && !getCategory(db, category_id)) errors.push("Selected category does not exist.");
  const price = numOrNull(input.price);
  if (Number.isNaN(price)) errors.push("Price must be a number (or leave blank).");
  else if (price !== null && price < 0) errors.push("Price cannot be negative.");
  const image_url = String(input.image_url || "").trim();
  if (image_url && !/^(https?:\/\/|\/)[^\s]+$/.test(image_url)) errors.push("Image must be a web link starting with http://, https:// or /");
  if (image_url.length > 500) errors.push("Image link is too long.");
  const sku = String(input.sku || "").trim().slice(0, 40);
  if (sku) {
    const dup = db.prepare("SELECT id FROM items WHERE sku = ? AND id != ?").get(sku, existingId || 0);
    if (dup) errors.push("This SKU is already used by another item.");
  }
  const stock_status = STOCK.includes(input.stock_status) ? input.stock_status : "in_stock";
  const moq = Math.max(1, parseInt(input.moq, 10) || 1);
  const lead = numOrNull(input.lead_days);
  if (lead !== null && (Number.isNaN(lead) || lead < 0)) errors.push("Lead time must be 0 or more days.");
  const rating = numOrNull(input.rating);
  if (rating !== null && (Number.isNaN(rating) || rating < 0 || rating > 5)) errors.push("Rating must be between 0 and 5.");
  const sort_order = Math.max(0, parseInt(input.sort_order, 10) || 0);
  return { errors, value: {
    kind, sku, name_en,
    name_hi: String(input.name_hi || "").trim().slice(0, 120),
    name_mr: String(input.name_mr || "").trim().slice(0, 120),
    description_en: String(input.description_en || "").trim().slice(0, 2000),
    description_hi: String(input.description_hi || "").trim().slice(0, 2000),
    description_mr: String(input.description_mr || "").trim().slice(0, 2000),
    category_id, image_url,
    icon: String(input.icon || "📦").trim().slice(0, 8) || "📦",
    price, price_label: String(input.price_label || "").trim().slice(0, 80),
    featured: bool(input.featured), published: bool(input.published),
    stock_status, moq, lead_days: lead, rating, badge: String(input.badge || "").trim().slice(0, 30),
    sort_order
  }};
}
function createItem(db, input) {
  const { errors, value } = validateItem(db, input);
  if (errors.length) return { errors };
  const max = db.prepare("SELECT COALESCE(MAX(sort_order),0) AS m FROM items WHERE kind = ?").get(value.kind).m;
  const info = db.prepare(
    `INSERT INTO items (kind, sku, name_en, name_hi, name_mr, description_en, description_hi, description_mr, category_id, image_url, icon, price, price_label, featured, published, archived, sort_order, stock_status, moq, lead_days, rating, badge)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?)`
  ).run(value.kind, value.sku, value.name_en, value.name_hi, value.name_mr, value.description_en, value.description_hi, value.description_mr,
    value.category_id, value.image_url, value.icon, value.price, value.price_label, value.featured, value.published, max + 1,
    value.stock_status, value.moq, value.lead_days, value.rating, value.badge);
  return { errors: [], item: getItem(db, info.lastInsertRowid) };
}
function updateItem(db, id, input) {
  const existing = getItem(db, id);
  if (!existing) return { errors: ["Item not found."] };
  const { errors, value } = validateItem(db, input, id);
  if (errors.length) return { errors };
  db.prepare(
    `UPDATE items SET kind=?, sku=?, name_en=?, name_hi=?, name_mr=?, description_en=?, description_hi=?, description_mr=?, category_id=?, image_url=?, icon=?, price=?, price_label=?, featured=?, published=?, sort_order=?, stock_status=?, moq=?, lead_days=?, rating=?, badge=?, updated_at=datetime('now') WHERE id=?`
  ).run(value.kind, value.sku, value.name_en, value.name_hi, value.name_mr, value.description_en, value.description_hi, value.description_mr,
    value.category_id, value.image_url, value.icon, value.price, value.price_label, value.featured, value.published, value.sort_order,
    value.stock_status, value.moq, value.lead_days, value.rating, value.badge, id);
  return { errors: [], item: getItem(db, id) };
}
function setArchived(db, id, archived) { db.prepare("UPDATE items SET archived=?, updated_at=datetime('now') WHERE id=?").run(archived ? 1 : 0, id); }
function deleteItem(db, id) { db.prepare("DELETE FROM items WHERE id = ?").run(id); }
function moveItem(db, id, dir) {
  const item = getItem(db, id); if (!item) return;
  const neighbor = db.prepare(
    dir < 0
      ? "SELECT * FROM items WHERE kind=? AND sort_order < ? ORDER BY sort_order DESC, id DESC LIMIT 1"
      : "SELECT * FROM items WHERE kind=? AND sort_order > ? ORDER BY sort_order ASC, id ASC LIMIT 1"
  ).get(item.kind, item.sort_order);
  if (!neighbor) return;
  db.prepare("UPDATE items SET sort_order=? WHERE id=?").run(neighbor.sort_order, item.id);
  db.prepare("UPDATE items SET sort_order=? WHERE id=?").run(item.sort_order, neighbor.id);
}

/* ---------- Settings ---------- */
function getSettings(db) {
  const rows = db.prepare("SELECT key, value FROM settings").all();
  const out = {}; for (const k of PUBLIC_SETTING_KEYS) out[k] = "";
  for (const r of rows) if (PUBLIC_SETTING_KEYS.includes(r.key)) out[r.key] = r.value;
  return out;
}
function validateSettings(input) {
  const errors = [];
  const value = {};
  for (const k of PUBLIC_SETTING_KEYS) value[k] = String(input[k] || "").trim().slice(0, k === "about_text" || k === "hero_subtitle" ? 2000 : 500);
  if (value.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) errors.push("Contact email must be a valid email address (or leave blank).");
  if (value.phone && value.phone.replace(/\D/g, "").length < 10) errors.push("Phone must have at least 10 digits (or leave blank).");
  if (value.whatsapp && value.whatsapp.replace(/\D/g, "").length < 10) errors.push("WhatsApp number must have at least 10 digits (or leave blank).");
  return { errors, value };
}
function saveSettings(db, input) {
  const { errors, value } = validateSettings(input);
  if (errors.length) return { errors };
  const stmt = db.prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value");
  // Only write keys the caller actually provided — partial updates must not
  // wipe other fields (e.g. saving a phone number must not clear hero text).
  for (const k of PUBLIC_SETTING_KEYS) {
    if (Object.prototype.hasOwnProperty.call(input, k)) stmt.run(k, value[k]);
  }
  return { errors: [], settings: getSettings(db) };
}

/* ---------- Enquiries ---------- */
function validateEnquiry(input) {
  const errors = [];
  const name = String(input.name || "").trim();
  const phone = String(input.phone || "").trim();
  const message = String(input.message || "").trim();
  if (name.length < 2) errors.push("Please enter your name.");
  if (phone.replace(/\D/g, "").length < 10) errors.push("Please enter a valid phone number (at least 10 digits).");
  if (input.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(input.email).trim())) errors.push("Please enter a valid email (or leave blank).");
  if (message.length < 5) errors.push("Please write a short message.");
  return { errors, value: { name: name.slice(0, 120), phone: phone.slice(0, 30), email: String(input.email || "").trim().slice(0, 120), interest: String(input.interest || "").trim().slice(0, 120), message: message.slice(0, 2000) } };
}
function createEnquiry(db, input) {
  const { errors, value } = validateEnquiry(input);
  if (errors.length) return { errors };
  const info = db.prepare("INSERT INTO enquiries (name, phone, email, interest, message) VALUES (?, ?, ?, ?, ?)")
    .run(value.name, value.phone, value.email, value.interest, value.message);
  return { enquiry: db.prepare("SELECT * FROM enquiries WHERE id = ?").get(info.lastInsertRowid) };
}
function listEnquiries(db) { return db.prepare("SELECT * FROM enquiries ORDER BY id DESC LIMIT 200").all(); }
function deleteEnquiry(db, id) { db.prepare("DELETE FROM enquiries WHERE id = ?").run(id); }

module.exports = { PUBLIC_SETTING_KEYS, slugify, listCategories, getCategory, createCategory, updateCategory, deleteCategory, listItems, getItem, validateItem, createItem, updateItem, setArchived, deleteItem, moveItem, getSettings, validateSettings, saveSettings, validateEnquiry, createEnquiry, listEnquiries, deleteEnquiry };
