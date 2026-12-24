"use strict";

/* ---------- Drawer and checkout ---------- */
$("cartButton").onclick = () => $("drawer").showModal();

for (const dialog of [$("drawer"), $("checkout")]) {
  dialog.querySelector("[data-close]").onclick = () => dialog.close();
  // A click on the backdrop targets the dialog itself and falls outside its box.
  dialog.addEventListener("mousedown", e => {
    const r = dialog.getBoundingClientRect();
    if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) dialog.close();
  });
}

$("checkoutButton").onclick = () => {
  $("drawer").close();
  $("form").hidden = false;
  $("confirmation").hidden = true;
  $("checkoutTitle").textContent = "Checkout";
  $("checkout").showModal();
};

$("form").onsubmit = e => {
  e.preventDefault();
  const t = calculateTotal();
  if (!t.count) return;
  const data = new FormData(e.target);
  const orderNo = "NS-" + Date.now().toString(36).toUpperCase();
  const done = el("button", { type: "button", className: "primary wide", textContent: "Continue shopping", onclick: () => $("checkout").close() });
  $("confirmation").replaceChildren(
    el("p", { textContent: `Thank you, ${data.get("name").trim()}. Your simulated order is confirmed.` }),
    el("p", {}, "Order number: ", el("strong", { textContent: orderNo })),
    el("p", { textContent: `${t.count} item${t.count === 1 ? "" : "s"}, ${money(t.total)} total, shipping to ${data.get("address").trim()}.` }),
    done);
  $("checkoutTitle").textContent = "Order confirmed";
  e.target.hidden = true;
  $("confirmation").hidden = false;
  e.target.reset();
  state.cart = [];
  commit();
  done.focus();
};
