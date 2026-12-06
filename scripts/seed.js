"use strict";
/**
 * Seed example categories + items so the catalog is not empty on first run.
 * These are EXAMPLES — the admin can edit, archive or delete every one.
 * Contact details are intentionally left blank: only verified details entered
 * by the admin in /admin/settings are shown on the public website.
 */
const path = require("path");
const { loadEnv } = require("../server");
loadEnv();
const { initDb } = require("../src/db");
const store = require("../src/store");

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, "..", "data", "app.db");
const db = initDb(dbPath);

const CATS = [
  ["machinery", "Industrial Machinery", "औद्योगिक मशीनरी", "औद्योगिक यंत्रसामग्री", "⚙️"],
  ["electrical", "Electrical & Automation", "इलेक्ट्रिकल व ऑटोमेशन", "विद्युत व ऑटोमेशन", "🔌"],
  ["safety", "Safety & PPE", "सुरक्षा व PPE", "सुरक्षा व PPE", "🦺"],
  ["handling", "Material Handling", "मटेरियल हैंडलिंग", "मटेरियल हँडलिंग", "🚚"],
  ["tools", "Tools & Hardware", "टूल्स व हार्डवेयर", "टूल्स व हार्डवेअर", "🔧"],
  ["materials", "Raw Materials", "कच्चा माल", "कच्चा माल", "🧱"]
];
for (const [slug, en, hi, mr, icon] of CATS) {
  if (!db.prepare("SELECT id FROM categories WHERE slug = ?").get(slug)) {
    store.createCategory(db, { slug, name_en: en, name_hi: hi, name_mr: mr, icon });
  }
}
const catId = slug => db.prepare("SELECT id FROM categories WHERE slug = ?").get(slug).id;

const ITEMS = [
  { kind: "product", sku: "VE-001", name_en: "Heavy-Duty Lathe Machine 6ft", name_hi: "हेवी-ड्यूटी लेथ मशीन 6ft", name_mr: "हेवी-ड्युटी लेथ मशीन 6ft", description_en: "Precision lathe for metal turning and workshop job work. Example item — edit or delete in admin.", category_id: catId("machinery"), icon: "⚙️", price: 185000, price_label: "per unit", published: 1, featured: 1, stock_status: "in_stock", moq: 1, lead_days: 7, rating: 4.8 },
  { kind: "product", sku: "VE-002", name_en: "Electrical Control Panel 50kW", name_hi: "इलेक्ट्रिकल कंट्रोल पैनल 50kW", name_mr: "इलेक्ट्रिकल कंट्रोल पॅनल 50kW", description_en: "Control panel with MCCB protection. Example item — edit or delete in admin.", category_id: catId("electrical"), icon: "🔌", price: 45000, price_label: "per unit", published: 1, stock_status: "in_stock", moq: 1, lead_days: 5 },
  { kind: "product", sku: "VE-003", name_en: "Safety Helmet & PPE Kit", name_hi: "सुरक्षा हेल्मेट व PPE किट", name_mr: "सुरक्षा हेल्मेट व PPE किट", description_en: "Helmet, gloves, goggles and ear protection kit. Example item — edit or delete in admin.", category_id: catId("safety"), icon: "⛑️", price: 2499, price_label: "per kit", published: 1, stock_status: "in_stock", moq: 10, lead_days: 2 },
  { kind: "product", sku: "VE-004", name_en: "Electric Pallet Truck 2.5T", name_hi: "इलेक्ट्रिक पैलेट ट्रक 2.5T", name_mr: "इलेक्ट्रिक पॅलेट ट्रक 2.5T", description_en: "2.5-ton electric pallet truck for warehouses. Example item — edit or delete in admin.", category_id: catId("handling"), icon: "🏗️", price: 32000, price_label: "per unit", published: 1, stock_status: "in_stock", moq: 1, lead_days: 6 },
  { kind: "product", sku: "VE-005", name_en: "Professional Power Tool Kit", name_hi: "प्रोफेशनल पावर टूल किट", name_mr: "प्रोफेशनल पॉवर टूल किट", description_en: "Drill, grinder and accessories in a case. Example item — edit or delete in admin.", category_id: catId("tools"), icon: "🔧", price: 8999, price_label: "per kit", published: 1, stock_status: "in_stock", moq: 1, lead_days: 2 },
  { kind: "product", sku: "VE-006", name_en: "Mild Steel Sheet Bundle", name_hi: "माइल्ड स्टील शीट बंडल", name_mr: "माइल्ड स्टील शीट बंडल", description_en: "MS sheets and plates, cut-to-size available. Example item — edit or delete in admin.", category_id: catId("materials"), icon: "🧱", price: 72000, price_label: "per bundle", published: 1, stock_status: "in_stock", moq: 1, lead_days: 5 },
  { kind: "service", sku: "SVC-001", name_en: "Machine Installation & Setup", name_hi: "मशीन स्थापना व सेटअप", name_mr: "मशीन स्थापना व सेटअप", description_en: "Installation and setup support for machinery. Example service — edit or delete in admin.", category_id: catId("machinery"), icon: "🛠️", price: null, price_label: "On request", published: 1, stock_status: "in_stock", moq: 1 },
  { kind: "service", sku: "SVC-002", name_en: "Maintenance & Repair Support", name_hi: "रखरखाव व मरम्मत सहायता", name_mr: "देखभाल व दुरुस्ती मदत", description_en: "Preventive maintenance and repair support. Example service — edit or delete in admin.", category_id: catId("machinery"), icon: "🔩", price: null, price_label: "On request", published: 1, stock_status: "in_stock", moq: 1 },
  { kind: "service", sku: "SVC-003", name_en: "Bulk & Project Supply", name_hi: "थोक व प्रोजेक्ट आपूर्ति", name_mr: "घाऊक व प्रोजेक्ट पुरवठा", description_en: "Bulk quantities and project-based supply. Example service — edit or delete in admin.", category_id: catId("materials"), icon: "📦", price: null, price_label: "On request", published: 1, stock_status: "in_stock", moq: 1 }
];

let added = 0;
for (const item of ITEMS) {
  if (!db.prepare("SELECT id FROM items WHERE sku = ?").get(item.sku)) { store.createItem(db, item); added++; }
}
// Neutral, editable defaults. Contact fields stay blank until verified by admin.
store.saveSettings(db, {
  phone: "", whatsapp: "", email: "", address: "", hours: "",
  hero_title: "Industrial catalog from Amravati MIDC",
  hero_subtitle: "Browse products and services, add items to your enquiry list, and send your requirement through the form. Support in English, Hindi and Marathi.",
  about_title: "About Vishal Enterprises",
  about_text: "Vishal Enterprises is based in the MIDC Industrial Area, Amravati, Maharashtra. Use the admin area to update this text, contact details, products and services."
});
console.log(`Seed complete: ${added} example items added (safe to re-run).`);
