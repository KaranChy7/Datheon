"use strict";

const STORAGE_KEY = "northside-cart-v2";
const TAX_RATE = 0.08;          // demo assumption
const SHIPPING_CENTS = 799;     // demo assumption
const FREE_SHIPPING_CENTS = 10000;

// "jewelery" is the data key.
const CATEGORIES = {
  All: null,
  Electronics: ["electronics"],
  Jewelry: ["jewelery"],
  Clothing: ["clothing"]
};

const state = { category: "All", query: "", cart: [] };

const $ = id => document.getElementById(id);
const money = cents => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
const toCents = dollars => Math.round(dollars * 100);

// Build elements with textContent so text is never parsed as HTML.
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

/* ---------- Sample data  ---------- */
// Invented products for the demo.
