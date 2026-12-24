"use strict";

/* ---------- Cart ---------- */
function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved)
      ? saved.filter(i => i && Number.isFinite(i.price) && Number.isInteger(i.qty) && i.qty > 0)
      : [];
  } catch { return []; }
}

function saveCart() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart)); }
  catch { /* storage blocked: cart lasts for this visit only */ }
}

function commit() { saveCart(); renderCart(); }

function addToCart(id) {
  const item = state.cart.find(i => i.id === id);
  if (item) return updateQuantity(id, item.qty + 1);
  const p = SAMPLE_PRODUCTS.find(p => p.id === id);
  if (!p) return;
  state.cart.push({ id: p.id, title: p.title, price: p.price, image: p.image, qty: 1 });
  commit();
}

function removeFromCart(id) {
  state.cart = state.cart.filter(i => i.id !== id);
  commit();
}

function updateQuantity(id, qty) {
  if (qty < 1) return removeFromCart(id);
  const item = state.cart.find(i => i.id === id);
  if (!item) return;
  item.qty = Math.min(qty, 99);
  commit();
}

// All amounts are integer cents to avoid floating-point drift.
function calculateTotal(cart = state.cart) {
  const count = cart.reduce((n, i) => n + i.qty, 0);
  const subtotal = cart.reduce((sum, i) => sum + toCents(i.price) * i.qty, 0);
  const shipping = count === 0 || subtotal >= FREE_SHIPPING_CENTS ? 0 : SHIPPING_CENTS;
  const tax = Math.round(subtotal * TAX_RATE);
  return { count, subtotal, shipping, tax, total: subtotal + shipping + tax };
}

function totalRows(t) {
  const row = (label, value, cls = "") =>
    el("div", { className: "row " + cls }, el("span", { textContent: label }), el("span", { textContent: value }));
  return [
    row("Subtotal", money(t.subtotal)),
    row("Shipping", t.count && !t.shipping ? "Free" : money(t.shipping)),
    row(`Tax (${TAX_RATE * 100}%)`, money(t.tax)),
    row("Total", money(t.total), "total")
  ];
}

function cartRow(i) {
  const control = (text, label, key, action) => {
    const b = el("button", { type: "button", textContent: text, onclick: action });
    b.setAttribute("aria-label", `${label}: ${i.title}`);
    b.dataset.key = key + i.id;
    return b;
  };
  return el("li", { className: "item" },
    picture(SAMPLE_PRODUCTS.find(p => p.id === i.id)?.image, ""),
    el("div", {},
      el("p", { textContent: i.title }),
      el("div", { className: "qty" },
        control("−", "Decrease quantity", "dec", () => updateQuantity(i.id, i.qty - 1)),
        el("span", { textContent: i.qty }),
        control("+", "Increase quantity", "inc", () => updateQuantity(i.id, i.qty + 1)),
        control("Remove", "Remove", "rm", () => removeFromCart(i.id)))),
    el("div", { className: "line-total", textContent: money(toCents(i.price) * i.qty) }));
}

function renderCart() {
  const t = calculateTotal();
  const focused = document.activeElement?.dataset?.key;

  $("badge").textContent = t.count;
  $("badge").hidden = !t.count;
  $("cartButton").setAttribute("aria-label", `Open cart, ${t.count} items`);

  const rows = state.cart.map(cartRow);
  rows.forEach(r => r.querySelector(".qty button:last-child").className = "link");
  $("items").replaceChildren(...(rows.length ? rows : [el("li", { className: "empty", textContent: "Your cart is empty." })]));

  const remaining = FREE_SHIPPING_CENTS - t.subtotal;
  const hint = !t.count ? "" : remaining > 0 ? `Add ${money(remaining)} more for free shipping.` : "You've got free shipping.";
  $("totals").replaceChildren(...totalRows(t), el("p", { className: "note", textContent: hint }));
  $("checkoutTotals").replaceChildren(...totalRows(t));
  $("checkoutButton").disabled = !t.count;
  $("form").querySelector(".primary").disabled = !t.count;

  // Keep keyboard focus in place after the list is rebuilt.
  if (focused) ($("items").querySelector(`[data-key="${focused}"]`) || $("drawer").querySelector("[data-close]")).focus();
}
