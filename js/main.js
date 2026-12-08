/* =========================================================
   Hugger Tailoring '76 — shared layout + interactions
   Header and footer live here so every page stays in sync.
   ========================================================= */

const SITE = {
  name: "Hugger Tailoring '76",
  instagram: "https://instagram.com/",   // TODO: your Instagram URL
  facebook: "https://www.facebook.com/HuggerTailoring76",
  address: ["Roxas Avenue, Poblacion", "Kalibo, Aklan 5600", "Philippines"],
  lat: 11.7099317, lng: 122.3669621,
  mapLink: "https://maps.app.goo.gl/6HNwYVEXYeNgghjY8",
  phone: "0930 265 2682",
  hours: [["Mon – Sat", "9:00 AM – 6:00 PM"], ["Sunday", "Closed"]], // TODO: confirm hours
  email: "hello@hugger76.com",            // TODO: the inbox that receives orders & quotes
};

/* ---------- Connection to the Hugger management system (Supabase) ----------
   Same project as the management system: URL and publishable key come from
   js/supabase-config.js, and the Supabase library (supabase-js) is loaded on
   every page. The database only lets the website ADD orders/quotes
   (web_orders) and READ visible products (web_products). */
const DB = {
  url: window.SUPABASE_URL || "https://gymudxjhzkujdmzkamkm.supabase.co",
  key: window.SUPABASE_PUBLISHABLE_KEY || "sb_publishable_tJNDBhAUmXZKpofRgqbb9Q_NKNF5LCB",
};

// Supabase client (null if the library couldn't load — then we use plain HTTP below)
const sb = window.supabase?.createClient
  ? window.supabase.createClient(DB.url, DB.key, { auth: { persistSession: false, autoRefreshToken: false } })
  : null;

const withTimeout = (promise, ms) => Promise.race([
  promise, new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms)),
]);

// Plain HTTP fallback (Supabase REST API)
async function dbFetch(path, options = {}, timeoutMs = 8000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${DB.url}/rest/v1/${path}`, {
      ...options,
      signal: ctrl.signal,
      headers: { apikey: DB.key, "Content-Type": "application/json", ...(options.headers || {}) },
    });
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    return res;
  } finally { clearTimeout(timer); }
}

/* Save a row, e.g. dbInsert("web_orders", {...}). Throws if it wasn't saved. */
async function dbInsert(table, row) {
  if (sb) {
    const { error } = await withTimeout(sb.from(table).insert(row), 10000);
    if (error) throw new Error(`${error.code || ""} ${error.message}`);
    return;
  }
  await dbFetch(table, { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(row) });
}

/* Read the products the management system has marked visible */
async function dbProducts() {
  if (sb) {
    const { data, error } = await withTimeout(sb.from("web_products").select("*").order("featured", { ascending: true }), 5000);
    if (error) throw new Error(error.message);
    return data;
  }
  return (await dbFetch("web_products?select=*&order=featured.asc", {}, 4000)).json();
}

/* ---------- Payment proof: reference number and/or receipt photo ----------
   Photos go to the private "payment-proofs" storage bucket (the website can
   upload but never view them); details go to the web_payments table. */
const PROOF_MAX_MB = 5;

function proofFieldsHtml(p, intro) {
  return `
    <p class="proof-intro">${intro}</p>
    <div class="proof-fields">
      <label class="proof-field"><span>Reference number</span>
        <input id="${p}-ref" type="text" inputmode="numeric" maxlength="60" autocomplete="off" placeholder="e.g. 1012 345 678901">
      </label>
      <label class="proof-field proof-upload"><span>Receipt photo / screenshot</span>
        <input id="${p}-file" type="file" accept="image/*">
        <span class="proof-drop" id="${p}-drop">${ICON.camera}<b>Upload picture</b><small>JPG or PNG, up to ${PROOF_MAX_MB} MB</small></span>
      </label>
    </div>`;
}

document.addEventListener("change", e => {
  // Show a preview of the chosen receipt photo
  if (!e.target.matches('.proof-upload input[type="file"]')) return;
  const drop = e.target.parentElement.querySelector(".proof-drop");
  const file = e.target.files[0];
  if (!file) return;
  drop.innerHTML = `<img src="${URL.createObjectURL(file)}" alt=""><b>${file.name.replace(/[<>&"]/g, "")}</b><small>Tap to change</small>`;
  drop.classList.add("has-file");
});

function readProofFields(p) {
  const reference = (document.getElementById(`${p}-ref`)?.value || "").trim().slice(0, 60);
  const file = document.getElementById(`${p}-file`)?.files[0] || null;
  if (file && !file.type.startsWith("image/")) return { error: "Please upload a picture (JPG or PNG) of your receipt." };
  if (file && file.size > PROOF_MAX_MB * 1024 * 1024) return { error: `That picture is over ${PROOF_MAX_MB} MB. Please choose a smaller one or take a screenshot.` };
  return { reference, file };
}

async function sendPaymentProof({ orderId, method = "", reference = "", file = null, note = "" }) {
  if (!reference && !file) throw new Error("Nothing to send");
  let proof_path = "";
  if (file) {
    if (!sb) throw new Error("Upload unavailable");
    const ext = (file.name.match(/\.([a-z0-9]{2,5})$/i) || [, "jpg"])[1].toLowerCase();
    proof_path = `${String(orderId).replace(/[^A-Za-z0-9-]/g, "")}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await withTimeout(
      sb.storage.from("payment-proofs").upload(proof_path, file, { contentType: file.type, upsert: false }), 60000);
    if (error) throw new Error(error.message);
  }
  await dbInsert("web_payments", {
    id: newOrderNo("PAY"), order_id: String(orderId).trim().toUpperCase().slice(0, 40),
    method: String(method).slice(0, 20), reference, proof_path, note: String(note).slice(0, 300),
    created_at: Date.now(),
  });
}

const newOrderNo = (prefix = "H76") =>
  `${prefix}-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

/* Product photos: a full URL (uploaded in the management system) or a file in /images/products/ */
const imgSrc = f => !f ? "" : /^https?:/.test(f) ? f : `images/products/${f}`;

/* Replace the built-in catalogue (js/products.js) with the live one from the
   management system. Falls back silently to products.js if offline. */
async function loadProducts() {
  if (typeof PRODUCTS === "undefined") return;
  const CACHE = "hugger76_products";
  let rows = null;
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE) || "null");
    if (cached && Date.now() - cached.at < 2 * 60 * 1000) rows = cached.rows;
  } catch {}
  if (!rows) {
    try {
      rows = await dbProducts();
      try { sessionStorage.setItem(CACHE, JSON.stringify({ at: Date.now(), rows })); } catch {}
    } catch (err) {
      console.info("Using the built-in catalogue (management system not reachable).", err.message);
      return;
    }
  }
  if (!Array.isArray(rows)) return;
  // Alterations is no longer offered online, even if the database still lists it.
  rows = rows.filter(r => String(r.category || "").toLowerCase() !== "alterations");
  if (!rows.length) return;
  PRODUCTS.length = 0;
  rows.forEach(r => PRODUCTS.push({
    id: r.id, collection: r.collection, category: r.category, name: r.name,
    price: Number(r.price) || 0, unit: r.unit || "", note: r.note || "",
    image: r.image || "", gallery: Array.isArray(r.gallery) ? r.gallery : [],
    sizes: Array.isArray(r.sizes) ? r.sizes : undefined,
    soldOut: Array.isArray(r.sold_out) ? r.sold_out : [],
    custom: r.custom !== false, measure: r.measure || "full",
    featured: Number(r.featured) || 0,
    date: new Date(Number(r.created_at) || 0).toISOString(),
  }));
}

/* Payment options shown at checkout.
   TODO: put your real GCash / bank account details in `details`. */
const PAY_METHODS = [
  { id: "gcash", short: "GCash", name: "GCash",
    details: ["GCash number: [0900 000 0000]", "Account name: [Account Name]"],
    note: "Send the exact amount, then send a screenshot of your receipt with your order number." },
  { id: "bank", short: "Bank Transfer", name: "Bank transfer",
    details: ["Bank: [Bank name]", "Account name: [Account Name]", "Account number: [0000 0000 0000]"],
    note: "Transfer the amount, then send a photo of your deposit slip or screenshot with your order number." },
  { id: "cash", short: "Cash (pickup)", name: "Cash on pickup", pickupOnly: true,
    details: [],
    note: "Pay in cash when you pick up your order at our Kalibo shop. Not available for delivery." },
];

/* Delivery options shown at checkout. fee: null = "to be confirmed". */
const DELIVERY_METHODS = [
  { id: "pickup", name: "Pick up at our Kalibo shop", fee: 0, note: "Roxas Avenue, Poblacion, Kalibo, Aklan. We'll message you when it's ready." },
  { id: "delivery", name: "Delivery", fee: null, note: "Delivery fee depends on your location — we'll confirm it with you before you pay." },
];

/* ---------- Cart (saved in this browser) ---------- */
const Cart = {
  key: "hugger76_cart",
  get() { try { return JSON.parse(localStorage.getItem(this.key)) || []; } catch { return []; } },
  save(items) { localStorage.setItem(this.key, JSON.stringify(items)); updateCartBadge(); },
  add(item) {
    const items = this.get();
    const same = !item.measurements && items.find(i =>
      i.id === item.id && i.option === item.option && i.size === item.size && !i.measurements && i.measureAt === item.measureAt);
    if (same) same.qty += item.qty;
    else items.push({ ...item, key: Date.now().toString(36) + Math.random().toString(36).slice(2, 6) });
    this.save(items);
  },
  count() { return this.get().reduce((n, i) => n + i.qty, 0); },
  clear() { this.save([]); },
};

function updateCartBadge() {
  const n = Cart.count();
  document.querySelectorAll(".cart-count").forEach(el => {
    el.textContent = n;
    el.hidden = n === 0;
  });
}

/* Shared description of one cart line, used in cart, checkout and the order message */
function itemSummary(i) {
  const parts = [i.option === "ready" ? (i.size ? "Size " + i.size : "Ready-made") : "Custom-made"];
  if (i.option === "custom") parts.push(i.measurements ? "measurements sent" : "measure at shop");
  return parts.join(" · ");
}

const ICON = {
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  tape: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="9" cy="12" r="6"/><circle cx="9" cy="12" r="1.5"/><path d="M15 12h6v4h-6M17 12v2M19 12v2"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/></svg>',
};

function renderHeader() {
  const page = document.body.dataset.page || "";
  const link = (href, label, key) =>
    `<a href="${href}" class="${page === key ? "active" : ""}">${label}</a>`;
  const el = document.getElementById("site-header");
  if (!el) return;
  el.className = "site-header";
  el.innerHTML = `
    <div class="container header-inner">
      <a href="index.html" class="brand" aria-label="${SITE.name} home">
        <img src="images/logo.jpg" alt="Hugger Tailoring '76 logo">
        <div class="brand-text"><strong>HUGGER</strong><span>TAILORING '76</span></div>
      </a>
      <nav class="main-nav" id="main-nav">
        ${link("uniforms.html", "Uniforms", "uniforms")}
        ${link("custom.html", "Men &amp; Women", "custom")}
        ${link("about.html", "About", "about")}
        ${link("contact.html", "Contact", "contact")}
        <div class="nav-icons">
          <a href="cart.html" class="cart-link${page === "cart" ? " active" : ""}" title="Cart" aria-label="Cart">
            ${ICON.bag}<span class="cart-count" hidden>0</span>
          </a>
          <span class="account-slot${page === "account" ? " active" : ""}"></span>
        </div>
        <a href="contact.html" class="btn btn-dark nav-cta">Contact Us</a>
      </nav>
      <div class="header-actions">
        <span class="account-slot account-mobile"></span>
        <a href="cart.html" class="cart-link cart-mobile${page === "cart" ? " active" : ""}" aria-label="Cart">
          ${ICON.bag}<span class="cart-count" hidden>0</span>
        </a>
        <button class="menu-toggle" id="menu-toggle" aria-label="Open menu" aria-expanded="false">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>`;
  updateCartBadge();
}

function renderFooter() {
  const el = document.getElementById("site-footer");
  if (!el) return;
  el.className = "site-footer";
  el.innerHTML = `
    <div class="container">
      <hr class="rule">
      <div class="footer-grid">
        <div>
          <a href="uniforms.html#School">School Uniforms</a>
          <a href="uniforms.html#Medical">Medical Uniforms</a>
          <a href="uniforms.html#Corporate">Corporate Uniforms</a>
          <a href="custom.html">Men &amp; Women</a>
        </div>
        <div>
          <a href="contact.html">Contact Us</a>
          <a href="pay.html">Send Payment Proof</a>
          <a href="about.html">About Us</a>
        </div>
        <div class="footer-social">
          <a href="${SITE.mapLink}" target="_blank" rel="noopener">${ICON.pin} Kalibo, Aklan</a>
          <a href="${SITE.instagram}" target="_blank" rel="noopener">${ICON.instagram} Instagram</a>
          <a href="${SITE.facebook}" target="_blank" rel="noopener">${ICON.facebook} Facebook</a>
        </div>
        <div class="footer-copy">© ${new Date().getFullYear()}, ${SITE.name}<br><span style="color:var(--muted);font-size:.85rem">Uniform supplier &amp; tailor since 1976</span></div>
      </div>
    </div>`;
}

/* Location block: any element with class "location-slot" gets the
   map + address card. Details come from SITE above. */
function renderLocation() {
  const { lat, lng } = SITE;
  const embed = `https://maps.google.com/maps?q=${lat},${lng}&z=17&hl=en&output=embed`;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  document.querySelectorAll(".location-slot").forEach(el => {
    el.innerHTML = `
      <div class="location reveal">
        <div class="location-map">
          <iframe src="${embed}" title="Map to ${SITE.name}" loading="lazy"
            referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
        </div>
        <div class="location-card">
          <span class="eyebrow">Find Us</span>
          <h2>Visit the shop</h2>
          <div class="loc-row">
            ${ICON.pin}
            <address><strong>${SITE.name}</strong><br>${SITE.address.join("<br>")}</address>
          </div>
          <div class="loc-row">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
            <table class="hours">${SITE.hours.map(([d, t]) => `<tr><td>${d}</td><td>${t}</td></tr>`).join("")}</table>
          </div>
          <div class="loc-row">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>
            <a href="tel:${SITE.phone.replace(/\s/g, "")}">${SITE.phone}</a>
          </div>
          <div class="loc-actions">
            <a class="btn btn-dark" href="${directions}" target="_blank" rel="noopener">Get Directions</a>
            <a class="btn btn-outline" href="${SITE.mapLink}" target="_blank" rel="noopener">Open in Google Maps</a>
          </div>
        </div>
      </div>`;
  });
}

/* Hide <img> tags whose photo hasn't been added yet, so the
   styled placeholder tile shows instead of a broken image. */
function handleMissingImages(root = document) {
  root.querySelectorAll(".ph img").forEach(img => {
    const hide = () => (img.style.display = "none");
    if (img.complete && img.naturalWidth === 0) hide();
    else img.addEventListener("error", hide, { once: true });
  });
}

function initHeader() {
  const header = document.getElementById("site-header");
  const toggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("main-nav");
  if (!header) return;
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 20);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  toggle?.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open);
  });
}

function initSlider() {
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const slides = [...hero.querySelectorAll(".slide")];
  const dotsWrap = hero.querySelector(".dots");
  const pauseBtn = hero.querySelector("[data-pause]");
  let i = 0, timer = null, paused = false;

  slides.forEach((_, n) => {
    const b = document.createElement("button");
    b.setAttribute("aria-label", `Go to slide ${n + 1}`);
    b.addEventListener("click", () => { go(n); restart(); });
    dotsWrap.appendChild(b);
  });
  const dots = [...dotsWrap.children];

  function go(n) {
    i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle("active", k === i));
    dots.forEach((d, k) => d.classList.toggle("active", k === i));
  }
  function restart() {
    clearInterval(timer);
    if (!paused) timer = setInterval(() => go(i + 1), 6000);
  }
  hero.querySelector("[data-prev]").addEventListener("click", () => { go(i - 1); restart(); });
  hero.querySelector("[data-next]").addEventListener("click", () => { go(i + 1); restart(); });
  pauseBtn.addEventListener("click", () => {
    paused = !paused;
    pauseBtn.innerHTML = paused
      ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
    pauseBtn.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
    restart();
  });
  go(0); restart();
}

function initReveal() {
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) return els.forEach(e => e.classList.add("in"));
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  els.forEach(e => io.observe(e));
}

/* ---------- Catalogue pages (uniforms / custom) ---------- */
function initCollection() {
  const grid = document.getElementById("product-grid");
  if (!grid || typeof PRODUCTS === "undefined") return;
  const mode = grid.dataset.collection; // uniforms | custom
  const base = PRODUCTS.filter(p => p.collection === mode);
  const filterWrap = document.getElementById("filters");
  const sortSel = document.getElementById("sort");

  const types = ["All", ...new Set(base.map(p => p.category))];
  // Links like uniforms.html#Medical open that filter directly
  const fromHash = decodeURIComponent(location.hash.slice(1));
  let activeType = types.includes(fromHash) ? fromHash : "All";

  filterWrap.innerHTML = types.map(t =>
    `<button data-type="${t}" class="${t === activeType ? "active" : ""}">${t}</button>`).join("");
  filterWrap.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    activeType = b.dataset.type;
    filterWrap.querySelectorAll("button").forEach(x => x.classList.toggle("active", x === b));
    history.replaceState(null, "", activeType === "All" ? location.pathname : "#" + activeType);
    draw();
  });
  sortSel?.addEventListener("change", draw);

  const priceOf = p => p.price || Infinity; // quote-only items sort last
  const sorters = {
    featured: (a, b) => a.featured - b.featured,
    az: (a, b) => a.name.localeCompare(b.name),
    za: (a, b) => b.name.localeCompare(a.name),
    low: (a, b) => priceOf(a) - priceOf(b),
    high: (a, b) => (b.price || 0) - (a.price || 0),
    new: (a, b) => b.date.localeCompare(a.date),
  };

  function draw() {
    const list = base
      .filter(p => activeType === "All" || p.category === activeType)
      .sort(sorters[sortSel?.value || "featured"]);
    if (!list.length) { grid.innerHTML = '<p class="empty">Nothing here yet — contact us for a quote.</p>'; return; }
    grid.innerHTML = list.map(p => {
      const uni = p.collection === "uniforms";
      const priceHtml = uni ? 'Contact us <span class="arrow" aria-hidden="true">→</span>'
        : p.price ? `${peso(p.price)}${p.unit ? " / " + p.unit : ""}`
        : "Price on request";
      const sz = p.sizes && p.sizes.length ? p.sizes : SIZE_DEFAULTS[p.collection];
      const sub = uni ? "Exclusive · Contact to order" : `Sizes ${sz[0]}–${sz[sz.length - 1]}`;
      return `
        <a class="card reveal in" href="product.html?id=${p.id}">
          <div class="ph" data-label="${p.category}">
            <img src="${imgSrc(p.image)}" alt="${p.name}" loading="lazy">
          </div>
          <h3>${p.name}</h3>
          <div class="meta">${p.category} · ${sub}</div>
          <div class="price">${priceHtml}</div>
        </a>`;
    }).join("");
    handleMissingImages(grid);
  }
  draw();
}

/* ---------- Product detail page (product.html?id=…) ---------- */
function initProduct() {
  const root = document.getElementById("product");
  if (!root || typeof PRODUCTS === "undefined") return;
  const id = new URLSearchParams(location.search).get("id");
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) {
    root.innerHTML = `<div class="page-head"><h1>Item not found</h1><hr class="rule">
      <p style="margin-top:1.5rem"><a class="btn btn-outline" href="uniforms.html">Back to Uniforms</a></p></div>`;
    document.getElementById("related-wrap").remove();
    return;
  }
  document.title = `${p.name} — ${SITE.name}`;

  const isUniform = p.collection === "uniforms";
  const backHref = `${isUniform ? "uniforms" : "custom"}.html#${encodeURIComponent(p.category)}`;
  const base = p.image.replace(/\.[^.]+$/, "");
  const ext = (p.image.match(/\.[^.]+$/) || [".jpg"])[0];
  const isUrl = /^https?:/.test(p.image);
  const photos = [p.image, ...(p.gallery && p.gallery.length ? p.gallery : isUrl ? [] : [2, 3, 4, 5].map(n => `${base}-${n}${ext}`))].filter(Boolean);
  // Men & Women pieces are sold in sizes only (no custom-made option)
  const sizes = p.sizes && p.sizes.length ? p.sizes : SIZE_DEFAULTS[p.collection];
  const soldOut = p.soldOut || [];
  const hasReady = sizes.length > 0;
  const hasCustom = isUniform && p.custom !== false;
  const firstAvail = sizes.find(s => !soldOut.includes(s));
  const mKeys = MEASURE_SETS[p.measure || "full"] || [];
  const chart = isUniform ? null : sizeChartFor(p);
  const details = { ...DETAIL_DEFAULTS[p.collection], ...(CATEGORY_DETAILS[p.category] || {}), ...(p.details || {}) };
  const priceHtml = p.price ? `${peso(p.price)}${p.unit ? " / " + p.unit : ""}` : "Price on request";
  const pageUrl = encodeURIComponent(location.href.startsWith("http") ? location.href : "");
  const fbPage = SITE.facebook.replace(/\/$/, "").split("/").pop();

  root.innerHTML = `
    <nav class="crumbs"><a href="index.html">Home</a> / <a href="${backHref}">${isUniform ? "Uniforms" : "Men &amp; Women"}</a> / <span>${p.name}</span></nav>
    <div class="pd">
      <div class="pd-gallery">
        <div class="ph pd-main" data-label="${p.category}">
          <img src="${imgSrc(photos[0])}" alt="${p.name}" id="pd-main-img">
        </div>
        <div class="pd-thumbs" id="pd-thumbs">
          ${photos.map((f, i) => `
            <button class="ph pd-thumb${i === 0 ? " active" : ""}" data-src="${imgSrc(f)}" aria-label="Photo ${i + 1}">
              <img src="${imgSrc(f)}" alt="">
            </button>`).join("")}
        </div>
      </div>

      <div class="pd-info">
        <h1>${p.name}</h1>
        <div class="pd-price">${isUniform ? "Contact us for pricing" : priceHtml}</div>
        <p class="pd-sub">${isUniform ? "Exclusive to your school, hospital or company" : `Available in sizes ${sizes[0]}–${sizes[sizes.length - 1]}`}</p>
        <hr class="rule">

        ${isUniform ? `
        <div class="pd-exclusive">
          <h2>Made exclusively for your organisation</h2>
          <p>Our uniforms carry your institution's logo, colours and design, so we don't sell them openly online. To order, contact us or send us an email. Tell us your organisation, the styles you need and how many, and we'll get back to you with a quotation.</p>
          <div class="pd-actions">
            <a class="btn btn-dark" href="contact.html">Contact Us</a>
            <a class="btn btn-outline" href="mailto:${SITE.email}?subject=${encodeURIComponent("Uniform inquiry: " + p.name)}">Email Us</a>
          </div>
          <p class="pd-exclusive-alt">
            <a href="tel:${SITE.phone.replace(/\s/g, "")}">Call ${SITE.phone}</a> ·
            <a href="https://m.me/${fbPage}" target="_blank" rel="noopener">Message us on Facebook</a>
          </p>
        </div>` : `
        ${hasReady && hasCustom ? `
        <div class="pd-label">Option</div>
        <div class="pd-options" id="pd-options" role="radiogroup" aria-label="Option">
          <button role="radio" data-opt="ready" class="active" aria-checked="true">Ready-made<small>Available sizes</small></button>
          <button role="radio" data-opt="custom" aria-checked="false">Custom-made<small>Made to measure</small></button>
        </div>` : ""}

        <div id="pd-ready" ${hasReady ? "" : "hidden"}>
          <div class="pd-label">Size</div>
          <div class="pd-sizes" id="pd-sizes" role="radiogroup" aria-label="Size">
            ${sizes.map(s => {
              const out = soldOut.includes(s);
              const on = s === firstAvail;
              return `<button role="radio" aria-checked="${on}" class="${on ? "active" : ""}${out ? " sold-out" : ""}" ${out ? 'disabled title="Out of stock"' : ""}>${s}</button>`;
            }).join("")}
          </div>
          ${chart ? `<p class="pd-sizeinfo" id="pd-sizeinfo" aria-live="polite"></p>` : ""}
          ${soldOut.length ? `<p class="pd-note">Crossed-out sizes are out of stock${hasCustom ? " — choose Custom-made to have one sewn for you" : ""}.</p>` : ""}
          ${chart ? `
          <details class="pd-chart">
            <summary>Size chart</summary>
            <div class="pd-chart-wrap">
              <table>
                <thead><tr><th>Size</th>${chart.cols.map(c => `<th>${c}</th>`).join("")}</tr></thead>
                <tbody>${sizes.filter(s => chart.rows[s]).map(s => `<tr data-size="${s}"><th>${s}</th>${chart.rows[s].map(v => `<td>${v}"</td>`).join("")}</tr>`).join("")}</tbody>
              </table>
            </div>
            <p class="pd-note">Garment measurements in inches. Sizes may vary slightly by fabric. Not sure? Visit our Kalibo shop to try one on.</p>
          </details>` : ""}
        </div>

        <div id="pd-custom" ${hasReady ? "hidden" : ""}>
          ${mKeys.length ? `
          <div class="pd-label">How would you like to be measured?</div>
          <div class="pd-options" id="pd-mopts" role="radiogroup" aria-label="Measuring">
            <button role="radio" data-m="visit" class="active" aria-checked="true">We measure you<small>${isUniform ? "At our shop or on-site" : "At our Kalibo shop"}</small></button>
            <button role="radio" data-m="send" aria-checked="false">Send measurements<small>Enter them below</small></button>
          </div>` : ""}

          <div id="pd-m-visit" class="pd-custom-note">
            ${ICON.tape} <span>${!mKeys.length ? "Bring your garment to our Kalibo shop and we'll take care of the rest."
              : isUniform ? "Visit our Kalibo shop to get measured, or for groups we can schedule an on-site measuring day at your school, hospital or office."
              : "Visit our Kalibo shop to get measured — a fitting is done before finishing."}</span>
          </div>

          <div id="pd-m-send" hidden>
            <div class="pd-units" role="radiogroup" aria-label="Units">
              <span>Units</span>
              <button data-u="in" class="active" aria-checked="true" role="radio">inches</button>
              <button data-u="cm" aria-checked="false" role="radio">cm</button>
            </div>
            <div class="pd-mgrid">
              ${mKeys.map(k => `
                <label class="pd-mfield" title="${MEASUREMENTS[k][1]}">
                  <span>${MEASUREMENTS[k][0]}</span>
                  <input type="number" inputmode="decimal" min="0" step="0.25" data-key="${k}" placeholder="—">
                </label>`).join("")}
            </div>
            <details class="pd-mguide">
              <summary>Not sure how? How to measure</summary>
              <ul>${mKeys.map(k => `<li><strong>${MEASUREMENTS[k][0]}</strong> ${MEASUREMENTS[k][1]}</li>`).join("")}</ul>
              <p>Use a soft tape measure, wear light clothing, keep the tape snug but not tight, and measure twice.</p>
            </details>
            <p class="pd-error" id="pd-merror" hidden>Please enter at least your main measurements.</p>
          </div>
        </div>

        <div class="pd-qty">
          <label for="pd-qty">Quantity</label>
          <input id="pd-qty" type="number" min="1" value="${isUniform ? 10 : 1}">
        </div>

        <div class="pd-actions">
          <button class="btn btn-outline" id="pd-add">Add to Cart</button>
          <button class="btn btn-dark" id="pd-buy">Buy It Now</button>
        </div>
        <p class="pd-added" id="pd-added" hidden>Added to cart · <a href="cart.html">View cart</a></p>

        <div class="pd-contact">
          <span>Pay with</span>
          <div class="pay-chips">${PAY_METHODS.map(m => `<span class="pay-chip">${m.short}</span>`).join("")}</div>
          <div class="pd-alt">
            <a href="https://m.me/${fbPage}" target="_blank" rel="noopener">Questions? Message us</a>
          </div>
        </div>`}

        <dl class="pd-details">
          ${p.note ? `<div><dt>Highlights:</dt> <dd>${p.note}.</dd></div>` : ""}
          ${Object.entries(details).map(([k, v]) => `<div><dt>${k}:</dt> <dd>${v}</dd></div>`).join("")}
        </dl>

        <div class="pd-share">
          <a href="https://www.facebook.com/sharer/sharer.php?u=${pageUrl}" target="_blank" rel="noopener">${ICON.facebook} Share</a>
        </div>
      </div>
    </div>`;

  // Gallery: hide thumbnails with no photo yet; swap main image on click
  const main = document.getElementById("pd-main-img");
  const thumbsWrap = document.getElementById("pd-thumbs");
  const updateThumbRow = () => {
    const visible = [...thumbsWrap.children].filter(t => t.style.display !== "none");
    thumbsWrap.style.display = visible.length > 1 ? "" : "none";
  };
  thumbsWrap.querySelectorAll(".pd-thumb").forEach((t, i) => {
    const img = t.querySelector("img");
    const drop = () => { if (i > 0) t.style.display = "none"; else img.style.display = "none"; updateThumbRow(); };
    if (img.complete && img.naturalWidth === 0) drop(); else img.addEventListener("error", drop, { once: true });
    t.addEventListener("click", () => {
      main.style.display = "";
      main.src = t.dataset.src;
      thumbsWrap.querySelectorAll(".pd-thumb").forEach(x => x.classList.toggle("active", x === t));
    });
  });
  updateThumbRow();
  main.addEventListener("error", () => (main.style.display = "none"));

  // You may also like: same category first, then same collection
  const others = PRODUCTS.filter(x => x.id !== p.id && x.collection === p.collection);
  const related = [...others.filter(x => x.category === p.category), ...others.filter(x => x.category !== p.category)].slice(0, 4);
  document.getElementById("related").innerHTML = related.map(x => `
    <a class="card" href="product.html?id=${x.id}">
      <div class="ph" data-label="${x.category}"><img src="${imgSrc(x.image)}" alt="${x.name}" loading="lazy"></div>
      <h3>${x.name}</h3>
      <div class="price">${x.collection === "uniforms" ? "Contact us" : x.price ? "From " + peso(x.price) : "Request a quote"}</div>
    </a>`).join("");
  handleMissingImages(document.getElementById("related"));

  // Uniforms are contact-only: no sizes, cart or checkout
  if (isUniform) return;

  // Ready-made / custom-made toggle
  let option = hasReady ? "ready" : "custom";
  const setOption = opt => {
    option = opt;
    document.getElementById("pd-ready").hidden = opt !== "ready";
    document.getElementById("pd-custom").hidden = opt !== "custom";
    document.querySelectorAll("#pd-options button").forEach(b => {
      const on = b.dataset.opt === opt;
      b.classList.toggle("active", on);
      b.setAttribute("aria-checked", on);
    });
  };

  // How to be measured: visit vs. send measurements
  let measureMode = "visit";
  let unit = "in";
  const pickIn = (wrap, btn) => wrap.querySelectorAll("button").forEach(x => {
    x.classList.toggle("active", x === btn); x.setAttribute("aria-checked", x === btn);
  });
  document.getElementById("pd-mopts")?.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    measureMode = b.dataset.m;
    pickIn(e.currentTarget, b);
    document.getElementById("pd-m-visit").hidden = measureMode !== "visit";
    document.getElementById("pd-m-send").hidden = measureMode !== "send";
  });
  document.querySelector(".pd-units")?.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    unit = b.dataset.u;
    pickIn(e.currentTarget, b);
  });
  document.getElementById("pd-options")?.addEventListener("click", e => {
    const b = e.target.closest("button"); if (b) setOption(b.dataset.opt);
  });
  setOption(option);

  // Size selection (shows that size's measurements from the size chart)
  const sizeWrap = document.getElementById("pd-sizes");
  const showSizeInfo = size => {
    const info = document.getElementById("pd-sizeinfo");
    if (!info || !chart) return;
    const row = chart.rows[size];
    info.innerHTML = row ? `<strong>Size ${size}:</strong> ${chart.cols.map((c, n) => `${c} ${row[n]}"`).join(" · ")}` : "";
    document.querySelectorAll(".pd-chart tbody tr").forEach(tr => tr.classList.toggle("is-current", tr.dataset.size === size));
  };
  sizeWrap.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b || b.disabled) return;
    sizeWrap.querySelectorAll("button").forEach(x => {
      x.classList.toggle("active", x === b);
      x.setAttribute("aria-checked", x === b);
    });
    showSizeInfo(b.textContent.trim());
  });
  showSizeInfo(firstAvail);

  // Build the cart line from the current selections (null if invalid)
  function currentItem() {
    const size = option === "ready" ? (sizeWrap.querySelector(".active")?.textContent || "") : "";
    const qty = Math.max(1, parseInt(document.getElementById("pd-qty").value, 10) || 1);
    let measurements = null;
    if (option === "custom" && measureMode === "send") {
      const inputs = [...document.querySelectorAll(".pd-mfield input")];
      const filled = inputs.filter(i => i.value.trim());
      const err = document.getElementById("pd-merror");
      if (filled.length < Math.min(3, inputs.length)) {
        err.hidden = false;
        (inputs.find(i => !i.value.trim()) || inputs[0]).focus();
        return null;
      }
      err.hidden = true;
      measurements = filled.map(i => `${MEASUREMENTS[i.dataset.key][0]}: ${i.value} ${unit}`);
    }
    return {
      id: p.id, name: p.name, image: p.image, collection: p.collection,
      price: p.price || 0, option, size, qty, measurements,
      measureAt: option === "custom" && measureMode === "visit" ? "shop" : "",
    };
  }
  document.getElementById("pd-add").addEventListener("click", () => {
    const item = currentItem(); if (!item) return;
    Cart.add(item);
    const note = document.getElementById("pd-added");
    note.hidden = false;
    clearTimeout(note._t); note._t = setTimeout(() => (note.hidden = true), 6000);
  });
  document.getElementById("pd-buy").addEventListener("click", () => {
    const item = currentItem(); if (!item) return;
    Cart.add(item);
    location.href = "checkout.html";
  });
}

/* ---------- How to Measure guide (contact page) ---------- */
function renderMeasureGuide() {
  const el = document.getElementById("measure-guide");
  if (!el || typeof MEASUREMENTS === "undefined") return;
  el.innerHTML = Object.values(MEASUREMENTS)
    .map(([name, how]) => `<li><strong>${name}</strong><span>${how}</span></li>`).join("");
}

/* ---------- Quote / fitting form ---------- */
function initQuoteForm() {
  const form = document.getElementById("quote-form");
  if (!form) return;
  const params = new URLSearchParams(location.search);
  const piece = params.get("piece");
  const type = params.get("type");
  const orgRow = document.getElementById("org-fields");

  const setType = t => {
    form.querySelectorAll('input[name="request"]').forEach(r => (r.checked = r.value === t));
    orgRow.style.display = t === "uniforms" ? "" : "none";
  };
  form.querySelectorAll('input[name="request"]').forEach(r =>
    r.addEventListener("change", () => setType(r.value)));
  setType(type === "custom" ? "custom" : "uniforms");
  const size = params.get("size");
  const qty = params.get("qty");
  const opt = params.get("opt");
  if (piece) {
    const optLabel = opt === "ready" ? "ready-made" : opt === "custom" ? "custom-made" : "";
    const extra = [optLabel, size && `size ${size}`, qty && `qty ${qty}`, params.get("how")].filter(Boolean).join(", ");
    form.message.value = `I'm interested in: ${piece}${extra ? ` (${extra})` : ""}. `;
    const m = params.get("m");
    if (m) form.message.value += `\n\nMy measurements:\n${m}\n`;
  }
  if (qty && form.qty) form.qty.value = qty;

  const d = form.querySelector('input[type="date"]');
  if (d) d.min = new Date().toISOString().split("T")[0];

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const f = Object.fromEntries(new FormData(form));
    const isBulk = f.request === "uniforms";
    const btn = form.querySelector('button[type="submit"]');
    const success = document.getElementById("form-success");

    // 1) Send straight to the management system
    btn.disabled = true; btn.textContent = "Sending…";
    try {
      const qty = parseInt(f.qty, 10) || 0;
      const no = newOrderNo("Q");
      await dbInsert("web_orders", {
        id: no, kind: "quote",
        name: f.name.trim().slice(0, 120), phone: (f.phone || "").slice(0, 40), email: (f.email || "").slice(0, 160),
        org: isBulk ? (f.org || "").slice(0, 160) : "", sector: isBulk ? (f.sector || "").slice(0, 60) : "",
        payment: "", delivery: "pickup", address: "",
        items: piece ? [{ name: piece, qty: qty || parseInt(params.get("qty"), 10) || 1, option: opt || (isBulk ? "" : "custom"), size: size || "" }] : [],
        has_quote: true, needed_by: f.date || "",
        message: `${isBulk ? "Bulk uniform quote" : "Custom tailoring / fitting"}${qty ? ` · est. qty ${qty}` : ""}\n\n${f.message || ""}`.slice(0, 4000),
        created_at: Date.now(),
      });
      success.innerHTML = `Thank you! We've received your request <strong>${no}</strong> and will get back to you at ${f.phone} shortly.`;
      success.classList.add("show");
      form.reset(); setType(isBulk ? "uniforms" : "custom");
      btn.disabled = false; btn.textContent = "Send Request";
      return;
    } catch (err) {
      console.warn("Couldn't reach the management system, falling back to email.", err);
      btn.disabled = false; btn.textContent = "Send Request";
    }

    // 2) Fallback: open the visitor's email app
    const lines = [
      `Request: ${isBulk ? "Bulk uniform quote" : "Custom tailoring / fitting"}`,
      `Name: ${f.name}`,
      isBulk && `Organization: ${f.org || "-"}`,
      isBulk && `Sector: ${f.sector || "-"}`,
      isBulk && `Estimated quantity: ${f.qty || "-"}`,
      `Phone: ${f.phone}`,
      `Email: ${f.email || "-"}`,
      `Needed by: ${f.date || "-"}`,
      "",
      f.message || "",
    ].filter(l => l !== false);
    const subject = (isBulk ? "Uniform quote request — " : "Fitting request — ") + (f.org || f.name);
    // Opens the visitor's email app with the request filled in.
    location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
    document.getElementById("form-success").classList.add("show");
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  renderHeader();
  renderFooter();
  renderLocation();
  initHeader();
  initSlider();
  // Products come from the management system when it's reachable
  if (document.getElementById("product-grid") || document.getElementById("product")) await loadProducts();
  initCollection();
  initProduct();
  renderMeasureGuide();
  initQuoteForm();
  handleMissingImages();
  initReveal();
});
