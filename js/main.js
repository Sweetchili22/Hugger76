/* =========================================================
   Hugger Tailoring '76 — shared layout + interactions
   Header and footer live here so every page stays in sync.
   ========================================================= */

const SITE = {
  name: "Hugger Tailoring '76",
  instagram: "https://instagram.com/",   // TODO: your Instagram URL
  facebook: "https://facebook.com/",     // TODO: your Facebook URL
};

const ICON = {
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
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
        ${link("men.html", "Men", "men")}
        ${link("women.html", "Women", "women")}
        ${link("sale.html", "Sale", "sale")}
        ${link("about.html", "About", "about")}
        ${link("contact.html", "Contact", "contact")}
        <div class="nav-icons">
          <a href="contact.html#book" title="Book a fitting" aria-label="Book a fitting">${ICON.calendar}</a>
          <a href="contact.html#visit" title="Visit the shop" aria-label="Visit the shop">${ICON.pin}</a>
        </div>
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
          <a href="contact.html#faq">FAQs</a>
          <a href="contact.html">Contact Us</a>
          <a href="contact.html#book">Book a Fitting</a>
        </div>
        <div>
          <a href="men.html">Shop Men</a>
          <a href="women.html">Shop Women</a>
          <a href="about.html">Our Story</a>
        </div>
        <div class="footer-social">
          <a href="${SITE.instagram}" target="_blank" rel="noopener">${ICON.instagram} Instagram</a>
          <a href="${SITE.facebook}" target="_blank" rel="noopener">${ICON.facebook} Facebook</a>
        </div>
        <div class="footer-copy">© ${new Date().getFullYear()}, ${SITE.name}<br><span style="color:var(--muted);font-size:.85rem">Crafted by hand since 1976</span></div>
      </div>
    </div>`;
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

/* ---------- Collection pages (men / women / sale) ---------- */
function initCollection() {
  const grid = document.getElementById("product-grid");
  if (!grid || typeof PRODUCTS === "undefined") return;
  const mode = grid.dataset.collection; // men | women | sale
  const base = PRODUCTS.filter(p => mode === "sale" ? p.sale : p.gender === mode);
  const filterWrap = document.getElementById("filters");
  const sortSel = document.getElementById("sort");
  let activeType = "All";

  const types = ["All", ...new Set(base.map(p => p.type))];
  filterWrap.innerHTML = types.map(t =>
    `<button data-type="${t}" class="${t === "All" ? "active" : ""}">${t}</button>`).join("");
  filterWrap.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    activeType = b.dataset.type;
    filterWrap.querySelectorAll("button").forEach(x => x.classList.toggle("active", x === b));
    draw();
  });
  sortSel.addEventListener("change", draw);

  const priceOf = p => p.sale || p.price;
  const sorters = {
    featured: (a, b) => a.featured - b.featured,
    "az": (a, b) => a.name.localeCompare(b.name),
    "za": (a, b) => b.name.localeCompare(a.name),
    "low": (a, b) => priceOf(a) - priceOf(b),
    "high": (a, b) => priceOf(b) - priceOf(a),
    "new": (a, b) => b.date.localeCompare(a.date),
  };

  function draw() {
    const list = base
      .filter(p => activeType === "All" || p.type === activeType)
      .sort(sorters[sortSel.value]);
    if (!list.length) { grid.innerHTML = '<p class="empty">No pieces here yet — check back soon.</p>'; return; }
    grid.innerHTML = list.map(p => {
      const priceHtml = !p.price ? "Price on request"
        : p.sale ? `<s style="color:var(--muted)">${peso(p.price)}</s> &nbsp;${peso(p.sale)}`
        : `From ${peso(p.price)}`;
      return `
        <a class="card reveal in" href="contact.html?piece=${encodeURIComponent(p.name)}#book">
          <div class="ph" data-label="${p.type}">
            ${p.sale ? '<span class="badge">Sale</span>' : ""}
            <img src="images/products/${p.image}" alt="${p.name}" loading="lazy">
          </div>
          <h3>${p.name}</h3>
          <div class="meta">${p.type} · Made to measure</div>
          <div class="price">${priceHtml}</div>
        </a>`;
    }).join("");
    handleMissingImages(grid);
  }
  draw();
}

/* ---------- Booking form ---------- */
function initBooking() {
  const form = document.getElementById("booking-form");
  if (!form) return;
  const piece = new URLSearchParams(location.search).get("piece");
  if (piece) form.message.value = `I'm interested in the "${piece}". `;

  // Don't allow dates in the past
  const d = form.querySelector('input[type="date"]');
  if (d) d.min = new Date().toISOString().split("T")[0];

  form.addEventListener("submit", e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const f = Object.fromEntries(new FormData(form));
    const body =
      `Name: ${f.name}\nPhone: ${f.phone}\nEmail: ${f.email}\n` +
      `Service: ${f.service}\nPreferred date: ${f.date || "-"}\nPreferred time: ${f.time || "-"}\n\n${f.message || ""}`;
    // Opens the visitor's email app with the request filled in.
    location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent("Fitting request — " + f.name)}&body=${encodeURIComponent(body)}`;
    document.getElementById("form-success").classList.add("show");
    form.reset();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderHeader();
  renderFooter();
  initHeader();
  initSlider();
  initCollection();
  initBooking();
  handleMissingImages();
  initReveal();
});
