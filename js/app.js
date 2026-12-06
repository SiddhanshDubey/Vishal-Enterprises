"use strict";
/* Vishal Enterprises — public catalog. All products/services/contact come from
 * the server API (same store the admin edits). No hard-coded products or contacts. */

const I18N = {
  en: { skip:"Skip to catalog", brand_sub:"MIDC Industrial Area, Amravati", nav_home:"Home", nav_cat:"Categories", nav_catalog:"Catalog", nav_services:"Services", nav_about:"About", nav_contact:"Contact", cta_catalog:"Browse Catalog",
    hero_eyebrow:"MIDC Industrial Area, Amravati", hero_cta1:"Explore Products →", hero_cta2:"Send an Enquiry", stat_products:"Products", stat_services:"Services", stat_cats:"Categories", stat_lang:"Languages",
    hero_card1:"Product & Service Catalog", hero_card2:"Updated by the owner", fc1:"Products listed", fc2:"Services listed", fc3t:"Enquiry form", fc3:"On this website",
    cat_eyebrow:"Browse by category", cat_title:"Categories", cat_sub:"Tap a category to filter the catalog.",
    catalog_eyebrow:"Product catalog", catalog_title:"Browse & enquire", catalog_sub:"Search, filter and add items to your enquiry list.",
    search_ph:"Search products, SKU…", sort:"Sort", sort_featured:"Featured first", sort_low:"Price: Low → High", sort_high:"Price: High → Low", sort_rating:"Top rated", sort_name:"Name A–Z",
    empty_t:"No products found", empty_s:"Try a different search or category.", clear:"Clear filters", load_more:"Load more products",
    svc_eyebrow:"Services", svc_title:"Services we offer", svc_sub:"Add a service to your enquiry list, or mention it in the form.", svc_empty_t:"No services listed yet", svc_empty_s:"Services added by the owner will appear here.",
    about_eyebrow:"About", why1:"✓ Support in English, Hindi & Marathi", why2:"✓ Enquiry form on this website", why3:"✓ Catalog updated by the owner",
    p1t:"Enquire", p1s:"Use the form below", p2t:"Share details", p2s:"Product & quantity", p3t:"Discuss", p3s:"We will contact you", p4t:"Proceed", p4s:"As agreed",
    contact_eyebrow:"Send an enquiry", contact_title:"Contact us", contact_p:"Fill the form and we will get back to you using the details you share.",
    addr_t:"Address", phone_t:"Phone", email_t:"Email", hours_t:"Hours", wa_t:"WhatsApp",
    f_name:"Full name *", f_phone:"Phone *", f_email:"Email (optional)", f_interest:"I’m interested in", f_msg:"Message *", f_submit:"Send Enquiry →", f_note:"Your details are used only to respond to this enquiry.",
    footer_p:"Product & service catalog — MIDC Industrial Area, Amravati, Maharashtra.", footer_links:"Quick links", footer_cat:"Categories", footer_contact:"Contact",
    rights:"All rights reserved.", made:"Amravati, Maharashtra 🇮🇳",
    drawer_t:"Your enquiry list", drawer_wa:"Send via WhatsApp →", drawer_form:"Continue to enquiry form →", drawer_clear:"Clear list",
    all:"All", products:"products", add:"Add to Enquiry", added:"✓ Added", view:"View", in_stock:"In Stock", low_stock:"Low Stock", out_of_stock:"Out of Stock",
    request_quote:"Enquire", per_unit:"", moq:"MOQ", lead:"Lead time", days:"days", rating:"Rating",
    drawer_empty:"Your list is empty. Add products from the catalog.", remove:"Remove",
    toast_added:"Added to enquiry list ✓", toast_removed:"Removed from list", toast_cleared:"Enquiry list cleared",
    form_err:"Please fill name, a valid phone (10 digits) and message.", form_ok:"Thank you! Your enquiry has been sent. We will contact you soon.",
    results:"showing", of:"of", interest_all:"General enquiry", loading:"Loading catalog…", load_err:"Could not load the catalog. Please refresh." },
  hi: { skip:"कैटलॉग पर जाएं", brand_sub:"MIDC औद्योगिक क्षेत्र, अमरावती", nav_home:"होम", nav_cat:"श्रेणियाँ", nav_catalog:"कैटलॉग", nav_services:"सेवाएँ", nav_about:"हमारे बारे में", nav_contact:"संपर्क", cta_catalog:"कैटलॉग देखें",
    hero_eyebrow:"MIDC औद्योगिक क्षेत्र, अमरावती", hero_cta1:"उत्पाद देखें →", hero_cta2:"पूछताछ भेजें", stat_products:"उत्पाद", stat_services:"सेवाएँ", stat_cats:"श्रेणियाँ", stat_lang:"भाषाएँ",
    hero_card1:"उत्पाद व सेवा कैटलॉग", hero_card2:"मालिक द्वारा अपडेटेड", fc1:"सूचीबद्ध उत्पाद", fc2:"सूचीबद्ध सेवाएँ", fc3t:"पूछताछ फ़ॉर्म", fc3:"इस वेबसाइट पर",
    cat_eyebrow:"श्रेणी से देखें", cat_title:"श्रेणियाँ", cat_sub:"कैटलॉग फ़िल्टर करने के लिए श्रेणी चुनें।",
    catalog_eyebrow:"उत्पाद कैटलॉग", catalog_title:"देखें व पूछताछ करें", catalog_sub:"खोजें, फ़िल्टर करें और पूछताछ सूची में जोड़ें।",
    search_ph:"उत्पाद, SKU खोजें…", sort:"क्रम", sort_featured:"विशेष पहले", sort_low:"दाम: कम → ज़्यादा", sort_high:"दाम: ज़्यादा → कम", sort_rating:"सर्वोत्तम रेटिंग", sort_name:"नाम A–Z",
    empty_t:"कोई उत्पाद नहीं मिला", empty_s:"दूसरी खोज या श्रेणी आज़माएं।", clear:"फ़िल्टर साफ़ करें", load_more:"और उत्पाद देखें",
    svc_eyebrow:"सेवाएँ", svc_title:"हमारी सेवाएँ", svc_sub:"सेवा को पूछताछ सूची में जोड़ें या फ़ॉर्म में लिखें।", svc_empty_t:"अभी कोई सेवा सूचीबद्ध नहीं", svc_empty_s:"मालिक द्वारा जोड़ी गई सेवाएँ यहाँ दिखेंगी।",
    about_eyebrow:"हमारे बारे में", why1:"✓ अंग्रेज़ी, हिंदी व मराठी में सहायता", why2:"✓ इस वेबसाइट पर पूछताछ फ़ॉर्म", why3:"✓ मालिक द्वारा अपडेटेड कैटलॉग",
    p1t:"पूछताछ", p1s:"नीचे दिया फ़ॉर्म भरें", p2t:"विवरण दें", p2s:"उत्पाद व मात्रा", p3t:"चर्चा", p3s:"हम संपर्क करेंगे", p4t:"आगे बढ़ें", p4s:"जैसा तय हो",
    contact_eyebrow:"पूछताछ भेजें", contact_title:"संपर्क करें", contact_p:"फ़ॉर्म भरें, हम आपके दिए विवरण से संपर्क करेंगे।",
    addr_t:"पता", phone_t:"फ़ोन", email_t:"ईमेल", hours_t:"समय", wa_t:"WhatsApp",
    f_name:"पूरा नाम *", f_phone:"फ़ोन *", f_email:"ईमेल (वैकल्पिक)", f_interest:"मुझे रुचि है", f_msg:"संदेश *", f_submit:"पूछताछ भेजें →", f_note:"आपके विवरण केवल इस पूछताछ के जवाब हेतु उपयोग होंगे।",
    footer_p:"उत्पाद व सेवा कैटलॉग — MIDC औद्योगिक क्षेत्र, अमरावती, महाराष्ट्र।", footer_links:"त्वरित लिंक", footer_cat:"श्रेणियाँ", footer_contact:"संपर्क",
    rights:"सर्वाधिकार सुरक्षित।", made:"अमरावती, महाराष्ट्र 🇮🇳",
    drawer_t:"आपकी पूछताछ सूची", drawer_wa:"WhatsApp से भेजें →", drawer_form:"पूछताछ फ़ॉर्म पर जाएं →", drawer_clear:"सूची साफ़ करें",
    all:"सभी", products:"उत्पाद", add:"पूछताछ में जोड़ें", added:"✓ जोड़ा गया", view:"देखें", in_stock:"स्टॉक में", low_stock:"कम स्टॉक", out_of_stock:"स्टॉक खत्म",
    request_quote:"पूछताछ", per_unit:"", moq:"न्यूनतम मात्रा", lead:"समय", days:"दिन", rating:"रेटिंग",
    drawer_empty:"आपकी सूची खाली है। कैटलॉग से उत्पाद जोड़ें।", remove:"हटाएं",
    toast_added:"पूछताछ सूची में जोड़ा गया ✓", toast_removed:"सूची से हटाया गया", toast_cleared:"सूची साफ़ कर दी गई",
    form_err:"कृपया नाम, सही फ़ोन (10 अंक) और संदेश भरें।", form_ok:"धन्यवाद! आपकी पूछताछ भेज दी गई है। हम जल्द संपर्क करेंगे।",
    results:"दिखाए जा रहे", of:"/ कुल", interest_all:"सामान्य पूछताछ", loading:"कैटलॉग लोड हो रहा है…", load_err:"कैटलॉग लोड नहीं हो सका। कृपया रीफ़्रेश करें।" },
  mr: { skip:"कॅटलॉगकडे जा", brand_sub:"MIDC औद्योगिक क्षेत्र, अमरावती", nav_home:"मुख्यपृष्ठ", nav_cat:"श्रेणी", nav_catalog:"कॅटलॉग", nav_services:"सेवा", nav_about:"आमच्याबद्दल", nav_contact:"संपर्क", cta_catalog:"कॅटलॉग पहा",
    hero_eyebrow:"MIDC औद्योगिक क्षेत्र, अमरावती", hero_cta1:"उत्पादने पहा →", hero_cta2:"चौकशी पाठवा", stat_products:"उत्पादने", stat_services:"सेवा", stat_cats:"श्रेणी", stat_lang:"भाषा",
    hero_card1:"उत्पादन व सेवा कॅटलॉग", hero_card2:"मालकाने अपडेट केले", fc1:"सूचीबद्ध उत्पादने", fc2:"सूचीबद्ध सेवा", fc3t:"चौकशी फॉर्म", fc3:"या वेबसाइटवर",
    cat_eyebrow:"श्रेणीनुसार पहा", cat_title:"श्रेणी", cat_sub:"कॅटलॉग फिल्टर करण्यासाठी श्रेणी निवडा।",
    catalog_eyebrow:"उत्पादन कॅटलॉग", catalog_title:"पहा व चौकशी करा", catalog_sub:"शोधा, फिल्टर करा आणि चौकशी यादीत टाका.",
    search_ph:"उत्पादन, SKU शोधा…", sort:"क्रमवारी", sort_featured:"वैशिष्ट्यपूर्ण प्रथम", sort_low:"दर: कमी → जास्त", sort_high:"दर: जास्त → कमी", sort_rating:"सर्वोत्तम रेटिंग", sort_name:"नाव A–Z",
    empty_t:"कोणतेही उत्पादन सापडले नाही", empty_s:"दुसरा शोध किंवा श्रेणी वापरून पहा.", clear:"फिल्टर साफ करा", load_more:"आणखी उत्पादने पहा",
    svc_eyebrow:"सेवा", svc_title:"आमच्या सेवा", svc_sub:"सेवा चौकशी यादीत टाका किंवा फॉर्ममध्ये लिहा.", svc_empty_t:"अद्याप कोणतीही सेवा सूचीबद्ध नाही", svc_empty_s:"मालकाने जोडलेल्या सेवा येथे दिसतील.",
    about_eyebrow:"आमच्याबद्दल", why1:"✓ इंग्रजी, हिंदी व मराठीत मदत", why2:"✓ या वेबसाइटवर चौकशी फॉर्म", why3:"✓ मालकाने अपडेट केलेला कॅटलॉग",
    p1t:"चौकशी", p1s:"खालील फॉर्म भरा", p2t:"तपशील द्या", p2s:"उत्पादन व प्रमाण", p3t:"चर्चा", p3s:"आम्ही संपर्क करू", p4t:"पुढे जा", p4s:"ठरल्याप्रमाणे",
    contact_eyebrow:"चौकशी पाठवा", contact_title:"संपर्क करा", contact_p:"फॉर्म भरा, आम्ही तुम्ही दिलेल्या तपशीलावर संपर्क करू.",
    addr_t:"पत्ता", phone_t:"फोन", email_t:"ईमेल", hours_t:"वेळ", wa_t:"WhatsApp",
    f_name:"पूर्ण नाव *", f_phone:"फोन *", f_email:"ईमेल (ऐच्छिक)", f_interest:"मला स्वारस्य आहे", f_msg:"संदेश *", f_submit:"चौकशी पाठवा →", f_note:"तुमचे तपशील फक्त या चौकशीला उत्तर देण्यासाठी वापरले जातील.",
    footer_p:"उत्पादन व सेवा कॅटलॉग — MIDC औद्योगिक क्षेत्र, अमरावती, महाराष्ट्र.", footer_links:"दुवे", footer_cat:"श्रेणी", footer_contact:"संपर्क",
    rights:"सर्व हक्क राखीव.", made:"अमरावती, महाराष्ट्र 🇮🇳",
    drawer_t:"तुमची चौकशी यादी", drawer_wa:"WhatsApp वर पाठवा →", drawer_form:"चौकशी फॉर्मकडे जा →", drawer_clear:"यादी साफ करा",
    all:"सर्व", products:"उत्पादने", add:"चौकशीत टाका", added:"✓ टाकले", view:"पहा", in_stock:"स्टॉकमध्ये", low_stock:"कमी स्टॉक", out_of_stock:"स्टॉक संपला",
    request_quote:"चौकशी", per_unit:"", moq:"किमान प्रमाण", lead:"कालावधी", days:"दिवस", rating:"रेटिंग",
    drawer_empty:"तुमची यादी रिकामी आहे. कॅटलॉगमधून उत्पादने टाका.", remove:"काढा",
    toast_added:"चौकशी यादीत टाकले ✓", toast_removed:"यादीतून काढले", toast_cleared:"यादी साफ केली",
    form_err:"कृपया नाव, योग्य फोन (10 अंक) आणि संदेश भरा.", form_ok:"धन्यवाद! तुमची चौकशी पाठवली आहे. आम्ही लवकरच संपर्क करू.",
    results:"दाखवत आहे", of:"/ एकूण", interest_all:"सामान्य चौकशी", loading:"कॅटलॉग लोड होत आहे…", load_err:"कॅटलॉग लोड झाला नाही. कृपया रीफ्रेश करा." }
};

let lang = localStorage.getItem("ve-lang") || "en";
let categories = [], products = [], services = [], settings = {};
let activeCat = "all", query = "", sortBy = "featured", view = "grid", shown = 9;
let enquiry = JSON.parse(localStorage.getItem("ve-enquiry") || "[]");
const $ = s => document.querySelector(s);
const t = () => I18N[lang];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pick = (obj, fallback) => (obj && (obj[lang] || obj.en)) || fallback || "";
const fmtPrice = p => p.price != null ? "₹" + Number(p.price).toLocaleString("en-IN") + (p.price_label ? " " + p.price_label : "") : (p.price_label || "On request");

async function loadData() {
  const [cats, prods, svcs, sett] = await Promise.all([
    fetch("/api/public/categories").then(r => r.json()),
    fetch("/api/public/items?kind=product").then(r => r.json()),
    fetch("/api/public/items?kind=service").then(r => r.json()),
    fetch("/api/public/settings").then(r => r.json())
  ]);
  categories = cats.categories || []; products = prods.items || []; services = svcs.items || []; settings = sett.settings || {};
}

function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach(el => { const k = el.dataset.i18n; if (t()[k]) el.textContent = t()[k]; });
  document.querySelectorAll("[data-i18n-ph]").forEach(el => { const k = el.dataset.i18nPh; if (t()[k]) el.placeholder = t()[k]; });
  document.querySelectorAll(".lang-switch button").forEach(b => b.classList.toggle("active", b.dataset.lang === lang));
  localStorage.setItem("ve-lang", lang);
  renderAll();
}

function applySettings() {
  if (settings.hero_title) $("#heroTitle").textContent = settings.hero_title;
  if (settings.hero_subtitle) $("#heroSubtitle").textContent = settings.hero_subtitle;
  if (settings.about_title) $("#aboutTitle").textContent = settings.about_title;
  if (settings.about_text) $("#aboutText").textContent = settings.about_text;
  const hasAny = settings.phone || settings.email || settings.address;
  $("#topbar").hidden = !hasAny;
  const show = (item, val) => { $(item).hidden = !val; };
  show("#topAddrItem", settings.address); if (settings.address) $("#topAddr").textContent = settings.address;
  show("#topEmailItem", settings.email); if (settings.email) $("#topEmail").textContent = settings.email;
  show("#topPhoneItem", settings.phone); if (settings.phone) { $("#topPhone").textContent = settings.phone; $("#topPhone").href = "tel:" + settings.phone.replace(/\s/g, ""); }
  const cards = [];
  if (settings.address) cards.push(`<div class="info-card"><span>📍</span><div><strong>${t().addr_t}</strong><small>${esc(settings.address)}</small></div></div>`);
  if (settings.phone) cards.push(`<div class="info-card"><span>📞</span><div><strong>${t().phone_t}</strong><small><a href="tel:${esc(settings.phone.replace(/\s/g, ""))}">${esc(settings.phone)}</a></small></div></div>`);
  if (settings.whatsapp) cards.push(`<div class="info-card"><span>💬</span><div><strong>${t().wa_t}</strong><small><a href="https://wa.me/${esc(settings.whatsapp.replace(/\D/g, ""))}" target="_blank" rel="noopener">${esc(settings.whatsapp)}</a></small></div></div>`);
  if (settings.email) cards.push(`<div class="info-card"><span>✉️</span><div><strong>${t().email_t}</strong><small><a href="mailto:${esc(settings.email)}">${esc(settings.email)}</a></small></div></div>`);
  if (settings.hours) cards.push(`<div class="info-card"><span>🕒</span><div><strong>${t().hours_t}</strong><small>${esc(settings.hours)}</small></div></div>`);
  $("#infoCards").innerHTML = cards.join("");
  const fc = [];
  if (settings.address) fc.push("📍 " + settings.address);
  if (settings.phone) fc.push("📞 " + settings.phone);
  if (settings.email) fc.push("✉️ " + settings.email);
  $("#footerContact").innerHTML = fc.length ? esc(fc.join("\n")).replace(/\n/g, "<br>") : "Use the enquiry form above.";
  const wa = $("#sendWhatsApp");
  if (settings.whatsapp && enquiry.length) {
    wa.hidden = false; $("#goToForm").hidden = true;
    const lines = enquiry.map(id => { const p = [...products, ...services].find(x => x.id === id); return p ? `• ${p.name_en} (${p.sku || ""})` : ""; }).filter(Boolean);
    wa.href = `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent("Hello, I want to enquire about:\n" + lines.join("\n"))}`;
  } else { wa.hidden = true; $("#goToForm").hidden = false; }
  $("#statProducts").textContent = products.length; $("#statServices").textContent = services.length; $("#statCats").textContent = categories.length;
  $("#fcProducts").textContent = products.length; $("#fcServices").textContent = services.length;
}

function renderMarquee() {
  const items = categories.length ? categories.map(c => `${c.icon} ${pick({ en: c.name_en, hi: c.name_hi, mr: c.name_mr })}`) : ["⚙️ Products", "🛠️ Services"];
  $("#marqueeTrack").innerHTML = [...items, ...items].map(i => `<span>${esc(i)}</span>`).join("");
}
function renderCats() {
  $("#catGrid").innerHTML = categories.map(c => {
    const n = products.filter(p => p.category_id === c.id).length;
    return `<button class="cat-card" data-cat="${c.id}"><span class="cat-icon">${esc(c.icon || "📦")}</span><h3>${esc(pick({ en: c.name_en, hi: c.name_hi, mr: c.name_mr }))}</h3><span class="cat-count">${n} ${t().products} →</span></button>`;
  }).join("") || `<p>${t().empty_t}</p>`;
  document.querySelectorAll(".cat-card").forEach(b => b.addEventListener("click", () => { activeCat = b.dataset.cat; shown = 9; renderPills(); renderProducts(); $("#catalog").scrollIntoView({ behavior: "smooth" }); }));
}
function renderPills() {
  const all = [{ id: "all", name_en: t().all }, ...categories];
  $("#pillRow").innerHTML = all.map(c => `<button class="pill-btn ${String(activeCat) === String(c.id) ? "active" : ""}" data-cat="${c.id}">${esc(c.id === "all" ? c.name_en : pick({ en: c.name_en, hi: c.name_hi, mr: c.name_mr }))}</button>`).join("");
  document.querySelectorAll(".pill-btn").forEach(b => b.addEventListener("click", () => { activeCat = b.dataset.cat; shown = 9; renderPills(); renderProducts(); }));
}
function filtered() {
  let list = products.filter(p =>
    (activeCat === "all" || String(p.category_id) === String(activeCat)) &&
    (!query || (p.name_en + " " + (p.name_hi || "") + " " + (p.name_mr || "") + " " + (p.sku || "") + " " + (p.description_en || "")).toLowerCase().includes(query)));
  if (sortBy === "price-asc") list = [...list].sort((a, b) => (a.price ?? 1e15) - (b.price ?? 1e15));
  if (sortBy === "price-desc") list = [...list].sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
  if (sortBy === "rating") list = [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0));
  if (sortBy === "name") list = [...list].sort((a, b) => pick({ en: a.name_en, hi: a.name_hi, mr: a.name_mr }).localeCompare(pick({ en: b.name_en, hi: b.name_hi, mr: b.name_mr })));
  if (sortBy === "featured") list = [...list].sort((a, b) => (b.featured - a.featured) || (a.sort_order - b.sort_order));
  return list;
}
function stockPill(s) {
  const map = { in_stock: ["pill-green", t().in_stock], low_stock: ["pill-amber", t().low_stock], out_of_stock: ["pill-red", t().out_of_stock] };
  const [cls, label] = map[s] || map.in_stock; return `<span class="pill ${cls}">${label}</span>`;
}
function cardHtml(p, i) {
  const added = enquiry.includes(p.id);
  const media = p.image_url ? `<img src="${esc(p.image_url)}" alt="${esc(p.name_en)}" style="width:100%;height:100%;object-fit:cover;position:relative;z-index:1" loading="lazy">` : `<span class="p-icon">${esc(p.icon || "📦")}</span>`;
  const grad = ["linear-gradient(135deg,#0A2540,#0E7C7B)", "linear-gradient(135deg,#1E3A8A,#2563EB)", "linear-gradient(135deg,#7C2D12,#EA580C)", "linear-gradient(135deg,#14532D,#16A34A)", "linear-gradient(135deg,#581C87,#9333EA)", "linear-gradient(135deg,#334155,#64748B)"][p.id % 6];
  return `<article class="p-card" style="animation-delay:${i * 60}ms">
    <div class="p-media" style="background:${grad}">${p.badge ? `<span class="pill pill-amber p-badge">${esc(p.badge)}</span>` : ""}<span class="p-stock">${stockPill(p.stock_status)}</span>${media}</div>
    <div class="p-body"><span class="p-sku">${esc(p.sku || "")}${p.rating ? " • ★ " + p.rating : ""}</span>
    <h3 class="p-name">${esc(pick({ en: p.name_en, hi: p.name_hi, mr: p.name_mr }))}</h3>
    <p class="p-desc">${esc(pick({ en: p.description_en, hi: p.description_hi, mr: p.description_mr }))}</p>
    <div class="p-meta"><span>📦 ${t().moq}: ${p.moq || 1}</span>${p.lead_days != null ? `<span>⏱️ ${t().lead}: ${p.lead_days} ${t().days}</span>` : ""}</div>
    <div class="p-price"><strong>${esc(fmtPrice(p))}</strong></div>
    <div class="p-actions"><button class="btn ${added ? "added" : "btn-primary"}" data-add="${p.id}" ${p.stock_status === "out_of_stock" ? "disabled" : ""}>${added ? t().added : t().add}</button><button class="btn btn-ghost" data-view="${p.id}">${t().view}</button></div></div></article>`;
}
function renderProducts() {
  const list = filtered(); const visible = list.slice(0, shown);
  $("#productGrid").className = "product-grid" + (view === "list" ? " list-view" : "");
  $("#productGrid").innerHTML = visible.map(cardHtml).join("");
  $("#emptyState").hidden = list.length > 0;
  $("#resultCount").textContent = `${t().results} ${visible.length} ${t().of} ${list.length} ${t().products}`;
  $("#loadMoreBtn").style.display = list.length > shown ? "" : "none";
  bindCards("#productGrid");
}
function renderServices() {
  $("#serviceGrid").innerHTML = services.map(cardHtml).join("");
  $("#serviceEmpty").hidden = services.length > 0;
  bindCards("#serviceGrid");
}
function bindCards(scope) {
  document.querySelectorAll(scope + " [data-add]").forEach(b => b.addEventListener("click", () => toggleEnquiry(+b.dataset.add)));
  document.querySelectorAll(scope + " [data-view]").forEach(b => b.addEventListener("click", () => openModal(+b.dataset.view)));
}
function renderInterest() {
  $("#interestSelect").innerHTML = `<option>${t().interest_all}</option>` + [...products, ...services].map(p => `<option>${esc(p.name_en)}</option>`).join("");
}
function renderFooterCats() {
  $("#footerCats").innerHTML = categories.map(c => `<a href="#catalog" data-fcat="${c.id}">${esc(pick({ en: c.name_en, hi: c.name_hi, mr: c.name_mr }))}</a>`).join("");
  document.querySelectorAll("[data-fcat]").forEach(a => a.addEventListener("click", () => { activeCat = a.dataset.fcat; shown = 9; renderPills(); renderProducts(); }));
}
function renderAll() { applySettings(); renderMarquee(); renderCats(); renderPills(); renderProducts(); renderServices(); renderInterest(); renderFooterCats(); renderDrawer(); }

/* Enquiry list (browser only) */
function saveEnquiry() { localStorage.setItem("ve-enquiry", JSON.stringify(enquiry)); $("#enquiryCount").textContent = enquiry.length; }
function toggleEnquiry(id) {
  if (enquiry.includes(id)) { enquiry = enquiry.filter(x => x !== id); toast(t().toast_removed); }
  else { enquiry.push(id); toast(t().toast_added); }
  saveEnquiry(); renderProducts(); renderServices(); renderDrawer(); applySettings();
}
function renderDrawer() {
  saveEnquiry();
  const body = $("#drawerBody");
  if (!enquiry.length) { body.innerHTML = `<div class="drawer-empty">🧾<br>${t().drawer_empty}</div>`; }
  else body.innerHTML = enquiry.map(id => {
    const p = [...products, ...services].find(x => x.id === id); if (!p) return "";
    return `<div class="drawer-item"><span class="di-icon">${esc(p.icon || "📦")}</span><div><strong>${esc(pick({ en: p.name_en, hi: p.name_hi, mr: p.name_mr }))}</strong><small>${esc(p.sku || "")} • ${esc(fmtPrice(p))}</small></div><button class="rm" data-rm="${id}">${t().remove}</button></div>`;
  }).join("");
  body.querySelectorAll("[data-rm]").forEach(b => b.addEventListener("click", () => toggleEnquiry(+b.dataset.rm)));
  applySettings();
}
function openDrawer() { $("#drawer").hidden = false; $("#drawerOverlay").hidden = false; document.body.style.overflow = "hidden"; }
function closeDrawer() { $("#drawer").hidden = true; $("#drawerOverlay").hidden = true; document.body.style.overflow = ""; }

function openModal(id) {
  const p = [...products, ...services].find(x => x.id === id); if (!p) return;
  const cat = categories.find(c => c.id === p.category_id);
  $("#modalBox").innerHTML = `<button class="modal-close" id="modalClose" aria-label="Close">✕</button>
    <div class="modal-media">${p.image_url ? `<img src="${esc(p.image_url)}" alt="" style="width:100%;height:100%;object-fit:cover">` : esc(p.icon || "📦")}</div>
    <div class="modal-body"><span class="p-sku">${esc(p.sku || "")}${cat ? " • " + esc(pick({ en: cat.name_en, hi: cat.name_hi, mr: cat.name_mr })) : ""}</span>
    <h3>${esc(pick({ en: p.name_en, hi: p.name_hi, mr: p.name_mr }))}</h3><p class="p-desc">${esc(pick({ en: p.description_en, hi: p.description_hi, mr: p.description_mr }))}</p>
    <div class="spec-grid"><div><small>${t().request_quote}</small><strong>${esc(fmtPrice(p))}</strong></div><div><small>${t().rating}</small><strong>${p.rating ? "★ " + p.rating + " / 5" : "—"}</strong></div><div><small>${t().moq}</small><strong>${p.moq || 1}</strong></div><div><small>${t().lead}</small><strong>${p.lead_days != null ? p.lead_days + " " + t().days : "—"}</strong></div></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-primary" data-add="${p.id}">${t().add}</button><a class="btn btn-ghost" href="#contact">${t().request_quote} →</a></div></div>`;
  $("#modalOverlay").hidden = false; document.body.style.overflow = "hidden";
  $("#modalClose").addEventListener("click", closeModal);
  $("#modalBox [data-add]").addEventListener("click", () => { toggleEnquiry(id); closeModal(); });
}
function closeModal() { $("#modalOverlay").hidden = true; document.body.style.overflow = ""; }

let toastTimer;
function toast(msg) { const el = $("#toast"); el.textContent = msg; el.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 2400); }

/* Events */
document.querySelectorAll(".lang-switch button").forEach(b => b.addEventListener("click", () => { lang = b.dataset.lang; applyLang(); }));
$("#searchInput").addEventListener("input", e => { query = e.target.value.trim().toLowerCase(); shown = 9; renderProducts(); });
$("#sortSelect").addEventListener("change", e => { sortBy = e.target.value; renderProducts(); });
$("#gridViewBtn").addEventListener("click", () => { view = "grid"; $("#gridViewBtn").classList.add("active"); $("#listViewBtn").classList.remove("active"); renderProducts(); });
$("#listViewBtn").addEventListener("click", () => { view = "list"; $("#listViewBtn").classList.add("active"); $("#gridViewBtn").classList.remove("active"); renderProducts(); });
$("#loadMoreBtn").addEventListener("click", () => { shown += 9; renderProducts(); });
$("#clearFilters").addEventListener("click", () => { query = ""; activeCat = "all"; $("#searchInput").value = ""; shown = 9; renderPills(); renderProducts(); });
$("#enquiryBtn").addEventListener("click", openDrawer);
$("#closeDrawer").addEventListener("click", closeDrawer);
$("#drawerOverlay").addEventListener("click", closeDrawer);
$("#goToForm").addEventListener("click", closeDrawer);
$("#modalOverlay").addEventListener("click", e => { if (e.target === e.currentTarget) closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") { closeDrawer(); closeModal(); } });
$("#clearDrawer").addEventListener("click", () => { enquiry = []; saveEnquiry(); renderProducts(); renderServices(); renderDrawer(); toast(t().toast_cleared); });
$("#menuBtn").addEventListener("click", () => { const n = $("#nav"); const o = n.classList.toggle("open"); $("#menuBtn").setAttribute("aria-expanded", o); });
document.querySelectorAll(".nav a").forEach(a => a.addEventListener("click", () => $("#nav").classList.remove("open")));

$("#enquiryForm").addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target, err = $("#formError"), ok = $("#formSuccess");
  err.hidden = true; ok.hidden = true;
  const payload = { name: f.name.value.trim(), phone: f.phone.value.trim(), email: f.email.value.trim(), interest: f.interest.value, message: f.message.value.trim() };
  if (enquiry.length) payload.message += "\n\nEnquiry list: " + enquiry.map(id => { const p = [...products, ...services].find(x => x.id === id); return p ? p.name_en : ""; }).filter(Boolean).join(", ");
  try {
    const r = await fetch("/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = await r.json();
    if (!r.ok) { err.textContent = (data.errors || [t().form_err]).join(" "); err.hidden = false; return; }
    ok.textContent = "✅ " + t().form_ok; ok.hidden = false; f.reset(); enquiry = []; saveEnquiry(); renderDrawer();
  } catch { err.textContent = t().load_err; err.hidden = false; }
});

window.addEventListener("scroll", () => { $("#header").classList.toggle("scrolled", scrollY > 10); $("#toTop").classList.toggle("show", scrollY > 600); }, { passive: true });
$("#toTop").addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); } }), { threshold: .12 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

$("#year").textContent = new Date().getFullYear();
loadData().then(() => applyLang()).catch(() => { $("#productGrid").innerHTML = `<p>${t().load_err}</p>`; });
