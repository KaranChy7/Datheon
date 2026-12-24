"use strict";

// [title, price, category, rating, reviews, photo]. An empty photo shows a placeholder.
const SAMPLE_PRODUCTS = [
  ["Curved Ultrawide Monitor", 329, "electronics", 4.6, 212, "images/curved-ultrawide-monitor.jpg"],
  ["Laptop", 899, "electronics", 4.7, 305, "images/laptop.jpg"],
  ["Tablet with Stylus", 429, "electronics", 4.5, 188, "images/tablet-with-stylus.jpg"],
  ["Mechanical Keyboard", 64, "electronics", 4.3, 415, "images/mechanical-keyboard.jpg"],
  ["Wireless Mouse", 24.5, "electronics", 4.0, 275, "images/wireless-mouse.jpg"],
  ["Compact Camera", 249, "electronics", 4.6, 142, "images/compact-camera.jpg"],
  ["Instant Camera", 99, "electronics", 4.2, 610, "images/instant-camera.jpg"],
  ["Camera Lens", 379, "electronics", 4.8, 96, "images/camera-lens.jpg"],
  ["Internal Hard Drive", 59, "electronics", 3.9, 240, "images/internal-hard-drive.jpg"],
  ["Desktop PC Tower", 1199, "electronics", 4.4, 88, "images/desktop-pc-tower.jpg"],
  ["Gold Band Ring", 149, "jewelery", 4.5, 130, "images/gold-rings.jpg"],
  ["Gemstone Pendant", 58.75, "jewelery", 3.9, 95, "images/gemstone-pendant.jpg"],
  ["Bead Bracelet", 12.5, "jewelery", 4.0, 260, "images/bead-bracelet.jpg"],
  ["Pearl Stud Earrings", 34, "jewelery", 4.7, 210, "images/pearl-stud-earrings.jpg"],
  ["Gold Hoop Earrings", 42, "jewelery", 4.3, 164, "images/goldhoop.png"],
  ["Pearl Necklace", 96, "jewelery", 4.8, 75, "images/pearl-necklace.jpg"],
  ["Silver Bangle", 28, "jewelery", 4.1, 190, "images/silver-bangle.jpg"],
  ["Flower Brooch", 14, "jewelery", 3.8, 64, "images/flower-brooch.jpg"],
  ["Cubes Print T-Shirt", 18, "clothing", 4.2, 430, "images/cubes-print-t-shirt.jpg"],
  ["Grey Graphic T-Shirt", 14.99, "clothing", 4.0, 260, "images/grey-graphic-t-shirt.jpg"],
  ["Blue Team T-Shirt", 16, "clothing", 4.3, 198, "images/blue-team-t-shirt.jpg"],
  ["Navy Polo Shirt", 26, "clothing", 4.0, 205, "images/navy-polo-shirt.jpg"],
  ["Blue Zip Hoodie", 48, "clothing", 4.6, 390, "images/blue-zip-hoodie.jpg"],
  ["Grey Pullover Hoodie", 44, "clothing", 4.5, 520, "images/grey-pullover-hoodie.jpg"],
  ["White Hoodie", 46, "clothing", 4.4, 175, "images/white-hoodie.jpg"],
  ["Blue Beanie", 12.5, "clothing", 4.7, 310, "images/blue-beanie.jpg"],
  ["Neck Warmer", 13, "clothing", 3.8, 64, "images/neck-warmer.jpg"],
  ["Slip-On Plimsolls", 39, "clothing", 4.5, 470, "images/slip-on-plimsolls.jpg"],
  ["Running Sneakers", 84, "clothing", 4.6, 233, "images/running-sneakers.jpg"],
  ["High-Top Sneakers", 65, "clothing", 4.7, 402, "images/high-top-sneakers.jpg"]
].map(([title, price, category, rate, count, image], n) => ({
  id: n + 1, title, price, category, image, description: title, rating: { rate, count }
}));

function picture(src, alt) {
  return src ? el("img", { src, alt, loading: "lazy" }) : el("div", { className: "no-photo", textContent: "Photo coming soon" });
}
