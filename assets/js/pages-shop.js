/* ZeroTwoShop — home, shop / search, product detail */
(function () {
  "use strict";
  const Z = window.ZTS, S = Z.S, C = Z.CONFIG, { $, $$, esc, BD, icon } = Z;
  const FEATURED = [1, 6, 4, 5];
  let heroIdx = 0;

  const head = (title, href, link) => `<div class="sec-head"><h2 class="display h-md">${title}</h2>${href ? `<a class="more" href="${href}">${link || "View all"} ${icon("chevron", 16)}</a>` : ""}</div>`;
  const grid = (list, o) => `<div class="grid">${list.map((p) => Z.card(p, o)).join("")}</div>`;
  const byFresh = () => Z.PRODUCTS.slice().sort((a, b) => a.fresh - b.fresh);

  /* ================= HOME ================= */
  Z.route("/", () => {
    const p0 = Z.byId(FEATURED[heroIdx]);
    const best = Z.PRODUCTS.filter((p) => p.stock !== "out").sort((a, b) => b.sales - a.sales).slice(0, 4);
    const fresh = byFresh().filter((p) => p.stock !== "out").slice(0, 4);
    const recent = S.recent.map(Z.byId).filter(Boolean);
    let reco = [], recoTitle = "Fan favourites";
    if (recent.length) {
      const seed = recent[0]; recoTitle = "Picked for you";
      reco = Z.PRODUCTS.filter((p) => p.id !== seed.id && p.stock !== "out" && (p.club === seed.club || p.cat === seed.cat)).slice(0, 4);
    }
    if (reco.length < 4) reco = Z.PRODUCTS.filter((p) => p.stock !== "out").sort((a, b) => Z.rating(b).avg - Z.rating(a).avg || b.sales - a.sales).slice(0, 4);
    const cats = [
      { t: "Club jerseys", href: "#/shop?cat=Club", n: Z.PRODUCTS.filter((p) => p.cat === "Club").length, p: Z.byId(1) },
      { t: "World Cup 2026", href: "#/shop?wc=1", n: Z.PRODUCTS.filter((p) => p.wc).length, p: Z.byId(27) },
      { t: "National teams", href: "#/shop?cat=National", n: Z.PRODUCTS.filter((p) => p.cat === "National").length, p: Z.byId(5) },
      { t: "Retro classics", href: "#/shop?cat=Retro", n: Z.PRODUCTS.filter((p) => p.retro).length, p: Z.byId(7) },
      { t: "Sale", href: "#/shop?sale=1", n: Z.PRODUCTS.filter((p) => p.was).length, p: Z.byId(3), sale: true },
    ];
    const wcList = Z.PRODUCTS.filter((p) => p.wc && p.stock !== "out").sort((a, b) => b.sales - a.sales).slice(0, 4);
    const rs = Z.REVIEWS.slice(0, 3);
    const html = `
<section class="hero on-dark" aria-labelledby="heroTitle"><div class="wrap hero-grid">
  <div class="hero-copy">
    <p class="hero-note">2026/27 season · player version · imported</p>
    <h1 class="display hero-title" id="heroTitle">Wear<br>your game.</h1>
    <p class="lead">Premium football jerseys from the world’s biggest clubs and national teams. Cash on delivery across Bangladesh, and you can check your parcel before you pay.</p>
    <form class="customizer" data-form="heroCustom" novalidate>
      <p class="cust-title">Try your name on the kit</p>
      <div class="cust-row">
        <div class="field"><label for="hName">Name on back</label><input id="hName" maxlength="14" autocomplete="off" placeholder="e.g. RAHIM"></div>
        <div class="field num"><label for="hNum">Number</label><input id="hNum" maxlength="2" inputmode="numeric" autocomplete="off" placeholder="${p0.num}"></div>
        <button class="btn btn-accent">Customize this kit</button>
      </div>
    </form>
    <p class="hero-links"><a class="btn btn-ghost-light" href="#/shop">Shop all jerseys</a><a class="btn btn-link-light" href="#/shop?sort=new">See new arrivals</a></p>
  </div>
  <div class="hero-stage">
    <span class="big-num" id="heroBig" aria-hidden="true">${p0.num}</span>
    <div class="hero-kit" id="heroKit">${Z.kit(p0, "back", {})}</div>
    <div class="kitpick" role="radiogroup" aria-label="Choose a kit">${FEATURED.map((id, i) => { const p = Z.byId(id); return `<button type="button" role="radio" aria-checked="${i === heroIdx}" class="${i === heroIdx ? "on" : ""}" style="--c:${p.kit};--t:${p.alt || p.trim}" aria-label="${esc(Z.short(p))}" data-i="${i}"></button>`; }).join("")}</div>
    <p class="stage-cap" id="heroCap">${esc(Z.short(p0))} · ${BD(p0.price)} · <a href="#/product/${p0.id}">View jersey</a></p>
  </div>
</div></section>

<section class="trust-strip" aria-label="Why shop with us"><div class="wrap trust-grid">
  <div>${icon("cash", 26)}<p><b>Cash on delivery</b><span>Pay when your jersey arrives</span></p></div>
  <div>${icon("truck", 26)}<p><b>Fast delivery</b><span>Inside Dhaka ৳80 · Outside ৳150</span></p></div>
  <div>${icon("eye", 26)}<p><b>Check before you pay</b><span>Open the parcel with the courier</span></p></div>
  <div>${icon("shield", 26)}<p><b>Quality checked</b><span>Player-version spec, imported</span></p></div>
</div></section>

<section class="sec"><div class="wrap">${head("Shop by category")}
  <div class="catgrid">${cats.map((c) => `<a class="cat${c.sale ? " cat-sale" : ""}" href="${c.href}"><span class="cat-art">${Z.kit(c.p, "front")}</span><span class="cat-txt"><b>${c.t}</b><small>${c.n} styles</small></span></a>`).join("")}</div>
</div></section>

<section class="sec sec-white"><div class="wrap">${head("World Cup 2026 jerseys", "#/shop?wc=1")}${grid(wcList)}</div></section>

<section class="sec"><div class="wrap">${head("Best sellers", "#/shop?sort=best")}${grid(best)}</div></section>

<section class="offer on-dark"><div class="wrap offer-grid">
  <div><h2 class="display h-lg">The 2026/27<br>player editions</h2>
  <p class="lead">Match-spec fabric, heat-sealed crests, imported finish. Sale pricing is on now, in sizes S to XXXL while stock lasts.</p>
  <p class="row-gap"><a class="btn btn-accent" href="#/shop?sale=1">Shop the sale</a><span class="offer-code">Code <b>ZERO10</b> takes 10% off at checkout</span></p></div>
  <div class="offer-art" aria-hidden="true">${Z.kit({ club: "Offer", kit: "#f5f5f5", trim: "#e63946", pattern: "solid", num: "10" }, "front")}</div>
</div></section>

<section class="sec"><div class="wrap">${head("New arrivals", "#/shop?sort=new")}${grid(fresh)}</div></section>

<section class="sec sec-white"><div class="wrap">${head(recoTitle)}${grid(reco)}</div></section>

<section class="sec"><div class="wrap">
  <h2 class="display h-md">How cash on delivery works</h2>
  <ol class="steps3">
    <li><span class="n">1</span><div><h3>Place your order</h3><p>Pick your size, add a name and number if you like, and choose Cash on Delivery. No online payment.</p></div></li>
    <li><span class="n">2</span><div><h3>We dispatch within 24 hours</h3><p>Inside Dhaka takes 1–2 working days. Outside Dhaka takes 2–4 working days.</p></div></li>
    <li><span class="n">3</span><div><h3>Check, then pay</h3><p>Open the parcel in front of the courier. If it is right, pay in cash at your door.</p></div></li>
  </ol>
</div></section>

<section class="sec sec-white"><div class="wrap">
  <div class="sec-head"><h2 class="display h-md">What fans say</h2><p class="rate-sum">${Z.stars(4.7)} <b>4.7</b> from verified orders</p></div>
  <div class="reviews">${rs.map((r) => `<figure class="review"><div>${Z.stars(r.r)}</div><blockquote>${esc(r.t)}</blockquote><figcaption><b>${esc(r.n)}</b>, ${esc(r.city)} <span class="verified">${icon("check", 14)} Verified order</span></figcaption></figure>`).join("")}</div>
</div></section>

<section class="news on-dark"><div class="wrap news-in">
  <h2 class="display h-lg">10% off your first order</h2>
  <p class="lead">Early access to drops, restocks and members-only sales. No spam.</p>
  <form class="news-form" data-form="newsletter" novalidate>
    <div class="field"><label for="nlEmail" class="sr-only">Email address</label><input id="nlEmail" name="email" type="email" autocomplete="email" placeholder="Your email address" aria-describedby="nlEmail-e"><p class="err" id="nlEmail-e" role="alert"></p></div>
    <button class="btn btn-accent">Subscribe</button>
  </form>
  <p class="news-ok" id="newsOk" hidden>${icon("check", 18)} You’re in. Use code <b>ZERO10</b> at checkout.</p>
</div></section>`;
    return { title: "Premium football jerseys in Bangladesh", nav: "home", html, mount: mountHome };
  });

  function heroDraw(app) {
    const p = Z.byId(FEATURED[heroIdx]), n = $("#hName", app).value, k = $("#hNum", app).value;
    $("#heroKit", app).innerHTML = Z.kit(p, "back", { name: n, num: k });
    $("#heroBig", app).textContent = k || p.num; $("#hNum", app).placeholder = p.num;
    $("#heroCap", app).innerHTML = `${esc(Z.short(p))} · ${BD(p.price)} · <a href="#/product/${p.id}">View jersey</a>`;
    $$(".kitpick button", app).forEach((b, i) => { b.classList.toggle("on", i === heroIdx); b.setAttribute("aria-checked", i === heroIdx); });
  }
  function mountHome(app) {
    const name = $("#hName", app), num = $("#hNum", app);
    name.addEventListener("input", () => { name.value = name.value.toUpperCase().replace(/[^A-Z .'\-]/g, ""); heroDraw(app); });
    num.addEventListener("input", () => { num.value = num.value.replace(/\D/g, "").slice(0, 2); heroDraw(app); });
    $$(".kitpick button", app).forEach((b) => b.addEventListener("click", () => { heroIdx = +b.dataset.i; heroDraw(app); }));
  }
  Z.forms.heroCustom = (f) => {
    const p = Z.byId(FEATURED[heroIdx]);
    try { sessionStorage.setItem("zts_prefill", JSON.stringify({ pid: p.id, name: $("#hName", f).value, num: $("#hNum", f).value })); } catch (e) {}
    Z.go("/product/" + p.id);
  };
  Z.forms.newsletter = (f) => {
    const v = $("#nlEmail", f).value.trim();
    if (!Z.V.email(v)) { Z.showErrors(f, { email: "Enter a valid email address, like name@example.com." }); return; }
    Z.showErrors(f, {}); S.subscribed = true; Z.save(); f.hidden = true; $("#newsOk").hidden = false; Z.toast("Subscribed. Use code ZERO10 at checkout.");
  };

  /* ================= SHOP / SEARCH ================= */
  let SH = null;
  const COLOURS = [["Orange", "#f58220"], ["White", "#f5f5f5"], ["Red", "#e63946"], ["Blue", "#1d4ed8"], ["Sky blue", "#7db8dd"], ["Green", "#177245"], ["Yellow", "#f5c542"], ["Maroon", "#7c1d3f"], ["Navy", "#0b1f4d"]];
  const SORTS = [["feat", "Featured"], ["best", "Best selling"], ["new", "Newest"], ["rated", "Top rated"], ["lo", "Price: low to high"], ["hi", "Price: high to low"]];

  function shopInit(q, mode) {
    SH = { mode, cat: [], team: [], league: [], wc: false, size: [], colour: [], sale: false, isNew: false, stock: false, min: "", max: "", sort: q.sort || "feat", q: (q.q || "").trim(), page: 1 };
    if (q.cat) SH.cat = q.cat.split(","); if (q.team) SH.team = q.team.split(","); if (q.league) SH.league = q.league.split(","); if (q.wc) SH.wc = true; if (q.sale) SH.sale = true; if (q.new) SH.isNew = true;
    if (!SORTS.some((s) => s[0] === SH.sort)) SH.sort = "feat";
  }
  function filtered() {
    const norm = (t) => { let x = String(t).toLowerCase(); (Z.SEARCH_ALIAS || []).forEach((a) => { if (x.includes(a[0])) x = x.split(a[0]).join(a[1]); }); return x.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }, q = norm(SH.q), min = SH.min === "" ? 0 : +SH.min, max = SH.max === "" ? Infinity : +SH.max;
    let list = Z.PRODUCTS.filter((p) => {
      if (SH.cat.length && !SH.cat.some((c) => (c === "Retro" ? p.retro : p.cat === c))) return false;
      if (SH.team.length && !SH.team.includes(p.club)) return false;
      if (SH.league.length && !SH.league.includes(p.league)) return false;
      if (SH.wc && !p.wc) return false;
      if (SH.size.length && !SH.size.some((s) => Z.hasSize(p, s))) return false;
      if (SH.colour.length && !SH.colour.includes(p.colour)) return false;
      if (SH.sale && !p.was) return false;
      if (SH.isNew && !p.isNew) return false;
      if (SH.stock && p.stock === "out") return false;
      if (p.price < min || p.price > max) return false;
      if (q && !q.split(/\s+/).every((w) => norm(p.name + " " + p.nameEn + " " + p.club + " " + p.clubEn + " " + p.cat + " " + p.league + " " + (p.retro ? "retro" : "") + (p.wc ? " world cup 2026 worldcup" : "") + " " + p.colour).includes(w))) return false;
      return true;
    });
    const s = SH.sort;
    if (s === "lo") list.sort((a, b) => a.price - b.price); else if (s === "hi") list.sort((a, b) => b.price - a.price);
    else if (s === "new") list.sort((a, b) => a.fresh - b.fresh); else if (s === "best") list.sort((a, b) => b.sales - a.sales);
    else if (s === "rated") list.sort((a, b) => Z.rating(b).avg - Z.rating(a).avg || b.sales - a.sales);
    return list;
  }
  const chk = (grp, val, label, on, extra) => `<label class="check"><input type="checkbox" data-f="${grp}" data-change="shopf" value="${esc(val)}"${on ? " checked" : ""}> <span>${label}</span>${extra || ""}</label>`;
  function filtersHTML() {
    const teams = Array.from(new Set(Z.PRODUCTS.map((p) => p.club))).sort();
    const sec = (t, body, open) => `<details class="fsec"${open === false ? "" : " open"}><summary>${t}</summary><div class="fbody">${body}</div></details>`;
    return `<aside class="filters" id="filters" aria-label="Filters"><div class="filters-head"><h2 class="h-sm">Filters</h2><button type="button" class="icon-btn only-m" data-action="closeFilters" aria-label="Close filters">${icon("close")}</button></div>
${sec("Category", chk("cat", "Club", "Club jerseys", SH.cat.includes("Club")) + chk("cat", "National", "National teams", SH.cat.includes("National")) + chk("cat", "Retro", "Retro", SH.cat.includes("Retro")))}
${sec("League", Object.keys(Z.LEAGUES).map((l) => chk("league", l, esc(l), SH.league.includes(l))).join(""))}
${sec("Team", teams.map((t) => chk("team", t, esc(t), SH.team.includes(t))).join(""), SH.team.length > 0)}
${sec("Size", `<div class="size-filter">${Z.SIZES.map((s) => `<label class="pill-check"><input type="checkbox" data-f="size" data-change="shopf" value="${s}"${SH.size.includes(s) ? " checked" : ""}><span>${s}</span></label>`).join("")}</div><p class="hint">XXL and XXXL add ${BD(C.XL_FEE)}.</p>`)}
${sec("Colour", `<div class="swatches">${COLOURS.map((c) => `<label class="swatch"><input type="checkbox" data-f="colour" data-change="shopf" value="${c[0]}"${SH.colour.includes(c[0]) ? " checked" : ""}><span class="dot" style="--c:${c[1]}"></span>${c[0]}</label>`).join("")}</div>`)}
${sec("Price", `<div class="price-range"><div class="field"><label for="fMin">Min (৳)</label><input id="fMin" type="number" min="0" step="50" inputmode="numeric" data-input="shopf" value="${SH.min}" placeholder="0"></div><div class="field"><label for="fMax">Max (৳)</label><input id="fMax" type="number" min="0" step="50" inputmode="numeric" data-input="shopf" value="${SH.max}" placeholder="3000"></div></div><div class="preset"><button type="button" class="chip-btn" data-action="pricePreset" data-min="" data-max="1500">Under ৳1,500</button><button type="button" class="chip-btn" data-action="pricePreset" data-min="1500" data-max="2000">৳1,500–2,000</button><button type="button" class="chip-btn" data-action="pricePreset" data-min="2000" data-max="">Over ৳2,000</button></div>`)}
${sec("Availability &amp; offers", `<label class="check"><input type="checkbox" id="fStock" data-change="shopf"${SH.stock ? " checked" : ""}> <span>In stock only</span></label><label class="check"><input type="checkbox" id="fWc" data-change="shopf"${SH.wc ? " checked" : ""}> <span>World Cup 2026</span></label><label class="check"><input type="checkbox" id="fSale" data-change="shopf"${SH.sale ? " checked" : ""}> <span>On sale</span></label><label class="check"><input type="checkbox" id="fNew" data-change="shopf"${SH.isNew ? " checked" : ""}> <span>New arrivals</span></label>`)}
<div class="filters-foot only-m"><button type="button" class="btn btn-ghost" data-action="clearFilters">Clear all</button><button type="button" class="btn btn-block" data-action="closeFilters" id="showResults">Show results</button></div></aside>`;
  }
  function shopPage(mode) {
    const search = mode === "search";
    const title = search ? (SH.q ? `Results for “${esc(SH.q)}”` : "Search jerseys") : SH.team.length === 1 ? esc(SH.team[0]) + " jerseys" : SH.league.length === 1 && !SH.cat.length ? esc(SH.league[0]) + " jerseys" : SH.wc && !SH.cat.length ? "World Cup 2026 jerseys" : SH.sale && !SH.cat.length ? "Sale" : SH.isNew && !SH.cat.length ? "New arrivals" : SH.cat.length === 1 ? { Club: "Club jerseys", National: "National teams", Retro: "Retro jerseys" }[SH.cat[0]] || "Shop all jerseys" : "Shop all jerseys";
    const crumb = search ? "Search" : title;
    return `<section class="wrap shop">
<nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a><span aria-hidden="true">/</span>${search || title !== "Shop all jerseys" ? `<a href="#/shop">Shop</a><span aria-hidden="true">/</span>` : ""}<span aria-current="page">${esc(crumb.replace(/&quot;/g, '"'))}</span></nav>
<h1 class="display h-lg" id="shopTitle">${title}</h1>
<div class="toolbar"><button type="button" class="btn btn-outline only-m" data-action="openFilters">${icon("filter", 18)} Filters</button><p class="count" id="resultCount" aria-live="polite"></p>
<label class="sort">Sort by <select id="sortSel" data-change="shopf">${SORTS.map((s) => `<option value="${s[0]}"${SH.sort === s[0] ? " selected" : ""}>${s[1]}</option>`).join("")}</select></label></div>
<div class="chips" id="chips"></div>
<div class="shop-layout">${filtersHTML()}
<div class="results"><div class="grid grid-3" id="shopGrid" aria-busy="true">${Z.skeletonCards(6)}</div>
<div id="shopEmpty" class="empty" hidden></div>
<div class="loadmore" id="loadMore" hidden><p id="loadInfo"></p><div class="bar"><i id="loadBar"></i></div><button type="button" class="btn btn-outline" data-action="loadMore">Load more jerseys</button></div></div></div></section>`;
  }
  function chipsHTML() {
    const c = [], add = (k, v, l) => c.push(`<span class="chip">${esc(l)}<button type="button" data-action="dropChip" data-k="${k}" data-v="${esc(v)}" aria-label="Remove filter ${esc(l)}">${icon("close", 14)}</button></span>`);
    SH.cat.forEach((x) => add("cat", x, { Club: "Club jerseys", National: "National teams", Retro: "Retro" }[x] || x)); SH.team.forEach((x) => add("team", x, x)); SH.league.forEach((x) => add("league", x, x));
    SH.size.forEach((x) => add("size", x, "Size " + x)); SH.colour.forEach((x) => add("colour", x, x));
    if (SH.wc) add("wc", "1", "World Cup 2026"); if (SH.sale) add("sale", "1", "On sale"); if (SH.isNew) add("isNew", "1", "New arrivals"); if (SH.stock) add("stock", "1", "In stock");
    if (SH.min !== "" || SH.max !== "") add("price", "", (SH.min !== "" ? BD(+SH.min) : "৳0") + " – " + (SH.max !== "" ? BD(+SH.max) : "any"));
    return c.length ? c.join("") + `<button type="button" class="linklike" data-action="clearFilters">Clear all</button>` : "";
  }
  function shopUpdate() {
    const list = filtered(), n = Math.min(list.length, SH.page * C.PAGE), g = $("#shopGrid"); if (!g) return;
    g.removeAttribute("aria-busy"); g.hidden = !list.length; g.innerHTML = list.slice(0, n).map((p) => Z.card(p, { shop: true })).join("");
    $("#resultCount").textContent = list.length + (list.length === 1 ? " jersey" : " jerseys");
    $("#chips").innerHTML = chipsHTML();
    const lm = $("#loadMore"); lm.hidden = list.length <= n; $("#loadInfo").textContent = `Showing ${n} of ${list.length}`; $("#loadBar").style.width = (list.length ? (n / list.length) * 100 : 0) + "%";
    const em = $("#shopEmpty"); em.hidden = !!list.length;
    if (!list.length) {
      em.innerHTML = SH.mode === "search" && SH.q
        ? `<h2 class="h-md">No results for “${esc(SH.q)}”</h2><p>Check the spelling, or try a team name like “Argentina”. Popular searches:</p><p class="chip-row">${Z.POPULAR_SEARCHES.map((s) => `<a class="chip-link" href="#/search?q=${encodeURIComponent(s)}">${esc(s)}</a>`).join("")}</p>${Z.$$(".chip", $("#chips")).length ? `<button type="button" class="btn btn-outline" data-action="clearFilters">Clear filters</button>` : ""}`
        : `<h2 class="h-md">No jerseys match these filters</h2><p>Remove a filter or two to see more jerseys.</p><button type="button" class="btn" data-action="clearFilters">Clear all filters</button>`;
    }
    const sr = $("#showResults"); if (sr) sr.textContent = `Show ${list.length} ${list.length === 1 ? "result" : "results"}`;
  }
  function readControls() {
    const g = (n) => $$(`[data-f="${n}"]:checked`).map((x) => x.value);
    SH.cat = g("cat"); SH.team = g("team"); SH.league = g("league"); SH.size = g("size"); SH.colour = g("colour");
    SH.wc = $("#fWc").checked; SH.stock = $("#fStock").checked; SH.sale = $("#fSale").checked; SH.isNew = $("#fNew").checked;
    SH.min = $("#fMin").value; SH.max = $("#fMax").value; SH.sort = $("#sortSel").value; SH.page = 1;
  }
  function syncControls() {
    $$("[data-f]").forEach((x) => { const k = x.dataset.f; x.checked = k === "cat" ? SH.cat.includes(x.value) : k === "team" ? SH.team.includes(x.value) : k === "league" ? SH.league.includes(x.value) : k === "size" ? SH.size.includes(x.value) : SH.colour.includes(x.value); });
    $("#fWc").checked = SH.wc; $("#fStock").checked = SH.stock; $("#fSale").checked = SH.sale; $("#fNew").checked = SH.isNew; $("#fMin").value = SH.min; $("#fMax").value = SH.max;
  }
  Z.inputs.shopf = () => { readControls(); shopUpdate(); };
  Z.actions.loadMore = () => { SH.page++; shopUpdate(); };
  Z.actions.clearFilters = () => { Object.assign(SH, { cat: [], team: [], league: [], wc: false, size: [], colour: [], sale: false, isNew: false, stock: false, min: "", max: "", page: 1 }); syncControls(); shopUpdate(); };
  Z.actions.dropChip = (el) => {
    const k = el.dataset.k, v = el.dataset.v;
    if (["cat", "team", "league", "size", "colour"].includes(k)) SH[k] = SH[k].filter((x) => x !== v); else if (k === "price") { SH.min = ""; SH.max = ""; } else SH[k] = false;
    SH.page = 1; syncControls(); shopUpdate();
  };
  Z.actions.pricePreset = (el) => { $("#fMin").value = el.dataset.min; $("#fMax").value = el.dataset.max; readControls(); shopUpdate(); };
  Z.actions.openFilters = () => { $("#filters").classList.add("sheet-open"); $("#scrim").classList.add("open"); document.body.classList.add("lock"); };
  Z.actions.closeFilters = () => Z.closeDrawers();

  function shopRoute(mode) {
    return ({ q }) => {
      shopInit(q, mode);
      return { title: mode === "search" ? (SH.q ? `Search: ${SH.q}` : "Search") : "Shop jerseys", nav: mode === "search" ? "" : "shop", html: shopPage(mode), mount: () => { setTimeout(shopUpdate, 320); } };
    };
  }
  Z.route("/shop", shopRoute("shop"));
  Z.route("/search", shopRoute("search"));

  /* ================= PRODUCT ================= */
  let PD = null;
  const VIEWS = [["front", "Front"], ["back", "Back"], ["detail", "Close-up"], ["fabric", "Fabric"]];

  function takePrefill(pid) {
    try { const v = JSON.parse(sessionStorage.getItem("zts_prefill") || "null"); sessionStorage.removeItem("zts_prefill"); if (v && +v.pid === pid) return v; } catch (e) {}
    return {};
  }
  function pdPrice() { const u = Z.unit(PD.p, PD.size, PD.version); return u; }
  function galleryHTML() {
    const p = PD.p, b = Z.badges(p).map((x) => `<span class="badge badge-${x[0]}">${esc(x[0] === "sale" ? "Sale" : x[1])}</span>`).join("");
    return `<div class="gallery-main" tabindex="0" aria-label="Product gallery. Use left and right arrow keys to change view." data-keys="gallery"><div class="badges">${b}</div><button type="button" class="icon-btn zoom" data-action="pdZoom" aria-label="Enlarge image">${icon("expand")}</button><div id="pdMain">${Z.kit(p, PD.view, { name: PD.name, num: PD.num })}</div></div>
<div class="thumbs" role="tablist" aria-label="Gallery views">${VIEWS.map((v) => `<button type="button" role="tab" class="thumb${PD.view === v[0] ? " on" : ""}" aria-selected="${PD.view === v[0]}" data-action="pdView" data-v="${v[0]}" aria-label="${v[1]} view">${Z.kit(p, v[0], { name: PD.name, num: PD.num })}<span>${v[1]}</span></button>`).join("")}</div>`;
  }
  function drawGallery() { const g = $("#pdGallery"); if (g) g.innerHTML = galleryHTML(); }

  function buyHTML() {
    const p = PD.p, r = Z.rating(p), u = pdPrice(), off = u.was ? Math.round((1 - u.now / u.was) * 100) : 0, out = p.stock === "out";
    const ready = !!PD.size && !out;
    const stock = out ? `<p class="stock out">${icon("alert", 16)} ${Z.t("Sold out")}</p>` : p.stock === "low" ? `<p class="stock low">${icon("clock", 16)} ${Z.t("Low stock — order soon")}</p>` : `<p class="stock">${icon("check", 16)} ${Z.t("In stock — dispatched within 24 hours")}</p>`;
    const sizeMsg = PD.err ? `<span class="err-inline">${esc(PD.err)}</span>` : PD.size ? `<b>${PD.size}</b> selected${["XXL", "XXXL"].includes(PD.size) ? ` · includes +${BD(C.XL_FEE)} large-size charge` : ""} · ${PD.version === "fan" ? "Fan" : "Player"} version` : `Select a size. XXL and XXXL add ${BD(C.XL_FEE)}, shown before you pay.`;
    const z = PD.zone, tot = u.now * PD.qty;
    return `
<nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a><span aria-hidden="true">/</span><a href="#/shop?cat=${p.cat}">${p.cat === "Club" ? "Club jerseys" : "National teams"}</a><span aria-hidden="true">/</span><a href="#/shop?team=${encodeURIComponent(p.club)}">${esc(p.club)}</a></nav>
<p class="pd-club">${esc(p.club)} · ${p.retro ? "Retro classic" : p.wc ? "World Cup 2026" : "2026/27 season"}</p>
<h1 class="display pd-title">${esc(Z.short(p))}</h1>
<p class="pd-rate"><a href="#reviews" data-action="toReviews">${Z.stars(r.avg)} <b>${r.avg.toFixed(1)}</b> · ${r.n} reviews</a></p>
<div class="price price-lg"><span class="now" id="pdNow">${BD(u.now)}</span>${u.was ? `<span class="was">${BD(u.was)}</span><span class="save">Save ${off}%</span>` : ""}</div>
${stock}
<p class="pd-short">${p.retro ? "Classic retro cut with modern breathable fabric. An icon, reissued." : "Match-spec player edition. Breathable engineered fabric, heat-sealed crest and sponsor. Imported."}</p>

<div class="opt"><p class="opt-label" id="verLbl">Version <span>Player or fan fit</span></p>
<div class="pills" role="radiogroup" aria-labelledby="verLbl">
<button type="button" role="radio" aria-checked="${PD.version === "player"}" class="pill${PD.version === "player" ? " on" : ""}" data-action="pdVersion" data-v="player" data-key="v-player">Player</button>
<button type="button" role="radio" aria-checked="${PD.version === "fan"}" class="pill${PD.version === "fan" ? " on" : ""}" data-action="pdVersion" data-v="fan" data-key="v-fan">Fan <small>−${BD(C.FAN_OFF)} (demo)</small></button></div></div>

<div class="opt" id="sizeBlock"><p class="opt-label" id="sizeLbl">Size <button type="button" class="linklike" data-action="sizeGuide">${icon("ruler", 16)} Size guide</button></p>
<div class="pills" role="radiogroup" aria-labelledby="sizeLbl">${Z.SIZES.map((s) => { const ok = Z.hasSize(p, s); return `<button type="button" role="radio" aria-checked="${PD.size === s}" class="pill${PD.size === s ? " on" : ""}" ${ok ? "" : "disabled"} data-action="pdSize" data-s="${s}" data-key="s-${s}">${s}${s === "XXL" || s === "XXXL" ? `<small>+${BD(C.XL_FEE)}</small>` : ""}${ok ? "" : '<small>Sold out</small>'}</button>`; }).join("")}</div>
<p class="opt-msg" id="pdSizeMsg" aria-live="polite">${sizeMsg}</p></div>

<fieldset class="opt cust"><legend class="opt-label">Add name &amp; number <span>Optional${C.PRINT_FEE ? ` · +${BD(C.PRINT_FEE)}` : " · free in this demo (fee set by owner)"}</span></legend>
<div class="two"><div class="field"><label for="custName">Name on back</label><input id="custName" maxlength="14" value="${esc(PD.name)}" placeholder="e.g. MBAPPE" autocomplete="off" data-input="pdName"><p class="hint">Letters only, up to 14.</p></div>
<div class="field"><label for="custNum">Number</label><input id="custNum" maxlength="2" inputmode="numeric" value="${esc(PD.num)}" placeholder="${p.num}" autocomplete="off" data-input="pdNum"><p class="hint">0 to 99.</p></div></div>
<p class="hint">The back preview updates as you type. It is printed exactly as typed.</p></fieldset>

<div class="buyrow"><div class="qty" role="group" aria-label="Quantity"><button type="button" data-action="pdQty" data-d="-1" aria-label="Decrease quantity" ${PD.qty <= 1 ? "disabled" : ""}>${icon("minus", 16)}</button><output id="pdQty" aria-live="polite">${PD.qty}</output><button type="button" data-action="pdQty" data-d="1" aria-label="Increase quantity" ${PD.qty >= C.MAX_QTY ? "disabled" : ""}>${icon("plus", 16)}</button></div>
<button type="button" class="btn btn-lg" data-action="pdAdd" ${out ? "disabled" : ""}>${Z.t("Add to cart")} · ${BD(tot)}</button>
<button type="button" class="btn btn-lg btn-accent" data-action="pdBuy" ${out ? "disabled" : ""}>Buy now</button>
<button type="button" class="icon-btn outline wish-pd${S.wish.includes(p.id) ? " on" : ""}" data-action="wish" data-id="${p.id}" data-wish="${p.id}" aria-pressed="${S.wish.includes(p.id)}" aria-label="${S.wish.includes(p.id) ? "Remove from" : "Add to"} wishlist">${icon("heart", 22)}</button></div>
${ready || out ? "" : `<p class="opt-msg center-m">Choose a size to add this jersey to your cart.</p>`}

<div class="delivery"><div class="seg" role="radiogroup" aria-label="Delivery area"><button type="button" role="radio" aria-checked="${z === "dhaka"}" class="${z === "dhaka" ? "on" : ""}" data-action="pdZone" data-z="dhaka">Inside Dhaka</button><button type="button" role="radio" aria-checked="${z === "outside"}" class="${z === "outside" ? "on" : ""}" data-action="pdZone" data-z="outside">Outside Dhaka</button></div>
<ul class="facts"><li>${icon("truck", 20)}<p><b>Estimated delivery ${Z.etaText(z)}</b><span>${C.ETA[z][0]}–${C.ETA[z][1]} working days · delivery ${BD(C.SHIP[z])}</span></p></li>
<li>${icon("cash", 20)}<p><b>Cash on delivery available</b><span>Pay in cash when your jersey arrives.</span></p></li>
<li>${icon("eye", 20)}<p><b>Check on delivery</b><span>Open the parcel with the courier before you pay.</span></p></li>
<li>${icon("info", 20)}<p><b>All sales final</b><span>No returns or refunds. Choose your size carefully. <a href="#/returns">Read the policy</a></span></p></li></ul></div>

<p class="sku">SKU ${Z.sku(p, PD.version)}</p>
<div class="acc-list">
<details class="acc" open><summary>Description</summary><div><p>${esc(Z.short(p))} in ${p.colour.toLowerCase()}. ${p.retro ? "A faithful retro cut" : "Cut as a match-spec player edition"} with a breathable engineered fabric, heat-sealed crest and sponsor, and an imported finish. Every jersey is inspected before dispatch.</p></div></details>
<details class="acc"><summary>Specifications</summary><div><table class="spec"><tbody><tr><th>Team</th><td>${esc(p.club)}</td></tr><tr><th>Season</th><td>${p.retro ? "Retro reissue" : p.wc ? "World Cup 2026" : "2026/27"}</td></tr><tr><th>Version</th><td>Player or fan (fan is ${BD(C.FAN_OFF)} less in this demo)</td></tr><tr><th>Fabric</th><td>Breathable engineered fabric</td></tr><tr><th>Crest &amp; sponsor</th><td>Heat-sealed</td></tr><tr><th>Sizes</th><td>S to XXXL (XXL and XXXL +${BD(C.XL_FEE)})</td></tr><tr><th>Customisation</th><td>Name and number printing</td></tr><tr><th>Origin</th><td>Imported</td></tr></tbody></table></div></details>
<details class="acc"><summary>Shipping &amp; delivery</summary><div><p>Dispatch within 24 hours. Inside Dhaka ${BD(C.SHIP.dhaka)} (1–2 working days), outside Dhaka ${BD(C.SHIP.outside)} (2–4 working days). You may check your parcel in front of the delivery person. If you request a delivery change or exchange that needs extra delivery charge, that charge is payable in advance.</p></div></details>
<details class="acc"><summary>Returns &amp; refunds</summary><div><p>ZeroTwoShop follows a strict no-return, no-refund policy. All purchases are final. Please use the size guide before ordering.</p></div></details></div>`;
  }
  function rePD(focusKey) {
    const b = $("#pdBuy"); if (!b) return;
    const k = focusKey || (document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.key : null);
    const open = $$("details.acc", b).map((d) => d.open); b.innerHTML = buyHTML(); $$("details.acc", b).forEach((d, i) => (d.open = open[i]));
    if (k) { const n = $(`[data-key="${k}"]`, b); if (n && !n.disabled) n.focus(); }
    const sb = $("#stickyPrice"); if (sb) sb.textContent = BD(pdPrice().now * PD.qty);
  }
  function reviewsHTML(sort) {
    const p = PD.p, rs = Z.reviewsFor(p).slice(), r = Z.rating(p);
    if (sort === "hi") rs.sort((a, b) => b.r - a.r); else if (sort === "lo") rs.sort((a, b) => a.r - b.r); else rs.sort((a, b) => b.d.localeCompare(a.d));
    const bars = [5, 4, 3, 2, 1].map((n) => { const c = rs.filter((x) => x.r === n).length; return `<li><span>${n} star</span><i><b style="width:${r.n ? (c / r.n) * 100 : 0}%"></b></i><span>${c}</span></li>`; }).join("");
    return `<div class="rev-top"><div class="rev-sum"><p class="big">${r.avg.toFixed(1)}</p>${Z.stars(r.avg)}<p>${r.n} verified reviews</p></div><ul class="rev-bars" aria-label="Rating breakdown">${bars}</ul></div>
<div class="rev-bar"><h3 class="h-sm">Customer reviews</h3><label class="sort">Sort by <select data-change="revSort"><option value="new"${sort === "new" ? " selected" : ""}>Newest</option><option value="hi"${sort === "hi" ? " selected" : ""}>Highest rated</option><option value="lo"${sort === "lo" ? " selected" : ""}>Lowest rated</option></select></label></div>
<div class="reviews rev-list">${rs.map((x) => `<figure class="review"><div class="rev-meta">${Z.stars(x.r)}<span>${Z.fmtDate(x.d)}</span></div><blockquote>${esc(x.t)}</blockquote><figcaption><b>${esc(x.n)}</b>, ${esc(x.city)} · Size ${x.size} <span class="verified">${icon("check", 14)} Verified order</span></figcaption></figure>`).join("")}</div>
<p class="hint">Reviews are shown from verified orders only. This demo uses sample reviews.</p>`;
  }

  function recentlyViewedHTML(excludeId) {
    const rv = S.recent.map(Z.byId).filter((x) => x && x.id !== +excludeId).slice(0, 4);
    if (rv.length < 2) return "";
    return `<section class="sec-tight">${head(Z.t("Recently viewed"))}${grid(rv)}</section>`;
  }

  Z.route("/product/:id", ({ params }) => {
    const p = Z.byId(params.id); if (!p) return Z.notFound();
    const pre = takePrefill(p.id);
    PD = { p, size: null, version: "player", qty: 1, name: pre.name || "", num: pre.num || "", view: pre.name || pre.num ? "back" : "front", zone: S.zone, err: "" };
    Z.pushRecent(p.id);
    const rel = Z.PRODUCTS.filter((x) => x.id !== p.id && (x.club === p.club || x.cat === p.cat)).sort((a, b) => (b.club === p.club) - (a.club === p.club) || b.sales - a.sales).slice(0, 4);
    const html = `<section class="wrap pdp-wrap"><div class="pdp"><div class="pdp-gallery" id="pdGallery">${galleryHTML()}</div><div class="pdp-buy" id="pdBuy">${buyHTML()}</div></div>
<section class="reviews-sec" id="reviews" aria-labelledby="revTitle"><h2 class="display h-md" id="revTitle">Reviews</h2><div id="revBody">${reviewsHTML("new")}</div></section>
<section class="sec-tight">${head("You may also like", "#/shop", "View all")}${grid(rel)}</section>${recentlyViewedHTML(p.id)}</section>
<div class="stickybuy"><div><b id="stickyPrice">${BD(Z.unit(p, null, "player").now)}</b><span>${esc(Z.short(p))}</span></div><button type="button" class="btn btn-accent" data-action="pdAdd" ${p.stock === "out" ? "disabled" : ""}>Add to cart</button></div>`;
    return { title: Z.short(p), nav: "shop", html, mount: (app) => {
      const g = $("#pdGallery", app);
      g.addEventListener("keydown", (e) => { if (e.target.dataset.keys !== "gallery") return; const i = VIEWS.findIndex((v) => v[0] === PD.view); if (e.key === "ArrowRight") PD.view = VIEWS[(i + 1) % 4][0]; else if (e.key === "ArrowLeft") PD.view = VIEWS[(i + 3) % 4][0]; else return; e.preventDefault(); drawGallery(); $(".gallery-main", g).focus(); });
    } };
  });

  Z.actions.pdView = (el) => { PD.view = el.dataset.v; drawGallery(); const t = $(`.thumb[data-v="${PD.view}"]`); if (t) t.focus(); };
  Z.actions.pdZoom = () => Z.modal({ title: `${Z.short(PD.p)} — ${(VIEWS.find((v) => v[0] === PD.view) || [])[1] || ""} view`, size: "wide", html: `<div class="zoom-view">${Z.kit(PD.p, PD.view, { name: PD.name, num: PD.num })}</div><p class="hint center">Prototype art stands in for product photography.</p>` });
  Z.actions.pdVersion = (el) => { PD.version = el.dataset.v; rePD(el.dataset.key); };
  Z.actions.pdSize = (el) => { PD.size = el.dataset.s; PD.err = ""; rePD(el.dataset.key); };
  Z.actions.pdQty = (el) => { PD.qty = Math.min(C.MAX_QTY, Math.max(1, PD.qty + +el.dataset.d)); rePD(); };
  Z.actions.pdZone = (el) => { PD.zone = el.dataset.z; S.zone = PD.zone; Z.save(); rePD(); };
  Z.actions.toReviews = (el, e) => { e.preventDefault(); const r = $("#reviews"); if (r) r.scrollIntoView({ behavior: "smooth" }); };
  Z.inputs.pdName = (el) => { el.value = el.value.toUpperCase().replace(/[^A-Z .'\-]/g, ""); PD.name = el.value; PD.view = "back"; drawGallery(); };
  Z.inputs.pdNum = (el) => { el.value = el.value.replace(/\D/g, "").slice(0, 2); PD.num = el.value; PD.view = "back"; drawGallery(); };
  Z.inputs.revSort = (el) => { $("#revBody").innerHTML = reviewsHTML(el.value); };
  Z.actions.sizeGuide = () => Z.modal({ title: "Size guide", html: `<p>Measurements are in centimetres, taken flat. If you are between sizes, choose the larger one.</p><div class="table-scroll"><table class="data"><thead><tr><th>Size</th><th>Chest</th><th>Length</th></tr></thead><tbody>${Z.SIZE_GUIDE.map((r) => `<tr><th scope="row">${r.s}</th><td>${r.chest} cm</td><td>${r.len} cm</td></tr>`).join("")}</tbody></table></div><p class="hint">These are prototype values. Replace them with the owner’s real measurements. XXL and XXXL add ${BD(C.XL_FEE)}.</p><p><a href="#/size-guide" data-modal-close>Open the full size guide page</a></p>` });
  function pdLine() { return { pid: PD.p.id, size: PD.size, version: PD.version, qty: PD.qty, name: PD.name.trim(), num: PD.num }; }
  function pdValid() {
    if (!PD.size) { PD.err = "Please choose a size first."; rePD(); const sb = $("#sizeBlock"); if (sb) { sb.scrollIntoView({ behavior: "smooth", block: "center" }); const f = $("[data-action=pdSize]:not([disabled])", sb); if (f) f.focus(); } Z.toast("Choose a size first", "warn"); return false; }
    if (PD.num !== "" && !/^\d{1,2}$/.test(PD.num)) { Z.toast("Number must be 0 to 99", "warn"); return false; }
    return true;
  }
  Z.actions.pdAdd = () => { if (!PD || !pdValid()) return; Z.addLine(pdLine()); Z.renderCartDrawer(); Z.openDrawer("cartDrawer"); };
  Z.actions.pdBuy = () => { if (!PD || !pdValid()) return; Z.addLine(pdLine()); Z.go("/checkout"); };
})();
