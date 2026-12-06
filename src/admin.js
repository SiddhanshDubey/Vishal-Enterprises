"use strict";
/** Server-rendered admin pages. Plain HTML forms (works without JavaScript),
 *  with clear labels, help text, validation errors, success banners and
 *  confirmation for destructive actions. */
const store = require("./store");

function esc(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

const CSS = `
body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#F8FAFC;color:#0A2540;margin:0;line-height:1.55}
a{color:#0E7C7B}.wrap{max-width:1080px;margin:0 auto;padding:20px}
.top{background:#0A2540;color:#fff;padding:14px 0}.top .wrap{display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.top strong{font-size:18px}.top nav{display:flex;gap:6px;flex-wrap:wrap;margin-left:auto}
.top nav a{color:#CBD5E1;text-decoration:none;padding:8px 12px;border-radius:99px;font-weight:600;font-size:14px}
.top nav a:hover,.top nav a.on{background:#fff;color:#0A2540}
.card{background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:22px;margin:18px 0;box-shadow:0 6px 20px rgba(10,37,64,.06)}
h1{font-size:26px;margin:8px 0}h2{font-size:20px;margin:0 0 8px}.muted{color:#64748B;font-size:14px}
.btn{display:inline-block;border:1.5px solid #0A2540;background:#0A2540;color:#fff;border-radius:99px;padding:10px 18px;font-weight:700;font-size:14px;cursor:pointer;text-decoration:none}
.btn:hover{opacity:.92}.btn.ghost{background:#fff;color:#0A2540}.btn.danger{background:#DC2626;border-color:#DC2626}
.btn.warn{background:#F59E0B;border-color:#F59E0B;color:#0A2540}.btn.small{padding:6px 12px;font-size:13px}
label{display:block;margin:14px 0 4px;font-weight:700;font-size:14px}
.help{font-weight:400;color:#64748B;font-size:13px;margin-top:2px}
input[type=text],input[type=email],input[type=number],input[type=url],select,textarea{width:100%;box-sizing:border-box;border:1.5px solid #CBD5E1;border-radius:10px;padding:11px 12px;font-size:15px;background:#fff}
textarea{min-height:90px}.row{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.check{display:flex;gap:10px;align-items:flex-start;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:12px;margin:12px 0}
.check input{width:20px;height:20px;margin-top:2px}
.err{background:#FEF2F2;border:1px solid #FECACA;color:#991B1B;border-radius:12px;padding:12px 16px;margin:14px 0}
.ok{background:#F0FDF4;border:1px solid #BBF7D0;color:#166534;border-radius:12px;padding:12px 16px;margin:14px 0}
table{width:100%;border-collapse:collapse;font-size:14.5px}th,td{text-align:left;padding:10px 8px;border-bottom:1px solid #E2E8F0;vertical-align:top}
th{color:#64748B;font-size:12px;text-transform:uppercase;letter-spacing:.05em}
.pill{display:inline-block;font-size:12px;font-weight:800;padding:3px 10px;border-radius:99px}
.pill.pub{background:#DCFCE7;color:#166534}.pill.draft{background:#FEF3C7;color:#92400E}.pill.arch{background:#F1F5F9;color:#475569}.pill.feat{background:#DBEAFE;color:#1E40AF}
.actions{display:flex;gap:6px;flex-wrap:wrap}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px}
.stat{background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:18px}.stat strong{display:block;font-size:28px}
.thumb{width:52px;height:52px;border-radius:10px;display:grid;place-items:center;font-size:24px;color:#fff;overflow:hidden;background:#0A2540}
.thumb img{width:100%;height:100%;object-fit:cover}
details{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:10px 14px;margin:10px 0}
summary{cursor:pointer;font-weight:700}
@media(max-width:700px){.row{grid-template-columns:1fr}table{font-size:13px}}
`;

function layout(title, body, { user, flash, errors, active, csrf } = {}) {
  const nav = [["/admin", "Dashboard"], ["/admin/items?kind=product", "Products"], ["/admin/items?kind=service", "Services"], ["/admin/categories", "Categories"], ["/admin/settings", "Business details"], ["/admin/enquiries", "Enquiries"], ["/", "View website"]];
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(title)} — Vishal Enterprises Admin</title><style>${CSS}</style></head><body>
  <div class="top"><div class="wrap"><strong>🏭 Vishal Enterprises — Admin</strong>
  <nav>${nav.map(([h, l]) => `<a href="${h}" class="${active === l ? "on" : ""}">${l}</a>`).join("")}
  ${user ? `<a href="/admin/logout" onclick="return confirm('Sign out?')">Sign out (${esc(user.email)})</a>` : ""}</nav></div></div>
  <div class="wrap">
  ${flash ? `<div class="ok">✅ ${esc(flash)}</div>` : ""}
  ${errors && errors.length ? `<div class="err"><strong>Please fix:</strong><ul>${errors.map(e => `<li>${esc(e)}</li>`).join("")}</ul></div>` : ""}
  ${body}
  </div>
  <meta name="csrf" content="${esc(csrf || "")}">
  <script>
  (function(){var t=document.querySelector('meta[name=csrf]');var tok=t?t.getAttribute('content'):'';
  document.querySelectorAll('form[method=POST]').forEach(function(f){if(tok&&!f.querySelector('input[name=_csrf]')){var i=document.createElement('input');i.type='hidden';i.name='_csrf';i.value=tok;f.appendChild(i);}});
  document.querySelectorAll('[data-confirm]').forEach(function(el){el.addEventListener('click',function(e){if(!confirm(el.getAttribute('data-confirm')))e.preventDefault();});});})();
  </script></body></html>`;
}

function loginPage({ errors } = {}) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Admin sign in — Vishal Enterprises</title><style>${CSS}</style></head><body>
  <div class="wrap" style="max-width:460px;padding-top:48px">
  <div class="card"><h1>Admin sign in</h1><p class="muted">Sign in with the owner email listed in <code>ADMIN_EMAIL</code>. Only that email can manage the catalog.</p>
  ${errors && errors.length ? `<div class="err"><ul>${errors.map(e => `<li>${esc(e)}</li>`).join("")}</ul></div>` : ""}
  <form method="POST" action="/admin/login">
    <label for="email">Email address</label><input id="email" name="email" type="email" required autocomplete="username">
    <label for="password">Password</label><input id="password" name="password" type="password" required autocomplete="current-password">
    <p><button class="btn" type="submit" style="width:100%">Sign in →</button></p>
  </form>
  <p class="muted"><a href="/">← Back to website</a></p></div></div></body></html>`;
}

function dashboard(db, user, { flash, csrf } = {}) {
  const products = store.listItems(db, { kind: "product" });
  const services = store.listItems(db, { kind: "service" });
  const cats = store.listCategories(db);
  const enq = store.listEnquiries(db);
  const pub = products.filter(p => p.published && !p.archived).length;
  const body = `<h1>Dashboard</h1><p class="muted">Welcome, ${esc(user.email)}. Changes you save here appear on the public website immediately.</p>
  <div class="grid">
    <div class="stat"><strong>${products.length}</strong>Products (${pub} live)</div>
    <div class="stat"><strong>${services.length}</strong>Services</div>
    <div class="stat"><strong>${cats.length}</strong>Categories</div>
    <div class="stat"><strong>${enq.length}</strong>Enquiries</div>
  </div>
  <div class="card"><h2>Quick actions</h2>
  <p><a class="btn" href="/admin/items/new?kind=product">+ Add a product</a> <a class="btn ghost" href="/admin/items/new?kind=service">+ Add a service</a> <a class="btn ghost" href="/admin/settings">Edit business details</a></p>
  <p class="muted">Tip: Only items marked <b>Published</b> (and not Archived) show on the website. Use <b>Featured</b> to highlight an item.</p></div>
  <div class="card"><h2>Latest enquiries</h2>${enq.length ? `<table><tr><th>Name</th><th>Phone</th><th>Message</th><th>Date</th></tr>${enq.slice(0, 5).map(e => `<tr><td>${esc(e.name)}</td><td>${esc(e.phone)}</td><td>${esc(e.message.slice(0, 80))}</td><td>${esc(e.created_at)}</td></tr>`).join("")}</table><p><a href="/admin/enquiries">View all →</a></p>` : `<p class="muted">No enquiries yet. They will appear here when visitors use the website form.</p>`}</div>`;
  return layout("Dashboard", body, { user, flash, active: "Dashboard", csrf });
}

function itemFormFields(item, cats, kind) {
  const v = item || {};
  const opt = (id, cur) => `<option value="${id}" ${String(cur) === String(id) ? "selected" : ""}>${esc(cats.find(c => c.id === id)?.name_en || id)}</option>`;
  return `
  <div class="row"><div><label>Name (English) *</label><input name="name_en" required maxlength="120" value="${esc(v.name_en || "")}"><div class="help">Shown on the website. Example: Heavy-Duty Lathe Machine</div></div>
  <div><label>SKU / code <span class="muted">(optional)</span></label><input name="sku" maxlength="40" value="${esc(v.sku || "")}"><div class="help">Your internal code, e.g. VE-001. Leave blank if you don't use codes.</div></div></div>
  <label>Description (English)</label><textarea name="description_en" maxlength="2000">${esc(v.description_en || "")}</textarea>
  <details><summary>Optional: Hindi & Marathi names/descriptions</summary>
    <div class="row"><div><label>Name (Hindi)</label><input name="name_hi" maxlength="120" value="${esc(v.name_hi || "")}"></div>
    <div><label>Name (Marathi)</label><input name="name_mr" maxlength="120" value="${esc(v.name_mr || "")}"></div></div>
    <label>Description (Hindi)</label><textarea name="description_hi" maxlength="2000">${esc(v.description_hi || "")}</textarea>
    <label>Description (Marathi)</label><textarea name="description_mr" maxlength="2000">${esc(v.description_mr || "")}</textarea>
    <p class="help">If left blank, the English text is shown in all languages.</p></details>
  <div class="row"><div><label>Category</label><select name="category_id"><option value="">— No category —</option>${cats.map(c => opt(c.id, v.category_id)).join("")}</select></div>
  <div><label>Icon / emoji</label><input name="icon" maxlength="8" value="${esc(v.icon || "📦")}"><div class="help">Shown if there is no photo. Example: ⚙️</div></div></div>
  <label>Photo link (image URL)</label><input name="image_url" type="url" placeholder="https://… or /assets/photo.jpg" value="${esc(v.image_url || "")}">
  <div class="help">Paste a link to a photo (starts with https://). Leave blank to show the icon instead. You can also upload a photo to the <code>assets/</code> folder and use <code>/assets/your-photo.jpg</code>.</div>
  ${v.image_url ? `<p><img src="${esc(v.image_url)}" alt="Preview" style="max-width:220px;border-radius:12px;border:1px solid #E2E8F0"></p>` : ""}
  <div class="row"><div><label>Price (₹, numbers only)</label><input name="price" type="number" min="0" step="0.01" placeholder="e.g. 12999" value="${v.price ?? ""}"><div class="help">Leave blank if price is on request.</div></div>
  <div><label>Price label</label><input name="price_label" maxlength="80" placeholder="e.g. per unit / On request" value="${esc(v.price_label || "")}"></div></div>
  <div class="row"><div><label>Stock status</label><select name="stock_status">
    ${[["in_stock", "In stock"], ["low_stock", "Low stock"], ["out_of_stock", "Out of stock"]].map(([k, l]) => `<option value="${k}" ${v.stock_status === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
  <div><label>Badge <span class="muted">(optional)</span></label><input name="badge" maxlength="30" placeholder="e.g. New" value="${esc(v.badge || "")}"></div></div>
  <div class="row"><div><label>Minimum order (MOQ)</label><input name="moq" type="number" min="1" value="${v.moq ?? 1}"></div>
  <div><label>Lead time (days)</label><input name="lead_days" type="number" min="0" placeholder="e.g. 5" value="${v.lead_days ?? ""}"></div></div>
  <div class="row"><div><label>Rating (0–5)</label><input name="rating" type="number" min="0" max="5" step="0.1" placeholder="e.g. 4.5" value="${v.rating ?? ""}"></div>
  <div><label>Display order (sort)</label><input name="sort_order" type="number" min="0" value="${v.sort_order ?? 0}"><div class="help">Lower numbers show first. You can also use ↑ ↓ buttons in the list.</div></div></div>
  <div class="check"><input type="checkbox" id="published" name="published" value="1" ${v.published ? "checked" : ""}><label for="published" style="margin:0">Published — show on the public website <span class="help">Untick to hide it without deleting.</span></label></div>
  <div class="check"><input type="checkbox" id="featured" name="featured" value="1" ${v.featured ? "checked" : ""}><label for="featured" style="margin:0">Featured — highlight this item</label></div>
  <input type="hidden" name="kind" value="${esc(kind)}">`;
}

function itemsPage(db, user, kind, { flash, errors, q, csrf } = {}) {
  const label = kind === "service" ? "Services" : "Products";
  let items = store.listItems(db, { kind });
  if (q) { const s = q.toLowerCase(); items = items.filter(i => (i.name_en + " " + (i.sku || "")).toLowerCase().includes(s)); }
  const cats = store.listCategories(db);
  const catName = id => cats.find(c => c.id === id)?.name_en || "—";
  const status = i => i.archived ? `<span class="pill arch">Archived</span>` : i.published ? `<span class="pill pub">Live</span>` : `<span class="pill draft">Draft</span>`;
  const body = `<h1>${label}</h1><p class="muted">Add, edit, reorder, archive or delete ${label.toLowerCase()}. Only <b>Live</b> items appear on the website.</p>
  <p><a class="btn" href="/admin/items/new?kind=${kind}">+ Add new ${kind === "service" ? "service" : "product"}</a></p>
  <form method="GET" action="/admin/items"><input type="hidden" name="kind" value="${kind}"><label>Search</label><input name="q" value="${esc(q || "")}" placeholder="Search by name or SKU…"><p><button class="btn ghost small" type="submit">Search</button></p></form>
  ${items.length ? `<div class="card" style="overflow-x:auto"><table><tr><th>Photo</th><th>Name</th><th>Category</th><th>Price</th><th>Status</th><th>Order</th><th>Actions</th></tr>
  ${items.map(i => `<tr>
    <td><span class="thumb">${i.image_url ? `<img src="${esc(i.image_url)}" alt="">` : esc(i.icon || "📦")}</span></td>
    <td><strong>${esc(i.name_en)}</strong><br><span class="muted">${esc(i.sku || "")}</span></td>
    <td>${esc(catName(i.category_id))}</td>
    <td>${i.price != null ? "₹" + Number(i.price).toLocaleString("en-IN") : esc(i.price_label || "On request")}</td>
    <td>${status(i)} ${i.featured ? `<span class="pill feat">Featured</span>` : ""}</td>
    <td>${i.sort_order}</td>
    <td><div class="actions">
      <a class="btn ghost small" href="/admin/items/${i.id}/edit">Edit</a>
      <form method="POST" action="/admin/items/${i.id}/move-up"<input type="hidden" name="_csrf" value="${esc(csrf || '')}"><button class="btn ghost small" title="Move up">↑</button></form>
      <form method="POST" action="/admin/items/${i.id}/move-down"<input type="hidden" name="_csrf" value="${esc(csrf || '')}"><button class="btn ghost small" title="Move down">↓</button></form>
      ${i.archived
        ? `<form method="POST" action="/admin/items/${i.id}/unarchive"<input type="hidden" name="_csrf" value="${esc(csrf || '')}"><button class="btn warn small">Restore</button></form>`
        : `<form method="POST" action="/admin/items/${i.id}/archive"<input type="hidden" name="_csrf" value="${esc(csrf || '')}"><button class="btn warn small" data-confirm="Archive '${esc(i.name_en)}'? It will be hidden from the website but not deleted.">Archive</button></form>`}
      <form method="POST" action="/admin/items/${i.id}/delete"<input type="hidden" name="_csrf" value="${esc(csrf || '')}"><button class="btn danger small" data-confirm="Permanently delete '${esc(i.name_en)}'? This cannot be undone.">Delete</button></form>
    </div></td></tr>`).join("")}</table></div>`
  : `<div class="card"><p class="muted">No ${label.toLowerCase()} yet. <a href="/admin/items/new?kind=${kind}">Add the first one →</a></p></div>`}`;
  return layout(label, body, { user, flash, errors, active: label, csrf });
}

function itemFormPage(db, user, kind, item, { errors, csrf } = {}) {
  const cats = store.listCategories(db);
  const isNew = !item;
  const body = `<h1>${isNew ? "Add" : "Edit"} ${kind === "service" ? "service" : "product"}</h1>
  ${errors && errors.length ? "" : `<p class="muted">Fields marked * are required. Click Save when done — the website updates immediately.</p>`}
  <div class="card"><form method="POST" action="${isNew ? "/admin/items" : `/admin/items/${item.id}`}">
  ${itemFormFields(item, cats, kind)}
  <p style="margin-top:20px"><button class="btn" type="submit">${isNew ? "Save — add to catalog" : "Save changes"}</button> <a class="btn ghost" href="/admin/items?kind=${kind}">Cancel</a></p>
  </form></div>`;
  return layout(isNew ? "Add item" : "Edit item", body, { user, errors, active: kind === "service" ? "Services" : "Products", csrf });
}

function categoriesPage(db, user, { flash, errors, csrf } = {}) {
  const cats = store.listCategories(db);
  const body = `<h1>Categories</h1><p class="muted">Categories help visitors filter products. You can add, rename or delete them.</p>
  <div class="card"><h2>Add a category</h2><form method="POST" action="/admin/categories"<input type="hidden" name="_csrf" value="${esc(csrf || '')}">
  <div class="row"><div><label>Name (English) *</label><input name="name_en" required maxlength="80"></div>
  <div><label>Icon / emoji</label><input name="icon" maxlength="8" value="📦"></div></div>
  <div class="row"><div><label>Name (Hindi)</label><input name="name_hi" maxlength="80"></div>
  <div><label>Name (Marathi)</label><input name="name_mr" maxlength="80"></div></div>
  <p><button class="btn" type="submit">Add category</button></p></form></div>
  <div class="card"><table><tr><th>Icon</th><th>Name</th><th>Items</th><th>Actions</th></tr>
  ${cats.map(c => { const n = db.prepare("SELECT COUNT(*) AS n FROM items WHERE category_id = ?").get(c.id).n;
    return `<tr><td>${esc(c.icon)}</td><td><strong>${esc(c.name_en)}</strong><br><span class="muted">${esc(c.name_hi)} ${esc(c.name_mr)}</span></td><td>${n}</td>
    <td><div class="actions"><form method="POST" action="/admin/categories/${c.id}/edit" style="display:flex;gap:6px;flex-wrap:wrap">
      <input name="name_en" value="${esc(c.name_en)}" required maxlength="80" style="width:150px">
      <input name="name_hi" value="${esc(c.name_hi)}" maxlength="80" placeholder="Hindi" style="width:110px">
      <input name="name_mr" value="${esc(c.name_mr)}" maxlength="80" placeholder="Marathi" style="width:110px">
      <input name="icon" value="${esc(c.icon)}" maxlength="8" style="width:60px">
      <button class="btn ghost small">Save</button></form>
      <form method="POST" action="/admin/categories/${c.id}/delete"<input type="hidden" name="_csrf" value="${esc(csrf || '')}"><button class="btn danger small" data-confirm="Delete category '${esc(c.name_en)}'? Items in it will become uncategorized (not deleted).">Delete</button></form>
    </div></td></tr>`; }).join("")}</table></div>`;
  return layout("Categories", body, { user, flash, errors, active: "Categories", csrf });
}

function settingsPage(db, user, { flash, errors, csrf } = {}) {
  const s = store.getSettings(db);
  const field = (key, label, help, type = "text", rows) => rows
    ? `<label>${label}</label><textarea name="${key}">${esc(s[key])}</textarea><div class="help">${help}</div>`
    : `<label>${label}</label><input name="${key}" type="${type}" value="${esc(s[key])}"><div class="help">${help}</div>`;
  const body = `<h1>Business details</h1><p class="muted">This is what visitors see on the website. Only enter <b>verified</b> phone, email and address — leave blank if not verified, and that detail will be hidden from the website.</p>
  <div class="card"><form method="POST" action="/admin/settings"<input type="hidden" name="_csrf" value="${esc(csrf || '')}">
  ${field("phone", "Phone number", "Shown in the top bar and contact section. Example: +91 98XXX… (only if verified).")}
  ${field("whatsapp", "WhatsApp number (optional)", "If filled, a WhatsApp enquiry button appears. Leave blank to hide it.")}
  ${field("email", "Contact email", "Shown on the website. Leave blank if not verified.", "email")}
  ${field("address", "Full address", "Example: Plot 12, MIDC Industrial Area, Amravati, Maharashtra 444601", "text", true)}
  ${field("hours", "Working hours", "Example: Mon–Sat, 9:30 AM – 7:30 PM", "text", true)}
  <hr style="border:0;border-top:1px solid #E2E8F0;margin:20px 0">
  ${field("hero_title", "Website headline", "Main heading on the home page.", "text", true)}
  ${field("hero_subtitle", "Website introduction", "Short paragraph under the headline.", "text", true)}
  ${field("about_title", "About heading", "Heading in the About section.", "text", true)}
  ${field("about_text", "About text", "A few honest lines about the business. Avoid claims you cannot prove.", "text", true)}
  <p><button class="btn" type="submit">Save business details</button></p></form></div>`;
  return layout("Business details", body, { user, flash, errors, active: "Business details", csrf });
}

function enquiriesPage(db, user, { flash, csrf } = {}) {
  const list = store.listEnquiries(db);
  const body = `<h1>Enquiries</h1><p class="muted">Messages sent through the website form. Call or email the person back — their details are below.</p>
  ${list.length ? `<div class="card" style="overflow-x:auto"><table><tr><th>Name</th><th>Phone</th><th>Email</th><th>Interested in</th><th>Message</th><th>Date</th><th></th></tr>
  ${list.map(e => `<tr><td><strong>${esc(e.name)}</strong></td><td><a href="tel:${esc(e.phone)}">${esc(e.phone)}</a></td><td>${esc(e.email || "—")}</td><td>${esc(e.interest || "—")}</td><td>${esc(e.message)}</td><td>${esc(e.created_at)}</td>
  <td><form method="POST" action="/admin/enquiries/${e.id}/delete"<input type="hidden" name="_csrf" value="${esc(csrf || '')}"><button class="btn danger small" data-confirm="Delete this enquiry?">Delete</button></form></td></tr>`).join("")}</table></div>`
  : `<div class="card"><p class="muted">No enquiries yet.</p></div>`}`;
  return layout("Enquiries", body, { user, flash, active: "Enquiries", csrf });
}

module.exports = { esc, layout, loginPage, dashboard, itemsPage, itemFormPage, categoriesPage, settingsPage, enquiriesPage };
