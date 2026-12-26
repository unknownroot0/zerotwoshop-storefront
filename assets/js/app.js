/* ZeroTwoShop — site chrome (top bars, header + mega-menu, footer, drawers, search) and start-up */
(function () {
  "use strict";
  const Z = window.ZTS, S = Z.S, C = Z.CONFIG, { $, $$, esc, BD, icon } = Z;
  const enc = encodeURIComponent;

  const dismissed = (k) => { try { return sessionStorage.getItem("zts_dis_" + k) === "1"; } catch (e) { return false; } };
  const norm = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  /* ---------- menu model (built from the catalogue, so it never goes stale) ---------- */
  function teamsOf(list) {
    const m = {}; list.forEach((p) => (m[p.club] = (m[p.club] || 0) + 1));
    return Object.keys(m).map((t) => ({ t, n: m[t] }));
  }
  const best = (list) => list.filter((p) => p.stock !== "out").sort((a, b) => b.sales - a.sales)[0];

  function buildMenu() {
    const P = Z.PRODUCTS, clubs = P.filter((p) => p.cat === "Club"), nats = P.filter((p) => p.cat === "National"), wc = P.filter((p) => p.wc);
    const order = Object.keys(Z.LEAGUES), have = Array.from(new Set(clubs.map((p) => p.league)));
    const leagueNames = order.filter((l) => have.includes(l)).concat(have.filter((l) => !order.includes(l)));
    const leagues = leagueNames.map((l) => {
      const ts = teamsOf(clubs.filter((p) => p.league === l)), pref = Z.LEAGUES[l] || [];
      ts.sort((a, b) => (pref.indexOf(a.t) + 1 || 99) - (pref.indexOf(b.t) + 1 || 99) || a.t.localeCompare(b.t));
      return { name: l, href: l === "More clubs" ? "#/shop?cat=Club" : "#/shop?league=" + enc(l), teams: ts.map((x) => Object.assign({ href: "#/shop?team=" + enc(x.t) }, x)) };
    });
    const alpha = (a, b) => (a.t === "Bangladesh" ? -1 : b.t === "Bangladesh" ? 1 : a.t.localeCompare(b.t));
    return [
      { id: "club", label: "Club jerseys", all: "#/shop?cat=Club", allLabel: "Shop all club jerseys", leagues, feat: best(clubs), featLabel: "Best-selling club kit" },
      { id: "wc", label: "World Cup 2026", all: "#/shop?wc=1", allLabel: "Shop all World Cup 2026 jerseys", teams: teamsOf(wc).sort(alpha).map((x) => Object.assign({ href: "#/shop?wc=1&team=" + enc(x.t) }, x)), feat: best(wc), featLabel: "Best-selling World Cup kit" },
      { id: "nat", label: "National teams", all: "#/shop?cat=National", allLabel: "Shop all national teams", teams: teamsOf(nats).sort(alpha).map((x) => Object.assign({ href: "#/shop?cat=National&team=" + enc(x.t) }, x)), feat: best(nats.filter((p) => !p.wc)) || best(nats), featLabel: "Popular national kit" },
    ];
  }
  const PLAIN = [["#/shop?cat=Retro", "Retro"], ["#/shop?sort=new", "New arrivals"], ["#/shop?sale=1", "Sale", "sale"]];

  const teamLinks = (ts) => ts.map((x) => `<li><a href="${x.href}"><span>${esc(x.t)}</span><small>${x.n}</small></a></li>`).join("");
  function featTile(m) {
    const p = m.feat; if (!p) return "";
    return `<a class="mega-feat" href="#/product/${p.id}"><span class="mf-lbl">${m.featLabel}</span><span class="mf-art">${Z.kit(p, "front")}</span><b>${esc(Z.short(p))}</b><span class="mf-price">${BD(p.price)}${p.was ? ` <s>${BD(p.was)}</s>` : ""}</span></a>`;
  }
  function panelHTML(m) {
    let cols;
    if (m.leagues) {
      const ls = m.leagues, first = ls.slice(0, 3), rest = ls.slice(3);
      const col = (l) => `<div class="mega-block"><h3><a href="${l.href}">${esc(l.name)}</a></h3><ul>${teamLinks(l.teams)}</ul></div>`;
      cols = first.map((l) => `<div class="mega-col">${col(l)}</div>`).join("") + (rest.length ? `<div class="mega-col">${rest.map(col).join("")}</div>` : "");
    } else {
      cols = `<div class="mega-col mega-wide"><h3>${esc(m.label)}</h3><ul class="cols">${teamLinks(m.teams)}</ul></div>`;
    }
    return `<div class="mega" id="mm-${m.id}" hidden><div class="wrap mega-in ${m.leagues ? "mega-club" : "mega-teams"}">${cols}${featTile(m)}<p class="mega-foot"><a href="${m.all}">${m.allLabel}</a></p></div></div>`;
  }
  function drawerGroup(m) {
    const body = m.leagues
      ? m.leagues.map((l) => `<p class="dn-h">${esc(l.name)}</p>${l.teams.map((x) => `<a href="${x.href}"><span>${esc(x.t)}</span><small>${x.n}</small></a>`).join("")}`).join("")
      : m.teams.map((x) => `<a href="${x.href}"><span>${esc(x.t)}</span><small>${x.n}</small></a>`).join("");
    return `<details class="dn"><summary>${Z.t(m.label)}</summary><div class="dn-body"><a class="dn-all" href="${m.all}">${m.allLabel}</a>${body}</div></details>`;
  }

  /* ---------- chrome ---------- */
  Z.renderChrome = () => {
    const bars = [];
    if (!dismissed("demo")) bars.push(`<div class="demobar" id="barDemo"><p>${icon("info", 16)} <span><b>Demo storefront.</b> Orders, payments and accounts are simulated in your browser. Nothing is sent or charged.</span></p><button type="button" class="icon-btn" data-action="dismissBar" data-k="demo" aria-label="Dismiss demo notice">${icon("close", 16)}</button></div>`);
    if (!dismissed("announce")) bars.push(`<div class="announce" id="barAnn"><p>Cash on Delivery available · Inside Dhaka ${BD(C.SHIP.dhaka)} / Outside ${BD(C.SHIP.outside)} · Check your parcel with the courier</p><button type="button" class="icon-btn" data-action="dismissBar" data-k="announce" aria-label="Dismiss announcement">${icon("close", 16)}</button></div>`);
    $("#topbars").innerHTML = bars.join("");

    const MENU = buildMenu(), acct = S.user ? "#/account" : "#/login";
    $("#siteHeader").innerHTML = `<div class="wrap hrow">
<button type="button" class="icon-btn burger" data-action="openNav" aria-label="Open menu">${icon("menu", 24)}</button>
<a class="logo" href="#/" aria-label="ZeroTwoShop home">ZeroTwo<em>Shop</em></a>
<form class="hsearch" role="search" data-form="hsearch" autocomplete="off"><label class="sr-only" for="hq">${Z.t("Search jerseys, clubs, national teams")}</label>${icon("search", 20)}<input id="hq" type="search" placeholder="${Z.t("Search jerseys, clubs, national teams")}" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="suggest" aria-autocomplete="list" data-input="hsuggest"><div class="suggest" id="suggest" role="listbox" hidden></div></form>
<div class="hactions"><button type="button" class="icon-btn lang-btn" data-action="toggleLang" aria-label="${Z.lang() === "en" ? "বাংলাতে পরিবর্তন করুন" : "Switch to English"}" title="${Z.lang() === "en" ? "বাংলা" : "English"}">${Z.lang() === "en" ? "বাং" : "EN"}</button><a class="icon-btn" href="${acct}" aria-label="${S.user ? Z.t("My account") : Z.t("Log in")}">${icon("user", 22)}</a>
<a class="icon-btn" href="#/wishlist" aria-label="${Z.t("Wishlist")}">${icon("heart", 22)}<span class="count" data-wish-count hidden>0</span></a>
<button type="button" class="icon-btn" data-action="openCart" aria-label="${Z.t("Open cart")}">${icon("bag", 22)}<span class="count" data-cart-count hidden>0</span></button></div></div>
<nav class="nav-row" aria-label="Main"><div class="wrap">
<a href="#/shop" class="nav-top">${Z.t("Shop all")}</a>
${MENU.map((m) => `<div class="nav-item"><button type="button" class="nav-top nav-btn${m.id === "wc" ? " nav-wc" : ""}" data-action="toggleMega" data-id="${m.id}" aria-expanded="false" aria-controls="mm-${m.id}">${Z.t(m.label)}${icon("down", 16)}</button>${panelHTML(m)}</div>`).join("")}
${PLAIN.map((l) => `<a href="${l[0]}" class="nav-top ${l[2] || ""}">${Z.t(l[1])}</a>`).join("")}<a href="#/track" class="nav-top push">${Z.t("Track order")}</a></div></nav>`;

    $("#navDrawer").innerHTML = `<div class="drawer-head"><a class="logo" href="#/">ZeroTwo<em>Shop</em></a><button type="button" class="icon-btn" data-action="closeDrawer" aria-label="Close menu">${icon("close")}</button></div><nav class="drawer-nav" aria-label="Menu"><a href="#/">${Z.t("Home")}</a><a href="#/shop">${Z.t("Shop all")}</a>${MENU.map(drawerGroup).join("")}${PLAIN.map((l) => `<a href="${l[0]}" class="${l[2] || ""}">${Z.t(l[1])}</a>`).join("")}<a href="#/track">${Z.t("Track order")}</a><a href="#/wishlist">${Z.t("Wishlist")}</a><a href="${acct}">${S.user ? Z.t("My account") : Z.t("Log in or register")}</a><a href="#/contact">${Z.t("Contact us")}</a>${S.user ? `<button type="button" data-action="logout">${Z.t("Log out")}</button>` : ""}</nav>`;

    $("#siteFooter").innerHTML = `<div class="wrap"><div class="foot-grid">
<div class="foot-brand"><a class="logo" href="#/">ZeroTwo<em>Shop</em></a><p>Premium football jerseys for fans in Bangladesh. Player-version kits, honest prices, cash on delivery.</p><ul class="paybadges" aria-label="Payment methods"><li>COD</li><li>bKash*</li><li>Nagad*</li><li>Card*</li></ul><p class="fine">*As supported by the live payment gateway</p></div>
<div><h2 class="foot-h">Shop</h2><a href="#/shop">Shop all</a><a href="#/shop?cat=Club">Club jerseys</a><a href="#/shop?wc=1">World Cup 2026</a><a href="#/shop?cat=National">National teams</a><a href="#/shop?cat=Retro">Retro jerseys</a><a href="#/shop?sort=new">New arrivals</a><a href="#/shop?sale=1">Sale</a></div>
<div><h2 class="foot-h">Support</h2><a href="#/track">Track order</a><a href="#/contact">Contact us</a><a href="#/faq">FAQ</a><a href="#/size-guide">Size guide</a><a href="#/shipping">Shipping policy</a><a href="#/returns">Returns &amp; refunds</a></div>
<div><h2 class="foot-h">Contact</h2><p>hello@zerotwoshop.xyz<br>Phone: owner to supply<br>Dhaka, Bangladesh</p><a href="${acct}">My account</a><a href="#/wishlist">Wishlist</a><a href="#/about">About us</a></div></div>
<div class="foot-bottom"><span>Copyright © ZeroTwoShop.xyz 2026. All rights reserved.</span><span class="foot-legal"><a href="#/privacy">Privacy policy</a><a href="#/terms">Terms &amp; conditions</a></span></div></div>`;
    Z.syncBadges(); markNav(); bindMega();
  };
  function markNav() {
    const h = location.hash || "#/";
    $$("#siteHeader .nav-row a.nav-top, #navDrawer .drawer-nav > a").forEach((a) => { const on = a.getAttribute("href") === h; a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  }

  /* ---------- mega-menu behaviour: hover (mouse), click/Enter/Space (any), Esc, focus-out, outside click ---------- */
  let hoverT = null;
  const closeMega = () => { clearTimeout(hoverT); $$(".nav-btn").forEach((b) => b.setAttribute("aria-expanded", "false")); $$(".mega").forEach((m) => (m.hidden = true)); };
  const openMega = (id) => { closeMega(); const b = $(`.nav-btn[data-id="${id}"]`), m = $("#mm-" + id); if (b && m) { b.setAttribute("aria-expanded", "true"); m.hidden = false; } };
  const canHover = () => window.matchMedia && window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  Z.actions.toggleMega = (el) => { const was = el.getAttribute("aria-expanded") === "true"; closeMega(); if (!was) openMega(el.dataset.id); };
  function bindMega() {
    const row = $(".nav-row"); if (!row) return;
    $$(".nav-item", row).forEach((it) => {
      const id = $(".nav-btn", it).dataset.id;
      it.addEventListener("mouseenter", () => { if (!canHover()) return; clearTimeout(hoverT); hoverT = setTimeout(() => openMega(id), 90); });
      it.addEventListener("mouseleave", () => { if (!canHover()) return; clearTimeout(hoverT); hoverT = setTimeout(closeMega, 220); });
    });
    $$("a.nav-top", row).forEach((a) => a.addEventListener("mouseenter", () => { if (canHover()) closeMega(); }));
    row.addEventListener("focusout", (e) => { if (e.relatedTarget && !row.contains(e.relatedTarget)) closeMega(); else if (e.relatedTarget && !e.relatedTarget.closest(".nav-item")) closeMega(); });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return; const open = $(".nav-btn[aria-expanded=true]");
    if (open) { closeMega(); open.focus(); }
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".nav-item")) closeMega(); });

  Z.actions.dismissBar = (el) => { try { sessionStorage.setItem("zts_dis_" + el.dataset.k, "1"); } catch (e) {} el.closest(".demobar,.announce").remove(); };
  Z.actions.openNav = () => Z.openDrawer("navDrawer");
  Z.actions.toggleLang = () => Z.toggleLang();

  /* ---------- search with suggestions ---------- */
  const sug = () => $("#suggest"), inp = () => $("#hq");
  const hideSug = () => { const s = sug(); if (s) { s.hidden = true; inp().setAttribute("aria-expanded", "false"); } };
  Z.inputs.hsuggest = (el) => {
    const q = norm(el.value.trim()), s = sug();
    if (q.length < 2) { hideSug(); return; }
    const hits = Z.PRODUCTS.filter((p) => q.split(/\s+/).every((w) => norm(p.name + " " + p.club + " " + p.colour + " " + p.league + (p.retro ? " retro" : "") + (p.wc ? " world cup 2026 worldcup" : "")).includes(w))).slice(0, 5);
    s.innerHTML = hits.length
      ? hits.map((p) => `<a role="option" class="sug" href="#/product/${p.id}"><span class="sug-img">${Z.kit(p, "front")}</span><span><b>${esc(Z.short(p))}</b><small>${BD(p.price)}${p.stock === "out" ? " · Sold out" : ""}</small></span></a>`).join("") + `<a role="option" class="sug all" href="#/search?q=${enc(el.value.trim())}">See all results for “${esc(el.value.trim())}”</a>`
      : `<p class="sug-none">No jerseys match “${esc(el.value.trim())}”. Press Enter to search anyway.</p>`;
    s.hidden = false; el.setAttribute("aria-expanded", "true");
  };
  Z.forms.hsearch = () => { const v = inp().value.trim(); hideSug(); inp().blur(); Z.go("/search" + (v ? "?q=" + enc(v) : "")); };
  document.addEventListener("keydown", (e) => {
    const s = sug(); if (!s || s.hidden) return;
    const items = $$("a", s), i = items.indexOf(document.activeElement);
    if (e.key === "Escape") { hideSug(); inp().focus(); }
    else if (e.key === "ArrowDown" && (document.activeElement === inp() || i >= 0)) { e.preventDefault(); (items[i + 1] || items[0]).focus(); }
    else if (e.key === "ArrowUp" && i >= 0) { e.preventDefault(); (i === 0 ? inp() : items[i - 1]).focus(); }
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".hsearch")) hideSug(); });
  $("#scrim").addEventListener("click", () => Z.closeDrawers());
  window.addEventListener("hashchange", () => { markNav(); hideSug(); closeMega(); const i = inp(); if (i && !location.hash.startsWith("#/search")) i.value = ""; });

  /* start */
  if (Z.lang() === "bn") document.documentElement.setAttribute("lang", "bn");
  Z.renderChrome(); Z.renderCartDrawer(); Z.render(); Z.translateStatic();
  if (Z.bootLang) Z.bootLang();
})();
