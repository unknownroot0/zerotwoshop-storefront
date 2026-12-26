/* ZeroTwoShop — core: utilities, state, pricing, jersey art, UI primitives, router.
   Everything is simulated in the browser (localStorage). No backend, no real payments. */
(function () {
  "use strict";
  const Z = (window.ZTS = window.ZTS || {});

  /* ---------- config (business rules carried over from the prototype) ---------- */
  const C = (Z.CONFIG = {
    SHIP: { dhaka: 80, outside: 150 },
    ETA: { dhaka: [1, 2], outside: [2, 4] },
    XL_FEE: 500, // XXL and XXXL
    FAN_OFF: 300, // Fan version discount (demo)
    PRINT_FEE: 0, // name & number fee is set by the owner; free in the prototype
    MAX_QTY: 10,
    PAGE: 9,
    DEMO_OTP: "123456",
  });

  /* ---------- helpers ---------- */
  Z.$ = (s, r) => (r || document).querySelector(s);
  Z.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  Z.esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  Z.BD = (n) => "৳" + Math.round(n).toLocaleString("en-IN");
  const esc = Z.esc, BD = Z.BD, $ = Z.$;

  Z.fmtDate = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  Z.fmtDay = (d) => new Date(d).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  Z.fmtTime = (d) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  Z.addWorkdays = (d, n) => { const x = new Date(d); while (n > 0) { x.setDate(x.getDate() + 1); if (x.getDay() !== 5) n--; } return x; }; // Friday is the weekly holiday
  Z.etaText = (zone, from) => {
    const f = from || new Date(), r = C.ETA[zone] || C.ETA.dhaka;
    const a = Z.addWorkdays(f, r[0]), b = Z.addWorkdays(f, r[1]);
    return a.toDateString() === b.toDateString() ? Z.fmtDay(a) : Z.fmtDay(a) + " – " + Z.fmtDay(b);
  };
  Z.zoneOf = (district) => (district === "Dhaka" ? "dhaka" : "outside");
  Z.zoneLabel = (z) => (z === "dhaka" ? "Inside Dhaka" : "Outside Dhaka");

  /* ---------- icons ---------- */
  const P = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 5-5.5 8-5.5s6.5 1.5 8 5.5"/>',
    heart: '<path d="M12 20.5C6 16 3 12.7 3 9.3 3 6.4 5.2 4.5 7.7 4.5c1.7 0 3.4.9 4.3 2.4.9-1.5 2.6-2.4 4.3-2.4 2.5 0 4.7 1.9 4.7 4.8 0 3.4-3 6.7-9 11.2Z"/>',
    bag: '<path d="M3 4h2l2.4 12.4a1.5 1.5 0 0 0 1.5 1.1h8.9a1.5 1.5 0 0 0 1.5-1.2L21 8H6"/><circle cx="9.5" cy="21" r="1"/><circle cx="17.5" cy="21" r="1"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    truck: '<path d="M3 7h11v10H3zM14 10h4l3 3v4h-7z"/><circle cx="7" cy="19" r="1.6"/><circle cx="17" cy="19" r="1.6"/>',
    shield: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3Z"/><path d="m9 12 2 2 4-4"/>',
    eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="3"/>',
    cash: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    pin: '<path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    ruler: '<path d="m3 17 14-14 4 4L7 21z"/><path d="m7 13 2 2M10 10l2 2M13 7l2 2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.1"/>',
    alert: '<path d="M12 3 2 20h20L12 3Z"/><path d="M12 10v5M12 17.5v.1"/>',
    box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/>',
    expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    home: '<path d="M3 11 12 4l9 7v9H3z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    logout: '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>',
    gift: '<rect x="3" y="9" width="18" height="12" rx="1"/><path d="M12 9v12M3 13h18M7.5 9C6 9 5 8 5 6.8S6 5 7.5 5C10 5 12 9 12 9s2-4 4.5-4C18 5 19 5.8 19 6.8S18 9 16.5 9"/>',
  };
  Z.icon = (n, s, cls) => `<svg class="ico ${cls || ""}" width="${s || 20}" height="${s || 20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ""}</svg>`;
  const icon = Z.icon;
  Z.stars = (r) => { const k = Math.round(r); return `<span class="stars" role="img" aria-label="${r.toFixed(1)} out of 5 stars"><span aria-hidden="true">${"★".repeat(k)}${"☆".repeat(5 - k)}</span></span>`; };

  /* ---------- state ---------- */
  const KEY = "zts_state_v1";
  const defaults = () => ({ cart: [], wish: [], user: null, accounts: [], addresses: [], orders: [], progress: {}, zone: "dhaka", coupon: null, recent: [], subscribed: false, notify: { orders: true, offers: false } });
  let S;
  try { S = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { S = defaults(); }
  Z.S = S;
  Z.save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage unavailable: demo still works for this page view */ } };
  Z.reset = () => { try { localStorage.removeItem(KEY); } catch (e) {} };

  /* ---------- catalogue helpers ---------- */
  Z.byId = (id) => Z.PRODUCTS.find((p) => p.id === +id);
  Z.short = (p) => p.name.replace(" – Player Version", "");
  Z.offPct = (p) => (p.was ? Math.round((1 - p.price / p.was) * 100) : 0);
  Z.hasSize = (p, s) => p.stock !== "out" && !(p.outSizes || []).includes(s);
  Z.reviewsFor = (p) => Z.REVIEWS.filter((r, i) => (i + p.id) % 3 !== 0);
  Z.rating = (p) => { const rs = Z.reviewsFor(p); const n = rs.length; return { n, avg: n ? rs.reduce((a, r) => a + r.r, 0) / n : 0 }; };
  Z.badges = (p) => {
    const b = [];
    if (p.stock === "out") b.push(["out", "Sold out"]);
    else {
      if (p.was) b.push(["sale", "Sale −" + Z.offPct(p) + "%"]);
      if (p.isNew) b.push(["new", "New"]);
      else if (p.retro) b.push(["retro", "Retro"]);
      else if (p.wc) b.push(["wc", "World Cup 26"]);
      else if (p.sales >= 100) b.push(["best", "Best seller"]);
    }
    return b.slice(0, 2);
  };
  Z.sku = (p, version) => `ZTS-${p.code}-2627-${version === "fan" ? "FAN" : "PLY"}`;
  Z.unit = (p, size, version) => {
    let now = p.price, was = p.was || 0;
    if (version === "fan") { now -= C.FAN_OFF; if (was) was -= C.FAN_OFF; }
    if (size === "XXL" || size === "XXXL") { now += C.XL_FEE; if (was) was += C.XL_FEE; }
    return { now, was };
  };

  /* ---------- jersey art (stands in for product photography) ---------- */
  let uid = 0;
  const lum = (hex) => {
    const h = hex.replace("#", ""); const f = (i) => { const v = parseInt(h.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(0) + 0.7152 * f(2) + 0.0722 * f(4);
  };
  Z.kit = (p, view, o) => {
    o = o || {}; view = view || "front";
    const id = "k" + ++uid, c = p.kit, t = p.trim, alt = p.alt || t, pat = p.pattern || "solid";
    const dark = lum(c) > 0.3, ink = dark ? "#101010" : "#ffffff", edge = dark ? "#ffffff" : "#101010";
    const front = "M68 28 L38 42 L22 92 L54 104 L54 182 L146 182 L146 104 L178 92 L162 42 L132 28 Q100 52 68 28 Z";
    const back = "M68 28 L38 42 L22 92 L54 104 L54 182 L146 182 L146 104 L178 92 L162 42 L132 28 Q100 38 68 28 Z";
    const body = view === "back" ? back : front;
    let layer = "";
    if (pat === "stripes") for (let x = 22; x < 178; x += 22) layer += `<rect x="${x}" y="20" width="11" height="172" fill="${alt}"/>`;
    else if (pat === "sleeves") layer = `<rect x="0" y="20" width="54" height="172" fill="${alt}"/><rect x="146" y="20" width="60" height="172" fill="${alt}"/>`;
    else if (pat === "band") layer = `<rect x="88" y="20" width="24" height="172" fill="${alt}"/>`;
    const vb = view === "detail" ? "56 20 90 76" : view === "fabric" ? "66 112 52 44" : "0 0 200 210";
    let art = "";
    if (view === "back") {
      const name = (o.name || "").toUpperCase(), num = o.num != null && o.num !== "" ? String(o.num) : p.num;
      const fs = name.length <= 8 ? 12 : name.length <= 11 ? 9.5 : 7.5;
      art += `<path d="M68 28 Q100 38 132 28 L132 34 Q100 46 68 34Z" fill="${t}"/>`;
      if (name) art += `<text x="100" y="78" text-anchor="middle" font-family="Anton,Arial Narrow,sans-serif" font-size="${fs}" letter-spacing="1.4" fill="${ink}" stroke="${edge}" stroke-width=".35" paint-order="stroke">${esc(name)}</text>`;
      art += `<text x="100" y="146" text-anchor="middle" font-family="Anton,Arial Narrow,sans-serif" font-size="64" fill="${ink}" stroke="${edge}" stroke-width=".8" paint-order="stroke">${esc(num)}</text>`;
    } else {
      art += `<path d="M68 28 Q100 52 132 28 Q100 66 68 28Z" fill="${t}"/>`;
      art += `<circle cx="84" cy="66" r="7.5" fill="none" stroke="${t}" stroke-width="2.2"/><circle cx="84" cy="66" r="3" fill="${t}"/>`;
      art += `<path d="M112 63c4 0 7 1.5 9 4" fill="none" stroke="${t}" stroke-width="2.2" stroke-linecap="round"/>`;
      art += `<rect x="82" y="92" width="36" height="5" rx="2" fill="${t}" opacity=".55"/>`;
    }
    art += `<path d="M22 92 L54 104" stroke="${t}" stroke-width="6"/><path d="M178 92 L146 104" stroke="${t}" stroke-width="6"/><rect x="54" y="176" width="92" height="6" fill="${t}" opacity=".9"/>`;
    const label = `${p.club} jersey, ${view} view`;
    return `<svg class="kit" viewBox="${vb}" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg">
<defs><clipPath id="${id}c"><path d="${body}"/></clipPath><pattern id="${id}m" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="#000" opacity=".16"/></pattern></defs>
<g clip-path="url(#${id}c)"><rect x="0" y="0" width="200" height="210" fill="${c}"/>${layer}<rect x="0" y="0" width="200" height="210" fill="url(#${id}m)"/></g>
<path d="${body}" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="2.4" stroke-linejoin="round"/>${art}</svg>`;
  };

  /* ---------- cart, totals, wishlist ---------- */
  Z.cartKey = (l) => [l.pid, l.size, l.version, l.name || "", l.num || ""].join("|");
  Z.addLine = (line) => {
    const k = Z.cartKey(line), ex = S.cart.find((l) => Z.cartKey(l) === k);
    if (ex) ex.qty = Math.min(C.MAX_QTY, ex.qty + line.qty); else S.cart.push(Object.assign({}, line));
    Z.save(); Z.syncBadges();
  };
  Z.lines = () => S.cart.map((l, i) => {
    const p = Z.byId(l.pid); if (!p) return null;
    const u = Z.unit(p, l.size, l.version), fee = l.name || l.num ? C.PRINT_FEE : 0;
    const now = u.now + fee;
    return Object.assign({}, l, { i, p, now, was: u.was ? u.was + fee : 0, total: now * l.qty, saving: u.was ? (u.was - u.now) * l.qty : 0 });
  }).filter(Boolean);
  Z.checkCoupon = (code, sub) => {
    const c = Z.COUPONS[String(code || "").trim().toUpperCase()];
    if (!c) return { ok: false, msg: "That code isn’t valid. Check the spelling and try again." };
    const key = String(code).trim().toUpperCase();
    if (sub < c.min) return { ok: false, msg: `Add ${BD(c.min - sub)} more to use ${key}.`, code: key, c };
    return { ok: true, code: key, c, amount: Math.min(sub, c.type === "pct" ? Math.round((sub * c.value) / 100) : c.value) };
  };
  Z.totals = (zone) => {
    const ls = Z.lines(), z = zone || S.zone;
    const sub = ls.reduce((a, l) => a + l.total, 0), saving = ls.reduce((a, l) => a + l.saving, 0), count = ls.reduce((a, l) => a + l.qty, 0);
    let discount = 0, coupon = null, couponMsg = null;
    if (S.coupon) { const r = Z.checkCoupon(S.coupon, sub); if (r.ok) { discount = r.amount; coupon = { code: r.code, label: r.c.label }; } else couponMsg = r.msg; }
    const ship = ls.length ? C.SHIP[z] : 0;
    return { ls, sub, saving, count, discount, coupon, couponMsg, zone: z, ship, total: Math.max(0, sub - discount) + ship };
  };
  Z.toggleWish = (id) => {
    id = +id; const i = S.wish.indexOf(id);
    if (i >= 0) S.wish.splice(i, 1); else S.wish.push(id);
    Z.save(); Z.syncBadges(); return i < 0;
  };
  Z.pushRecent = (id) => { S.recent = [id].concat(S.recent.filter((x) => x !== id)).slice(0, 8); Z.save(); };

  /* ---------- i18n (English / Bengali, whole site except client reviews) ---------- */
  const LKEY = "zts_lang";
  let lang;
  try { lang = localStorage.getItem(LKEY) === "bn" ? "bn" : "en"; } catch (e) { lang = "en"; }
  Z.lang = () => lang;
  const DICT = {
    en: {
      "Shop all": "Shop all", "Club jerseys": "Club jerseys", "World Cup 2026": "World Cup 2026",
      "National teams": "National teams", "Retro": "Retro", "New arrivals": "New arrivals", "Sale": "Sale",
      "Track order": "Track order", "Search jerseys, clubs, national teams": "Search jerseys, clubs, national teams",
      "Open menu": "Open menu", "Log in": "Log in", "My account": "My account", "Wishlist": "Wishlist", "Open cart": "Open cart",
      "ZeroTwoShop home": "ZeroTwoShop home", "Home": "Home", "Log in or register": "Log in or register", "Contact us": "Contact us", "Log out": "Log out",
      "Recently viewed": "Recently viewed", "You may also like": "You may also like", "View all": "View all",
    },
    bn: {
      "Shop all": "সব কিনুন", "Club jerseys": "ক্লাব জার্সি", "World Cup 2026": "ওয়ার্ল্ড কাপ ২০২৬",
      "National teams": "জাতীয় দল", "Retro": "রেট্রো", "New arrivals": "নতুন কালেকশন", "Sale": "সেল",
      "Track order": "অর্ডার ট্র্যাক", "Search jerseys, clubs, national teams": "জার্সি, ক্লাব, দল খুঁজুন",
      "Open menu": "মেনু খুলুন", "Log in": "লগ ইন", "My account": "আমার অ্যাকাউন্ট", "Wishlist": "উইশলিস্ট", "Open cart": "কার্ট খুলুন",
      "ZeroTwoShop home": "জিরোটুশপ হোম", "Home": "হোম", "Log in or register": "লগ ইন বা রেজিস্টার", "Contact us": "যোগাযোগ", "Log out": "লগ আউট",
      "Recently viewed": "সদ্য দেখেছেন", "You may also like": "আপনার পছন্দ হতে পারে", "View all": "সব দেখুন",
    },
  };
  if (window.ZTS_I18N_RAW) Object.assign(DICT.bn, window.ZTS_I18N_RAW);
  /* late-loaded scripts (i18n.js) can merge more keys into the dictionary */
  Z.addDict = (map) => { Object.assign(DICT.bn, map); };
  Z.t = (s) => (DICT[lang] || DICT.en)[s] || s;
  Z.setLang = (l) => {
    lang = l === "bn" ? "bn" : "en";
    try { localStorage.setItem(LKEY, lang); } catch (e) {}
    applyCatalogue();
    document.documentElement.setAttribute("lang", lang);
    Z.renderChrome(); Z.render();
    translateStatic();
  };
  Z.toggleLang = () => Z.setLang(lang === "en" ? "bn" : "en");

  /* Product catalogue swap (names/clubs/colours/leagues). Reviews are never touched. */
  function applyCatalogue() {
    const I = Z.i18n, P = Z.PRODUCTS; if (!I || !P) return;
    if (!P[0].nameEn) P.forEach((p) => { p.nameEn = p.name; p.clubEn = p.club; p.colourEn = p.colour; });
    const bn = lang === "bn";
    P.forEach((p) => {
      const tr = bn ? I.PROD[p.id] : null;
      p.name = tr ? tr[1] : p.nameEn;
      p.club = tr ? tr[0] : p.clubEn;
      p.colour = tr ? tr[2] : p.colourEn;
      p.league = p.cat === "Club" ? ((Z.LEAGUE_OF[p.clubEn] || "More clubs")) : "National";
    });
  }

  /* Translate static HTML (index.html shell + any hard-coded strings) after each render. */
  function trText(el) {
    if (el && el.children.length === 0 && el.textContent && el.textContent.trim()) {
      const o = Z.t(el.textContent); if (o !== el.textContent) el.textContent = o;
    }
  }
  function translateStatic(root) {
    if (lang !== "bn") return;
    root = root || document.body;
    const skip = root.closest ? root.closest(".review") : null;
    if (skip) return;
    Z.$$("h1,h2,h3,h4,p,li,td,th,figcaption,summary,label,a,button,span,b,strong,small,caption", root).forEach((el) => { if (!el.closest(".review")) trText(el); });
    Z.$$("[placeholder]", root).forEach((el) => { el.placeholder = Z.t(el.placeholder); });
    Z.$$("[aria-label]", root).forEach((el) => { el.setAttribute("aria-label", Z.t(el.getAttribute("aria-label"))); });
    Z.$$("[title]", root).forEach((el) => { el.setAttribute("title", Z.t(el.getAttribute("title"))); });
  }
  Z.translateStatic = translateStatic;
  if (lang !== "en") {
    applyCatalogue();
    document.documentElement.setAttribute("lang", lang);
    Z.bootLang = () => { applyCatalogue(); Z.renderChrome(); Z.render(); translateStatic(); };
  }
  Z.syncBadges = () => {
    const set = (sel, n) => Z.$$(sel).forEach((el) => { el.textContent = n; el.hidden = !n; });
    set("[data-cart-count]", S.cart.reduce((a, l) => a + l.qty, 0));
    set("[data-wish-count]", S.wish.length);
  };

  /* ---------- product card ---------- */
  Z.card = (p, o) => {
    o = o || {}; const r = Z.rating(p), on = S.wish.includes(p.id), nm = Z.short(p);
    const b = Z.badges(p).map((x) => `<span class="badge badge-${x[0]}">${esc(x[1])}</span>`).join("");
    const stock = p.stock === "out" ? '<p class="stock out">Sold out</p>' : p.stock === "low" ? '<p class="stock low">Low stock — order soon</p>' : '<p class="stock">In stock</p>';
    return `<article class="pcard${p.stock === "out" ? " is-out" : ""}">
<div class="pcard-media"><div class="badges">${b}</div>
<button type="button" class="wish${on ? " on" : ""}" data-action="wish" data-id="${p.id}" data-wish="${p.id}" aria-pressed="${on}" aria-label="${on ? "Remove from" : "Add to"} wishlist: ${esc(nm)}">${icon("heart", 20)}</button>
${Z.kit(p, "front")}</div>
<div class="pcard-body"><p class="pcard-club">${esc(p.club)}</p>
<h3 class="pcard-name"><a class="pcard-link" href="#/product/${p.id}">${esc(nm)}</a></h3>
<p class="pcard-rate">${Z.stars(r.avg)} <span>(${r.n})</span></p>
<p class="price"><span class="now">${BD(p.price)}</span>${p.was ? `<span class="was">${BD(p.was)}</span><span class="save">Save ${Z.offPct(p)}%</span>` : ""}</p>
${stock}${o.shop ? `<span class="btn btn-outline btn-sm btn-block pcard-cta" aria-hidden="true">Select options</span>` : ""}</div></article>`;
  };
  Z.skeletonCards = (n) => Array.from({ length: n }, () => `<div class="pcard skel" aria-hidden="true"><div class="pcard-media"></div><div class="pcard-body"><i></i><i></i><i class="w60"></i></div></div>`).join("");

  /* ---------- forms ---------- */
  Z.V = {
    phone: (v) => /^(?:\+?88)?01[3-9]\d{8}$/.test(String(v).replace(/[\s-]/g, "")),
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
  };
  Z.normPhone = (v) => String(v).replace(/[\s-]/g, "").replace(/^\+?88/, "");
  Z.field = (o) => {
    const id = o.id, v = o.value == null ? "" : o.value, req = o.required !== false;
    const desc = [o.hint ? id + "-h" : "", id + "-e"].filter(Boolean).join(" ");
    const common = `id="${id}" name="${o.name || id}" ${req ? "required" : ""} aria-describedby="${desc}" ${o.error ? 'aria-invalid="true"' : ""} ${o.attrs || ""}`;
    let ctl;
    if (o.type === "select") ctl = `<select ${common}>${(o.options || []).map((x) => `<option value="${esc(x.v)}"${String(x.v) === String(v) ? " selected" : ""}>${esc(x.l)}</option>`).join("")}</select>`;
    else if (o.type === "textarea") ctl = `<textarea ${common} rows="${o.rows || 3}">${esc(v)}</textarea>`;
    else ctl = `<input ${common} type="${o.type || "text"}" value="${esc(v)}" ${o.ac ? `autocomplete="${o.ac}"` : ""} ${o.inputmode ? `inputmode="${o.inputmode}"` : ""} ${o.ph ? `placeholder="${esc(o.ph)}"` : ""}>`;
    return `<div class="field${o.error ? " has-error" : ""}" data-field="${o.name || id}"><label for="${id}">${o.label}${req ? "" : ' <span class="opt">(optional)</span>'}</label>${ctl}${o.hint ? `<p class="hint" id="${id}-h">${o.hint}</p>` : ""}<p class="err" id="${id}-e" role="alert">${o.error ? esc(o.error) : ""}</p></div>`;
  };
  /* Apply {fieldName: message} onto a form's .field wrappers, focus the first invalid one. */
  Z.showErrors = (form, errs) => {
    let first = null;
    Z.$$(".field", form).forEach((f) => {
      const m = errs[f.dataset.field], e = Z.$(".err", f), ctl = Z.$("input,select,textarea", f);
      f.classList.toggle("has-error", !!m); if (e) e.textContent = m || "";
      if (ctl) { if (m) { ctl.setAttribute("aria-invalid", "true"); first = first || ctl; } else ctl.removeAttribute("aria-invalid"); }
    });
    if (first) first.focus();
    return !first;
  };
  Z.formData = (form) => { const o = {}; new FormData(form).forEach((v, k) => (o[k] = typeof v === "string" ? v.trim() : v)); return o; };
  Z.busy = (btn, on, label) => {
    if (!btn) return; if (on) { btn.dataset.label = btn.innerHTML; btn.disabled = true; btn.classList.add("loading"); btn.innerHTML = `<span class="spin" aria-hidden="true"></span><span>${label || "Please wait…"}</span>`; }
    else { btn.disabled = false; btn.classList.remove("loading"); if (btn.dataset.label) btn.innerHTML = btn.dataset.label; }
  };

  /* ---------- toast, modal, drawers ---------- */
  let toastT;
  Z.toast = (msg, type) => {
    const t = $("#toast"); if (!t) return;
    t.className = "toast show" + (type ? " " + type : ""); t.textContent = msg;
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 3200);
  };
  let modalPrev = null, modalKey = null;
  Z.closeModal = () => {
    const r = $("#modalRoot"); if (!r || !r.firstChild) return;
    r.innerHTML = ""; document.body.classList.remove("lock");
    if (modalKey) document.removeEventListener("keydown", modalKey);
    modalKey = null; if (modalPrev && modalPrev.focus) modalPrev.focus();
  };
  Z.modal = (o) => {
    Z.closeModal(); modalPrev = document.activeElement;
    $("#modalRoot").innerHTML = `<div class="modal-back" data-modal-close></div><div class="modal ${o.size || ""}" role="dialog" aria-modal="true" aria-labelledby="mTitle"><header class="modal-head"><h2 id="mTitle">${esc(o.title)}</h2>${o.noClose ? "" : `<button type="button" class="icon-btn" data-modal-close aria-label="Close dialog">${icon("close")}</button>`}</header><div class="modal-body">${o.html}</div></div>`;
    document.body.classList.add("lock");
    const m = $(".modal", $("#modalRoot")), foc = () => Z.$$('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])', m);
    modalKey = (e) => {
      if (e.key === "Escape" && !o.noClose) { Z.closeModal(); return; }
      if (e.key === "Tab") { const f = foc(); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    };
    document.addEventListener("keydown", modalKey);
    const f = foc(); (Z.$("[autofocus]", m) || f[0] || m).focus();
    return m;
  };
  Z.openDrawer = (id) => {
    Z.closeDrawers(); const d = $("#" + id); if (!d) return;
    d.classList.add("open"); d.setAttribute("aria-hidden", "false"); $("#scrim").classList.add("open"); document.body.classList.add("lock");
    const f = Z.$("button,a[href],input", d); if (f) f.focus();
  };
  Z.closeDrawers = () => {
    Z.$$(".drawer.open").forEach((d) => { d.classList.remove("open"); d.setAttribute("aria-hidden", "true"); });
    $("#scrim").classList.remove("open"); if (!$("#modalRoot").firstChild) document.body.classList.remove("lock");
    Z.$$(".sheet-open").forEach((x) => x.classList.remove("sheet-open"));
  };

  /* ---------- orders (simulated) ---------- */
  Z.STEPS = [
    { t: "Order placed", d: "We received your order." },
    { t: "Order confirmed", d: "Your order details are checked." },
    { t: "Processing", d: "Your jersey is quality checked, packed and printed if you added a name and number." },
    { t: "Shipped", d: "Handed to the courier for delivery." },
    { t: "Out for delivery", d: "The courier is on the way. Keep your phone reachable." },
    { t: "Delivered", d: "Delivered. Thank you for shopping with ZeroTwoShop." },
  ];
  const OFFSETS = { dhaka: [0, 2, 8, 20, 30, 36], outside: [0, 2, 10, 26, 54, 66] };
  Z.stepTime = (o, i) => new Date(+new Date(o.placedAt) + OFFSETS[o.zone || "dhaka"][i] * 3600e3);
  Z.statusOf = (o) => (S.progress[o.id] != null ? S.progress[o.id] : o.status);
  Z.tracking = (o) => "ZT" + o.id.replace(/\D/g, "") + "BD";
  Z.makeItems = (list) => list.map((l) => { const p = Z.byId(l.pid), u = Z.unit(p, l.size, l.version); return { pid: l.pid, size: l.size, version: l.version, qty: l.qty, name: l.name || "", num: l.num || "", now: u.now, was: u.was }; });
  const seedAddr = () => [
    { id: "a1", uid: "demo", label: "Home", name: "Rahim Uddin", phone: "01700000000", division: "Dhaka", district: "Dhaka", area: "Mirpur 10", street: "House 12, Road 5", isDefault: true },
    { id: "a2", uid: "demo", label: "Office", name: "Rahim Uddin", phone: "01700000000", division: "Dhaka", district: "Dhaka", area: "Motijheel", street: "Level 4, ABC Tower", isDefault: false },
  ];
  Z.seedOrders = () => {
    const mk = (id, at, status, items, extra) => {
      const its = Z.makeItems(items), sub = its.reduce((a, i) => a + i.now * i.qty, 0);
      return Object.assign({ id, uid: "demo", seed: true, placedAt: at, status, zone: "dhaka", items: its, sub, discount: 0, coupon: null, ship: 80, total: sub + 80, address: { name: "Rahim Uddin", phone: "01700000000", email: "rahim@example.com", division: "Dhaka", district: "Dhaka", area: "Mirpur 10", street: "House 12, Road 5", note: "" }, payment: { method: "cod", paid: status === 5 } }, extra || {});
    };
    return [
      mk("ZTS-1047", "2026-12-18T14:40:00+06:00", 3, [{ pid: 6, size: "M", version: "player", qty: 1, name: "MESSI", num: "10" }]),
      mk("ZTS-1041", "2026-12-12T11:20:00+06:00", 5, [{ pid: 2, size: "XXL", version: "player", qty: 1, name: "BELLINGHAM", num: "5" }]),
      mk("ZTS-1036", "2026-11-28T16:05:00+06:00", 5, [{ pid: 5, size: "L", version: "player", qty: 1, name: "", num: "" }]),
    ];
  };
  Z.allOrders = () => S.orders.concat(Z.seedOrders());
  Z.getOrder = (id) => { const k = String(id || "").trim().toLowerCase(); return k ? Z.allOrders().find((o) => o.id.toLowerCase() === k || Z.tracking(o).toLowerCase() === k) : null; };
  Z.myOrders = () => (S.user ? S.orders.filter((o) => o.uid === S.user.id).concat(S.user.demo ? Z.seedOrders() : []) : []);
  Z.newOrderId = () => { let id; do { id = "ZTS-" + (10500 + Math.floor(Math.random() * 89000)); } while (Z.getOrder(id)); return id; };
  Z.myAddresses = () => (S.user ? S.addresses.filter((a) => a.uid === S.user.id) : []);
  Z.signIn = (user) => {
    S.user = user;
    if (user.demo && !S.addresses.some((a) => a.uid === "demo")) S.addresses = S.addresses.concat(seedAddr());
    Z.save(); Z.syncBadges(); Z.renderChrome && Z.renderChrome();
  };
  Z.signOut = () => { S.user = null; Z.save(); Z.renderChrome && Z.renderChrome(); };

  /* ---------- actions registry + delegated events ---------- */
  Z.actions = {}; Z.forms = {}; Z.inputs = {};
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-modal-close]")) { Z.closeModal(); return; }
    const t = e.target.closest("[data-action]");
    if (t) { const fn = Z.actions[t.dataset.action]; if (fn) { if (t.tagName === "A" && !t.getAttribute("href")) e.preventDefault(); fn(t, e); } }
  });
  document.addEventListener("submit", (e) => { const f = e.target.closest("[data-form]"); if (f && Z.forms[f.dataset.form]) { e.preventDefault(); Z.forms[f.dataset.form](f, e); } });
  document.addEventListener("input", (e) => { const t = e.target.closest("[data-input]"); if (t && Z.inputs[t.dataset.input]) Z.inputs[t.dataset.input](t, e); });
  document.addEventListener("change", (e) => { const t = e.target.closest("[data-change]"); if (t && Z.inputs[t.dataset.change]) Z.inputs[t.dataset.change](t, e); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") Z.closeDrawers(); });

  Z.actions.wish = (el, e) => {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    const id = +el.dataset.id, on = Z.toggleWish(id), p = Z.byId(id);
    Z.$$(`[data-wish="${id}"]`).forEach((b) => { b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    Z.toast(on ? `Saved to wishlist: ${Z.short(p)}` : "Removed from wishlist");
    if (Z.currentRoute === "wishlist") Z.render(true, true);
  };

  /* ---------- router ---------- */
  const routes = []; Z.routes = {};
  Z.route = (pattern, handler) => {
    const keys = []; const re = new RegExp("^" + pattern.replace(/:([a-z]+)/g, (m, k) => { keys.push(k); return "([^/]+)"; }) + "$");
    routes.push({ re, keys, handler });
  };
  Z.parse = () => {
    const h = location.hash.slice(1) || "/"; const i = h.indexOf("?");
    let path = i < 0 ? h : h.slice(0, i); const q = {};
    new URLSearchParams(i < 0 ? "" : h.slice(i + 1)).forEach((v, k) => (q[k] = v));
    path = "/" + path.replace(/^\/+|\/+$/g, ""); return { path, q };
  };
  Z.go = (path) => { if (location.hash === "#" + path) Z.render(); else location.hash = "#" + path; };
  Z.render = (keepScroll, soft) => {
    const { path, q } = Z.parse(); let res = null;
    for (const r of routes) {
      const m = r.re.exec(path); if (!m) continue;
      const params = {}; r.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1])));
      res = r.handler({ params, q, path }); break;
    }
    if (!res) res = Z.notFound();
    if (res.redirect) { Z.go(res.redirect); return; }
    Z.currentRoute = res.nav || ""; if (!soft) { Z.closeDrawers(); Z.closeModal(); }
    const app = $("#app"); app.innerHTML = res.html; document.title = (res.title ? res.title + " · " : "") + "ZeroTwoShop";
    Z.$$("[data-nav]").forEach((a) => a.classList.toggle("on", a.dataset.nav === res.nav));
    if (res.mount) res.mount(app);
    translateStatic(app);
    if (!keepScroll) { window.scrollTo(0, 0); const h = Z.$("h1", app); if (h) { h.setAttribute("tabindex", "-1"); try { h.focus({ preventScroll: true }); } catch (e) {} } }
    Z.syncBadges();
  };
  window.addEventListener("hashchange", () => Z.render());

  Z.notFound = () => ({
    title: "Page not found", nav: "",
    html: `<section class="wrap notfound"><p class="nf-code" aria-hidden="true">404</p><h1 class="display h-lg">This page is offside</h1><p class="lead">The page you are looking for has moved or never existed. Check the address, or head back to the shop.</p><p class="row-gap center"><a class="btn btn-accent" href="#/">Back to home</a><a class="btn btn-outline" href="#/shop">Shop jerseys</a></p></section>`,
  });
})();
