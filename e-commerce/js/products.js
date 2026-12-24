"use strict";

/* ---------- Catalog ---------- */
function badgesFor(p) {
  const badges = [];
  if (p.rating.rate >= 4.5) badges.push("Top rated");
  if (p.rating.count >= 400) badges.push("Popular");
  if (p.price < 15) badges.push("Under $15");
  return badges;
}

function productCard(p) {
  const fill = el("span", { textContent: "★★★★★" });
  fill.style.width = (p.rating.rate / 5 * 100) + "%";
  const stars = el("span", { className: "stars" }, fill);
  stars.setAttribute("aria-hidden", "true");

  const add = el("button", { type: "button", className: "primary", textContent: "Add to cart" });
  add.setAttribute("aria-label", "Add to cart: " + p.title);
  add.onclick = () => {
    addToCart(p.id);
    add.textContent = "Added ✓";
    setTimeout(() => add.textContent = "Add to cart", 900);
  };

  return el("article", { className: "card" },
    el("div", { className: "media" },
      picture(p.image, p.title),
      el("div", { className: "tags" }, ...badgesFor(p).map(b => el("span", { className: "tag", textContent: b })))),
    el("div", { className: "body" },
      el("span", { className: "cat", textContent: p.category === "jewelery" ? "jewelry" : p.category }),
      el("h2", { textContent: p.title, title: p.title }),
      el("div", { className: "rating" }, stars, `${p.rating.rate.toFixed(1)} (${p.rating.count} reviews)`),
      el("div", { className: "buy" }, el("span", { className: "price", textContent: money(toCents(p.price)) }), add)));
}

function renderProducts() {
  const allowed = CATEGORIES[state.category];
  const q = state.query.trim().toLowerCase();
  const order = Object.values(CATEGORIES).flatMap(c => c || []);
  const list = SAMPLE_PRODUCTS.filter(p =>
    (!allowed || allowed.includes(p.category)) &&
    (!q || `${p.title} ${p.description}`.toLowerCase().includes(q)))
    .sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category));
  $("grid").replaceChildren(...list.map(productCard));
  $("status").textContent = list.length
    ? `${list.length} product${list.length === 1 ? "" : "s"}`
    : "No products match. Try another search or category.";
}

function renderFilters() {
  $("filters").replaceChildren(...Object.keys(CATEGORIES).map(name => {
    const button = el("button", { type: "button", textContent: name });
    button.setAttribute("aria-pressed", String(name === state.category));
    button.onclick = () => {
      state.category = name;
      for (const b of $("filters").children) b.setAttribute("aria-pressed", String(b === button));
      renderProducts();
    };
    return button;
  }));
}
