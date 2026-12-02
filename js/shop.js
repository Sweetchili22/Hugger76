/* =========================================================
   Hugger Tailoring '76 — cart page, checkout and order confirmation
   Uses Cart, SITE, PAY_METHODS, DELIVERY_METHODS from main.js.

   How an order reaches the shop: when the customer places the
   order, their email app opens with the full order written out,
   addressed to SITE.email. The confirmation screen also lets them
   copy the order and send it on Messenger instead.
   ========================================================= */

const esc = s => String(s ?? "").replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function totals(items, deliveryId) {
  const subtotal = items.reduce((s, i) => s + (i.price ? i.price * i.qty : 0), 0);
  const hasQuote = items.some(i => !i.price);
  const hasCustom = items.some(i => i.option === "custom");
  const delivery = DELIVERY_METHODS.find(d => d.id === deliveryId) || DELIVERY_METHODS[0];
  const fee = delivery.fee;
  return { subtotal, hasQuote, hasCustom, delivery, fee, total: subtotal + (fee || 0) };
}

/* ₱ amount, or "On quotation" when nothing is priced yet */
const money = (amount, hasQuote) =>
  !amount && hasQuote ? "On quotation" : peso(amount) + (hasQuote ? " + quotation" : "");

const listJoin = a => { a = a.filter(Boolean); return a.length > 1 ? a.slice(0, -1).join(", ") + " and " + a.at(-1) : a[0] || ""; };

const linePrice = i => (i.price ? peso(i.price * i.qty) : "On quotation");

function thumb(i, cls = "") {
  return `<div class="ph ${cls}" data-label=""><img src="${esc(imgSrc(i.image))}" alt=""></div>`;
}

function priceNotes(t) {
  const notes = [];
  if (t.hasQuote) notes.push("Items marked “On quotation” will be priced and confirmed with you before payment.");
  if (t.hasCustom) notes.push("Custom-made prices are starting prices and are confirmed after measuring.");
  if (t.fee === null) notes.push("Delivery fee is confirmed with you before payment.");
  return notes.length ? `<ul class="sum-notes">${notes.map(n => `<li>${n}</li>`).join("")}</ul>` : "";
}

/* ---------------- Cart page ---------------- */
function initCartPage() {
  const root = document.getElementById("cart");
  if (!root) return;

  function draw() {
    const items = Cart.get();
    if (!items.length) {
      root.innerHTML = `
        <div class="cart-empty">
          <p>Your cart is empty.</p>
          <div class="cart-empty-actions">
            <a class="btn btn-dark" href="uniforms.html">Shop Uniforms</a>
            <a class="btn btn-outline" href="custom.html">Men &amp; Women</a>
          </div>
        </div>`;
      return;
    }
    const t = totals(items, "pickup");
    root.innerHTML = `
      <div class="cart-head"><span>Product</span><span>Quantity</span><span>Total</span></div>
      ${items.map(i => `
        <div class="cart-row" data-key="${i.key}">
          <a href="product.html?id=${esc(i.id)}" class="cart-prod">
            ${thumb(i, "cart-thumb")}
            <div>
              <div class="cart-name">${esc(i.name)}</div>
              <div class="cart-meta">${esc(itemSummary(i))}</div>
              ${i.measurements ? `<details class="cart-m"><summary>Measurements</summary>${i.measurements.map(esc).join("<br>")}</details>` : ""}
              <div class="cart-unit">${i.price ? peso(i.price) + " each" : "Price on quotation"}</div>
            </div>
          </a>
          <div class="cart-qty">
            <div class="qty-box">
              <button data-act="dec" aria-label="Decrease">−</button>
              <input type="number" min="1" value="${i.qty}" aria-label="Quantity">
              <button data-act="inc" aria-label="Increase">+</button>
            </div>
            <button class="cart-remove" data-act="remove">Remove</button>
          </div>
          <div class="cart-line">${linePrice(i)}</div>
        </div>`).join("")}
      <div class="cart-foot">
        <a href="uniforms.html" class="cart-continue">← Continue shopping</a>
        <div class="cart-summary">
          <div class="sum-row sum-total"><span>Subtotal</span><span>${money(t.subtotal, t.hasQuote)}</span></div>
          <p class="sum-small">Delivery and payment are chosen at checkout.</p>
          ${priceNotes({ ...t, fee: 0 })}
          <a class="btn btn-dark cart-checkout" href="checkout.html">Check Out</a>
        </div>
      </div>`;
    handleMissingImages(root);
  }

  root.addEventListener("click", e => {
    const btn = e.target.closest("[data-act]"); if (!btn) return;
    e.preventDefault();
    const key = btn.closest(".cart-row").dataset.key;
    const items = Cart.get();
    const it = items.find(i => i.key === key); if (!it) return;
    if (btn.dataset.act === "inc") it.qty++;
    if (btn.dataset.act === "dec") it.qty = Math.max(1, it.qty - 1);
    Cart.save(btn.dataset.act === "remove" ? items.filter(i => i.key !== key) : items);
    draw();
  });
  root.addEventListener("change", e => {
    if (!e.target.matches(".qty-box input")) return;
    const key = e.target.closest(".cart-row").dataset.key;
    const items = Cart.get();
    const it = items.find(i => i.key === key);
    if (it) { it.qty = Math.max(1, parseInt(e.target.value, 10) || 1); Cart.save(items); draw(); }
  });
  draw();
}

/* ---------------- Checkout page ---------------- */
function initCheckout() {
  const form = document.getElementById("checkout-form");
  if (!form) return;
  const items = Cart.get();
  const view = document.getElementById("checkout-view");

  if (!items.length) {
    view.innerHTML = `<div class="cart-empty"><p>Your cart is empty.</p>
      <div class="cart-empty-actions"><a class="btn btn-dark" href="uniforms.html">Shop Uniforms</a>
      <a class="btn btn-outline" href="custom.html">Men &amp; Women</a></div></div>`;
    return;
  }

  // Delivery and payment choices
  document.getElementById("delivery-options").innerHTML = DELIVERY_METHODS.map((d, n) => `
    <label class="choice">
      <input type="radio" name="delivery" value="${d.id}" ${n === 0 ? "checked" : ""}>
      <span class="choice-body"><strong>${d.name}</strong><small>${d.note}</small></span>
      <span class="choice-price">${d.fee === null ? "To be confirmed" : d.fee ? peso(d.fee) : "Free"}</span>
    </label>`).join("");
  document.getElementById("payment-options").innerHTML = PAY_METHODS.map((m, n) => `
    <label class="choice" data-pay="${m.id}">
      <input type="radio" name="payment" value="${m.id}" ${n === 0 ? "checked" : ""}>
      <span class="choice-body"><strong>${m.name}</strong><small>${m.note}</small></span>
    </label>`).join("");
  // Already paid? Reference number / receipt photo (GCash & bank only)
  document.getElementById("payment-proof").innerHTML = proofFieldsHtml("co",
    "Already paid? Add your reference number or a photo of your receipt (optional — you can also send it later).");

  const addr = document.getElementById("address-fields");
  const syncDelivery = () => {
    const isDelivery = form.delivery.value === "delivery";
    addr.hidden = !isDelivery;
    addr.querySelectorAll("[data-req]").forEach(i => (i.required = isDelivery));
    // Cash is for pickup only
    PAY_METHODS.filter(m => m.pickupOnly).forEach(m => {
      const label = form.querySelector(`[data-pay="${m.id}"]`);
      const radio = label.querySelector("input");
      radio.disabled = isDelivery;
      label.classList.toggle("is-disabled", isDelivery);
      label.querySelector("small").textContent = isDelivery
        ? "Not available for delivery — please choose GCash or bank transfer."
        : m.note;
      if (isDelivery && radio.checked) {
        radio.checked = false;
        form.querySelector('input[name="payment"]:not(:disabled)').checked = true;
      }
    });
    syncPayment();
    drawSummary();
  };
  const syncPayment = () => {
    const method = PAY_METHODS.find(m => m.id === form.payment.value);
    document.getElementById("payment-proof").hidden = !method || method.id === "cash";
  };
  form.addEventListener("change", e => {
    if (e.target.name === "delivery") syncDelivery();
    if (e.target.name === "payment") syncPayment();
  });

  const d = form.querySelector('input[type="date"]');
  if (d) d.min = new Date().toISOString().split("T")[0];

  function drawSummary() {
    const t = totals(items, form.delivery.value);
    document.getElementById("order-summary").innerHTML = `
      ${items.map(i => `
        <div class="sum-item">
          <div class="sum-thumb">${thumb(i)}<span class="sum-badge">${i.qty}</span></div>
          <div class="sum-info"><div>${esc(i.name)}</div><small>${esc(itemSummary(i))}</small></div>
          <div class="sum-price">${linePrice(i)}</div>
        </div>`).join("")}
      <div class="sum-rows">
        <div class="sum-row"><span>Subtotal</span><span>${money(t.subtotal, t.hasQuote)}</span></div>
        <div class="sum-row"><span>${t.delivery.id === "pickup" ? "Pickup" : "Delivery"}</span>
          <span>${t.fee === null ? "To be confirmed" : t.fee ? peso(t.fee) : "Free"}</span></div>
        <div class="sum-row sum-total"><span>Total</span>
          <span>${t.total || !t.hasQuote ? "<small>PHP</small> " : ""}${money(t.total, t.hasQuote)}${t.hasQuote || t.hasCustom || t.fee === null ? "<em>*</em>" : ""}</span></div>
      </div>
      ${priceNotes(t)}`;
    handleMissingImages(document.getElementById("order-summary"));
  }
  syncDelivery();

  let sending = false;
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (sending || !form.reportValidity()) return;
    const f = Object.fromEntries(new FormData(form));
    if (f.delivery === "delivery" && PAY_METHODS.find(m => m.id === f.payment)?.pickupOnly) {
      alert("Cash is only for pickup. Please choose GCash or bank transfer for delivery.");
      return;
    }
    const proof = f.payment === "cash" ? null : readProofFields("co");
    if (proof && proof.error) { alert(proof.error); return; }
    const t = totals(items, f.delivery);
    const now = new Date();
    const order = {
      no: newOrderNo("H76"),
      date: now.toLocaleString("en-PH"),
      items, customer: f,
      delivery: t.delivery.id, payment: f.payment,
      subtotal: t.subtotal, fee: t.fee, total: t.total, hasQuote: t.hasQuote, hasCustom: t.hasCustom,
    };
    order.text = orderText(order);

    // 1) Save the order in the management system
    const btn = form.querySelector(".place-order");
    sending = true; btn.disabled = true; btn.textContent = "Placing order…";
    try {
      await dbInsert("web_orders", orderRow(order, now));
      order.saved = true;
    } catch (err) {
      console.warn("Couldn't reach the management system, sending by email instead.", err);
      order.saved = false;
    }
    // Payment proof given at checkout (reference no. and/or receipt photo)
    if (order.saved && proof && (proof.reference || proof.file)) {
      btn.textContent = "Sending payment proof…";
      try {
        await sendPaymentProof({ orderId: order.no, method: order.payment, ...proof });
        order.proofSent = true;
      } catch (err) {
        console.warn("Payment proof not sent.", err);
        order.proofFailed = true;
      }
    }

    saveOrder(order);
    Cart.clear();
    // 2) Open the separate order confirmation page
    location.href = "order-confirmed.html?no=" + encodeURIComponent(order.no);
  });
}

/* Orders placed on this device (kept so the confirmation page can be reopened) */
const ORDERS_KEY = "hugger76_orders";
function saveOrder(o) {
  let all = {};
  try { all = JSON.parse(localStorage.getItem(ORDERS_KEY) || "{}") || {}; } catch {}
  all[o.no] = o;
  const keep = Object.keys(all).sort().slice(-10);
  all = Object.fromEntries(keep.map(k => [k, all[k]]));
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(all));
    localStorage.setItem("hugger76_last_order", JSON.stringify(o));
  } catch {}
}
function findOrder(no) {
  try {
    const all = JSON.parse(localStorage.getItem(ORDERS_KEY) || "{}") || {};
    if (no && all[no]) return all[no];
    const last = JSON.parse(localStorage.getItem("hugger76_last_order") || "null");
    return last && (!no || last.no === no) ? last : null;
  } catch { return null; }
}

/* Order confirmation page (order-confirmed.html?no=…) */
function initConfirmation() {
  const view = document.getElementById("confirm-view");
  if (!view) return;
  const no = new URLSearchParams(location.search).get("no");
  const o = findOrder(no);
  if (!o) {
    view.innerHTML = `<div class="cart-empty"><p>We couldn't find that order on this device.</p>
      <p class="sum-small">If you placed it, we have it. Contact us with your order number to check its status.</p>
      <div class="cart-empty-actions"><a class="btn btn-dark" href="contact.html">Contact Us</a>
      <a class="btn btn-outline" href="custom.html">Continue shopping</a></div></div>`;
    return;
  }
  showConfirmation(o);
  // Fallback when the order could not be saved online: open the email app once
  if (!o.saved && !o.mailOpened) {
    o.mailOpened = true; saveOrder(o);
    setTimeout(() => (location.href = mailtoFor(o)), 600);
  }
}

/* Row for the web_orders table in the management system */
function orderRow(o, now) {
  const c = o.customer;
  const cut = (s, n) => String(s || "").trim().slice(0, n);
  return {
    id: o.no, kind: "order",
    name: cut(c.name, 120), phone: cut(c.phone, 40), email: cut(c.email, 160), org: cut(c.org, 160),
    delivery: o.delivery,
    address: o.delivery === "delivery" ? cut([c.street, c.barangay, c.city, c.province, c.postal].filter(Boolean).join(", "), 400) : "",
    payment: o.payment,
    items: o.items.slice(0, 50).map(i => ({
      id: i.id, name: i.name, qty: i.qty, price: i.price || 0, option: i.option, size: i.size || "",
      measurements: i.measurements || null, measureAt: i.measureAt || "", image: i.image || "",
    })),
    subtotal: o.subtotal, delivery_fee: o.fee, total: o.total, has_quote: !!(o.hasQuote || o.hasCustom),
    needed_by: cut(c.needed, 20), message: cut(c.notes, 4000),
    created_at: now.getTime(),
  };
}

function mailtoFor(o) {
  const subject = `New order ${o.no} — ${o.customer.name}`;
  return `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(o.text)}`;
}

function orderText(o) {
  const c = o.customer;
  const pay = PAY_METHODS.find(m => m.id === o.payment);
  const del = DELIVERY_METHODS.find(d => d.id === o.delivery);
  const lines = [
    `ORDER ${o.no}`,
    `Date: ${o.date}`,
    "",
    "CUSTOMER",
    `Name: ${c.name}`,
    `Phone: ${c.phone}`,
    `Email: ${c.email || "-"}`,
    c.org ? `School / company: ${c.org}` : null,
    "",
    "ITEMS",
    ...o.items.flatMap((i, n) => [
      `${n + 1}. ${i.name} × ${i.qty} — ${i.price ? peso(i.price * i.qty) : "on quotation"}`,
      `   ${itemSummary(i)}`,
      ...(i.measurements ? i.measurements.map(m => `   - ${m}`) : []),
    ]),
    "",
    `Subtotal: ${money(o.subtotal, o.hasQuote)}`,
    `${del.name}: ${o.fee === null ? "fee to be confirmed" : o.fee ? peso(o.fee) : "free"}`,
    `TOTAL: ${money(o.total, o.hasQuote)}${o.hasQuote || o.hasCustom || o.fee === null ? " (to be confirmed)" : ""}`,
    "",
    `Payment: ${pay.name}`,
    o.delivery === "delivery"
      ? `Deliver to: ${[c.street, c.barangay, c.city, c.province, c.postal].filter(Boolean).join(", ")}`
      : "Pickup at the Kalibo shop",
    c.needed ? `Needed by: ${c.needed}` : null,
    c.notes ? `\nNotes: ${c.notes}` : null,
  ];
  return lines.filter(l => l !== null).join("\n");
}

function showConfirmation(o) {
  const view = document.getElementById("confirm-view");
  const pay = PAY_METHODS.find(m => m.id === o.payment);
  const fbPage = SITE.facebook.replace(/\/$/, "").split("/").pop();
  const confirmFirst = o.hasQuote || o.hasCustom || o.fee === null;
  document.title = `Order ${o.no} — ${SITE.name}`;
  document.querySelector(".page-head h1").textContent = "Thank you!";

  view.innerHTML = `
    <div class="confirm">
      <div class="confirm-main">
        <div class="confirm-check">✓</div>
        <p class="confirm-no">Order <strong>${o.no}</strong></p>
        <h2>Your order has been placed, ${esc(o.customer.name.split(" ")[0])}.</h2>
        ${o.saved
          ? `<p>We've received your order and will contact you at <strong>${esc(o.customer.phone)}</strong> to confirm it.
             Keep your order number for reference. Questions? Message us anytime:</p>
             <div class="confirm-actions">
               <a class="btn btn-dark" href="https://m.me/${fbPage}" target="_blank" rel="noopener">Message us on Messenger</a>
               <button class="btn btn-outline" id="copy-order">Copy order</button>
             </div>`
          : `<p>Your email app should have opened with the order addressed to us — <strong>please press Send</strong> so we receive it.
             If it didn't open, use one of these:</p>
             <div class="confirm-actions">
               <a class="btn btn-outline" href="${mailtoFor(o)}">Email order</a>
               <button class="btn btn-outline" id="copy-order">Copy order</button>
               <a class="btn btn-dark" href="https://m.me/${fbPage}" target="_blank" rel="noopener">Send on Messenger</a>
             </div>`}
        <p class="sum-small" id="copy-done" hidden>Copied — paste it in Messenger.</p>

        <div class="confirm-box">
          <h3>Payment · ${pay.name}</h3>
          ${confirmFirst ? `<p class="confirm-wait">We'll first confirm ${listJoin(["the final amount", o.hasCustom && "your measurements", o.fee === null && "the delivery fee"])} with you by phone or Messenger. Please wait for our confirmation before paying.</p>` : ""}
          ${pay.details.length ? `<ul class="pay-details">${pay.details.map(d => `<li>${d}</li>`).join("")}</ul>` : ""}
          <p>${pay.note}</p>
          ${!confirmFirst ? `<p class="confirm-amount">Amount: <strong>${peso(o.total)}</strong></p>` : ""}
          <p class="sum-small">Reference: ${o.no}</p>
          ${pay.id === "cash" ? "" : o.proofSent
            ? `<p class="proof-ok">✓ Payment proof received — we'll check it and confirm.</p>`
            : o.saved ? `
            <div class="proof-box" id="confirm-proof">
              <h4>Send payment proof</h4>
              ${o.proofFailed ? `<p class="proof-err">Your payment proof didn't go through — please try again below.</p>` : ""}
              ${proofFieldsHtml("cf", "After paying, enter your reference number and/or upload a photo of your receipt.")}
              <button class="btn btn-dark" type="button" id="cf-send">Send payment proof</button>
              <p class="sum-small">Paying later? Use the <a href="pay.html?order=${encodeURIComponent(o.no)}">Send payment proof</a> page anytime.</p>
            </div>` : ""}
        </div>

        <div class="confirm-box">
          <h3>What happens next</h3>
          <ol class="next-steps">
            <li>We review your order and contact you at <strong>${esc(o.customer.phone)}</strong>.</li>
            ${o.items.some(i => i.measureAt === "shop") ? "<li>Visit our Kalibo shop to get measured for your custom-made items.</li>" : ""}
            <li>${pay.id === "cash" ? "We prepare your order." : "You pay and send us your proof of payment."}</li>
            <li>${o.delivery === "pickup" ? "We message you when it's ready for pickup." : "We deliver your order to the address you gave."}</li>
          </ol>
        </div>
        <a href="index.html" class="cart-continue">← Back to home</a>
      </div>

    </div>`;
  handleMissingImages(view);
  window.scrollTo(0, 0);

  document.getElementById("cf-send")?.addEventListener("click", async () => {
    const proof = readProofFields("cf");
    if (proof.error) return alert(proof.error);
    if (!proof.reference && !proof.file) return alert("Enter your reference number or choose a photo of your receipt.");
    const btn = document.getElementById("cf-send");
    btn.disabled = true; btn.textContent = "Sending…";
    try {
      await sendPaymentProof({ orderId: o.no, method: o.payment, ...proof });
      o.proofSent = true; o.proofFailed = false;
      saveOrder(o);
      document.getElementById("confirm-proof").outerHTML = `<p class="proof-ok">✓ Payment proof received — we'll check it and confirm.</p>`;
    } catch (err) {
      console.warn(err);
      btn.disabled = false; btn.textContent = "Send payment proof";
      alert("Sorry, that didn't go through. Please try again, or send it on Messenger.");
    }
  });

  document.getElementById("copy-order").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(o.text); }
    catch {
      const ta = Object.assign(document.createElement("textarea"), { value: o.text });
      document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
    }
    document.getElementById("copy-done").hidden = false;
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initCartPage();
  initCheckout();
  initConfirmation();
});
