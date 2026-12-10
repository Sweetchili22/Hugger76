/* Customer accounts with Clerk (plain browser scripts, no build step).
   - Header: "Sign in" icon when signed out, the Clerk user button when signed in.
   - account.html: sign in / create account, then profile + orders placed on this device.
   - Checkout: name and email are filled in from the account. */
(function () {
  const KEY = (window.CLERK_PUBLISHABLE_KEY || "").trim();
  const USER_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>';
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // The Frontend API host is encoded inside the publishable key: pk_(test|live)_<base64("host$")>
  function frontendApi(key) {
    try {
      const host = atob(key.split("_")[2]).replace(/\$$/, "");
      return /^[a-z0-9.-]+$/i.test(host) ? host : "";
    } catch { return ""; }
  }

  function loadScript(src, attrs = {}) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src; s.crossOrigin = "anonymous"; s.async = true;
      Object.entries(attrs).forEach(([k, v]) => s.setAttribute(k, v));
      s.onload = resolve; s.onerror = () => reject(new Error("Couldn't load " + src));
      document.head.appendChild(s);
    });
  }

  let clerkPromise = null;
  function getClerk() {
    if (clerkPromise) return clerkPromise;
    const fapi = KEY && frontendApi(KEY);
    if (!fapi) return (clerkPromise = Promise.resolve(null));
    clerkPromise = (async () => {
      await loadScript(`https://${fapi}/npm/@clerk/ui@1/dist/ui.browser.js`);
      await loadScript(`https://${fapi}/npm/@clerk/clerk-js@6/dist/clerk.browser.js`, { "data-clerk-publishable-key": KEY });
      await window.Clerk.load({
        ui: { ClerkUI: window.__internal_ClerkUICtor },
        signInUrl: "account.html",
        signUpUrl: "account.html?mode=signup",
        afterSignOutUrl: "index.html",
        appearance: {
          variables: { colorPrimary: "#002349", colorText: "#323232", colorBackground: "#fbf8f6", fontFamily: "Outfit, system-ui, sans-serif", borderRadius: "2px" },
        },
      });
      return window.Clerk;
    })().catch((err) => { console.warn("Accounts unavailable:", err); return null; });
    return clerkPromise;
  }

  /* Header: account icon / user button (desktop nav + phone header) */
  function renderHeaderAccount(clerk) {
    const slots = document.querySelectorAll(".account-slot");
    slots.forEach((slot) => {
      if (clerk && clerk.isSignedIn) {
        slot.innerHTML = "";
        slot.classList.add("is-user");
        clerk.mountUserButton(slot);
      } else {
        slot.classList.remove("is-user");
        slot.innerHTML = `<a href="account.html" class="account-link" title="Sign in" aria-label="Sign in or create an account">${USER_ICON}</a>`;
      }
    });
  }

  /* account.html */
  function savedOrders() {
    try {
      const all = JSON.parse(localStorage.getItem("hugger76_orders") || "{}") || {};
      return Object.values(all).sort((a, b) => String(b.no).localeCompare(String(a.no)));
    } catch { return []; }
  }

  function renderAccountPage(clerk) {
    const view = document.getElementById("account-view");
    if (!view) return;
    if (!clerk) {
      view.innerHTML = `<div class="cart-empty"><p>Accounts are not available right now.</p>
        <p class="sum-small">You can still shop and place orders without an account.</p>
        <div class="cart-empty-actions"><a class="btn btn-dark" href="uniforms.html">Shop Uniforms</a>
        <a class="btn btn-outline" href="custom.html">Men &amp; Women</a></div></div>`;
      return;
    }
    const title = document.getElementById("account-title");
    if (!clerk.isSignedIn) {
      const signup = new URLSearchParams(location.search).get("mode") === "signup";
      if (title) title.textContent = signup ? "Create Account" : "Sign In";
      view.innerHTML = `<div class="account-auth" id="clerk-auth"></div>`;
      const box = document.getElementById("clerk-auth");
      const opts = { fallbackRedirectUrl: "account.html", signInUrl: "account.html", signUpUrl: "account.html?mode=signup" };
      signup ? clerk.mountSignUp(box, opts) : clerk.mountSignIn(box, opts);
      return;
    }
    const u = clerk.user;
    const name = u.firstName || u.fullName || u.primaryEmailAddress?.emailAddress || "there";
    if (title) title.textContent = "My Account";
    const orders = savedOrders();
    view.innerHTML = `
      <p class="contact-lead">Hello, ${esc(name)}. Your details are filled in for you at checkout.</p>
      <section class="account-orders">
        <h2>My orders</h2>
        ${orders.length ? `<ul class="account-order-list">${orders.map((o) => `
          <li><a href="order-confirmed.html?no=${encodeURIComponent(o.no)}">
            <strong>${esc(o.no)}</strong>
            <span>${esc(o.date || "")}</span>
            <span>${o.items ? o.items.length : 0} item${o.items && o.items.length === 1 ? "" : "s"}</span>
            <span class="arrow" aria-hidden="true">→</span>
          </a></li>`).join("")}</ul>`
        : `<p class="sum-small">No orders on this device yet. <a href="uniforms.html">Start shopping</a>.</p>`}
        <p class="sum-small">Orders placed on another phone or computer aren't listed here. Contact us with your order number to check its status.</p>
      </section>
      <section class="account-profile"><h2>Profile &amp; security</h2><div id="clerk-profile"></div></section>`;
    clerk.mountUserProfile(document.getElementById("clerk-profile"));
  }

  /* Checkout: fill empty name / email fields from the account */
  function prefillCheckout(clerk) {
    if (!clerk || !clerk.isSignedIn) return;
    const u = clerk.user;
    const set = (id, v) => { const el = document.getElementById(id); if (el && !el.value && v) el.value = v; };
    set("co-name", u.fullName);
    set("co-email", u.primaryEmailAddress?.emailAddress);
    set("co-phone", u.primaryPhoneNumber?.phoneNumber);
  }

  function start() {
    if (!KEY) { document.querySelectorAll(".account-slot").forEach((s) => (s.hidden = true)); renderAccountPage(null); return; }
    renderHeaderAccount(null);
    getClerk().then((clerk) => {
      renderHeaderAccount(clerk);
      renderAccountPage(clerk);
      prefillCheckout(clerk);
      if (clerk) {
        let signedIn = clerk.isSignedIn;
        clerk.addListener(() => {
          if (clerk.isSignedIn === signedIn) return;
          signedIn = clerk.isSignedIn;
          renderHeaderAccount(clerk);
          renderAccountPage(clerk);
          prefillCheckout(clerk);
        });
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(start));
  else setTimeout(start);
})();
