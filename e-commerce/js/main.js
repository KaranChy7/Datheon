"use strict";

state.cart = loadCart();
$("search").oninput = e => { state.query = e.target.value; renderProducts(); };

// Keep the cart in step across open tabs.
window.addEventListener("storage", e => {
  if (e.key === STORAGE_KEY) { state.cart = loadCart(); renderCart(); }
});

renderFilters();
renderCart();
renderProducts();
