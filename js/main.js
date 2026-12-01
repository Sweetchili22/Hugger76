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
};

const ICON = {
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
        ${link("custom.html", "Custom Tailoring", "custom")}
        ${link("about.html", "About", "about")}
        ${link("contact.html", "Contact", "contact")}
        <div class="nav-icons">
          <a href="contact.html#location" title="Find our shop" aria-label="Find our shop">${ICON.pin}</a>
        </div>
        <a href="contact.html#quote" class="btn btn-dark nav-cta">Get a Quote</a>
      </nav>
      <button class="menu-toggle" id="menu-toggle" aria-label="Open menu" aria-expanded="false">
        <span></span><span></span><span></span>
      </button>
    </div>`;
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
          <a href="custom.html">Custom Barong &amp; Tailoring</a>
        </div>
        <div>
          <a href="contact.html#quote">Request a Quote</a>
          <a href="contact.html#faq">FAQs</a>
          <a href="about.html">Our Story</a>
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
  sortSel.addEventListener("change", draw);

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
      .sort(sorters[sortSel.value]);
    if (!list.length) { grid.innerHTML = '<p class="empty">Nothing here yet — contact us for a quote.</p>'; return; }
    grid.innerHTML = list.map(p => {
      const priceHtml = p.price
        ? `From ${peso(p.price)}${p.unit ? " / " + p.unit : ""}`
        : "Request a quote";
      const sub = p.note || (mode === "custom" ? "Made to measure" : "Bulk orders");
      return `
        <a class="card reveal in" href="contact.html?piece=${encodeURIComponent(p.name)}&type=${mode}#quote">
          <div class="ph" data-label="${p.category}">
            <img src="images/products/${p.image}" alt="${p.name}" loading="lazy">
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
  if (piece) form.message.value = `I'm interested in: ${piece}. `;

  const d = form.querySelector('input[type="date"]');
  if (d) d.min = new Date().toISOString().split("T")[0];

  form.addEventListener("submit", e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const f = Object.fromEntries(new FormData(form));
    const isBulk = f.request === "uniforms";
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

document.addEventListener("DOMContentLoaded", () => {
  renderHeader();
  renderFooter();
  renderLocation();
  initHeader();
  initSlider();
  initCollection();
  initQuoteForm();
  handleMissingImages();
  initReveal();
});
