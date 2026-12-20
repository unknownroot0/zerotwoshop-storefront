# ZeroTwoShop storefront prototype

Open `index.html` in a browser. No build step, no dependencies (fonts load from Google Fonts, with system fallbacks).
It is a single-page app with hash routes (`#/shop`, `#/product/1`, ...), so it also works from `file://`.

## Structure
- `index.html` – shell (header, footer, drawers, modal root, toast)
- `assets/css/styles.css` – design system: tokens, buttons, forms, cards, layouts, breakpoints (600 / 900)
- `assets/js/data.js` – catalogue, reviews, coupons, sizes, Bangladesh divisions/districts, FAQ
- `assets/js/core.js` – helpers, state (localStorage), pricing/totals, product card, form + modal + drawer primitives, router
- `assets/js/pages-shop.js` – home, shop/search (filters, sort, load more), product page
- `assets/js/pages-checkout.js` – cart + drawer, checkout (delivery → payment → review), confirmation, tracking
- `assets/js/pages-account.js` – login, register, OTP, forgot password, dashboard, orders, addresses, profile, settings, wishlist
- `assets/js/pages-info.js` – contact, about, FAQ, returns, shipping, privacy, terms, size guide
- `assets/js/app.js` – header/footer rendering, search suggestions, start-up

## Categories and the mega-menu
The header dropdowns (Club jerseys, World Cup 2026, National teams) and the mobile accordion are generated from the catalogue in `assets/js/data.js`:
- Each product has a `club` (team name) and `cat` (`Club` or `National`). `retro: true` marks retro kits.
- `Z.LEAGUES` groups clubs into leagues for the Club menu. A club not listed there appears under "More clubs".
- `Z.WC_TEAMS` lists the national teams that get a World Cup 2026 kit; those products are flagged automatically (`p.wc`).
- To add a team: add a product with that `club` name (and list the club in `Z.LEAGUES` or `Z.WC_TEAMS`). The menu, filters, counts and search update themselves.
- Menu links are plain shop URLs: `#/shop?team=Liverpool`, `#/shop?league=La%20Liga`, `#/shop?wc=1`, `#/shop?cat=National`.
Products 15–27 and the World Cup kits are demo entries to be replaced with real stock.

## Business rules carried over from the original prototype
Delivery ৳80 inside Dhaka (1–2 days) / ৳150 outside (2–4 days) · XXL and XXXL +৳500 · Fan version −৳300 · name & number printing ·
Cash on Delivery · check the parcel before paying · strict no-return, no-refund policy.

## Simulated (no backend exists)
Orders, accounts, OTP (demo code 123456), password reset, contact form, newsletter, online payment (PipraPay page), order status progress
and all timeline times. Everything is stored in the browser's localStorage. Demo coupons: `ZERO10`, `GOAL150`.

## For the owner to confirm before launch
Real size-chart measurements · name & number fee (currently free) · Player vs Fan differences · phone number · policy wording (marked as draft) ·
real product photography (jerseys are drawn in SVG as stand-ins; products 10–14 are demo catalogue entries).
