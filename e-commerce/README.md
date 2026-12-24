# Northside Store

A demo storefront in plain HTML, CSS and JavaScript. Unzip, then open `index.html`. No install or build step.

| File | What it holds |
|---|---|
| index.html | Page structure, cart drawer, checkout modal |
| css/styles.css | All styling, including the CSS Grid layout |
| js/config.js | Tax and shipping settings, categories, shared helpers |
| js/data.js | Sample product catalog |
| js/products.js | Product cards, search, category filters |
| js/cart.js | addToCart, removeFromCart, updateQuantity, calculateTotal |
| js/checkout.js | Cart drawer and simulated checkout |
| js/main.js | Startup |
| images/ | Product photos |
| LICENSES.txt | Photo credits and license |

## Notes
- Product data is sample data; FakeStoreAPI is not used.
- Jewelry items show "Photo coming soon". To add a photo, put the file in `images/` and set the last value of that product in `js/data.js`, for example `"images/gold-ring.jpg"`.
- Tax (8%) and shipping ($7.99, free from $100) are demo values in `js/config.js`.
- Checkout is simulated: no payment is taken and nothing is sent.
