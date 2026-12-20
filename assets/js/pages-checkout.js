/* ZeroTwoShop — cart, cart drawer, checkout (COD first), order confirmation, order tracking */
(function () {
  "use strict";
  const Z = window.ZTS, S = Z.S, C = Z.CONFIG, { $, $$, esc, BD, icon } = Z;
  let couponErr = "";

  /* ---------- shared pieces ---------- */
  const variantText = (l) => `Size ${l.size} · ${l.version === "fan" ? "Fan" : "Player"} version${l.name || l.num ? ` · Back print: “${esc((l.name + " " + l.num).trim())}”` : ""}`;
  function lineHTML(l, drawer) {
    const p = l.p;
    return `<li class="line"><a class="line-img" href="#/product/${p.id}" aria-label="${esc(Z.short(p))}">${Z.kit(p, "front")}</a>
<div class="line-info"><h3><a href="#/product/${p.id}">${esc(Z.short(p))}</a></h3><p class="line-var">${variantText(l)}</p>
<p class="line-unit">${BD(l.now)}${l.was ? ` <s>${BD(l.was)}</s>` : ""} each</p>
<div class="line-ctl"><div class="qty sm" role="group" aria-label="Quantity for ${esc(Z.short(p))}"><button type="button" data-action="cartQty" data-i="${l.i}" data-d="-1" aria-label="Decrease quantity" ${l.qty <= 1 ? "disabled" : ""}>${icon("minus", 14)}</button><output>${l.qty}</output><button type="button" data-action="cartQty" data-i="${l.i}" data-d="1" aria-label="Increase quantity" ${l.qty >= C.MAX_QTY ? "disabled" : ""}>${icon("plus", 14)}</button></div>
${drawer ? "" : `<button type="button" class="linklike" data-action="saveLater" data-i="${l.i}">Save for later</button>`}<button type="button" class="linklike danger" data-action="rmLine" data-i="${l.i}" aria-label="Remove ${esc(Z.short(p))}">Remove</button></div></div>
<p class="line-total">${BD(l.total)}</p></li>`;
  }
  function couponBox(t) {
    const err = couponErr || t.couponMsg; couponErr = "";
    if (t.coupon) return `<div class="coupon applied"><p>${icon("check", 16)} <b>${t.coupon.code}</b> applied · −${BD(t.discount)}</p><button type="button" class="linklike" data-action="removeCoupon">Remove</button></div>`;
    return `<div class="coupon"><label for="couponIn${t.__id || ""}">Coupon code</label><div class="coupon-row"><input id="couponIn${t.__id || ""}" class="coupon-in" placeholder="Enter code" autocomplete="off" aria-describedby="couponMsg${t.__id || ""}"><button type="button" class="btn btn-outline" data-action="applyCoupon">Apply</button></div><p class="${err ? "err show" : "hint"}" id="couponMsg${t.__id || ""}" role="${err ? "alert" : "note"}">${err ? esc(err) : "Demo codes: ZERO10 (10% off) · GOAL150 (৳150 off over ৳2,500)"}</p></div>`;
  }
  function rows(t, o) {
    o = o || {};
    return `<dl class="sum"><div><dt>Subtotal</dt><dd>${BD(t.sub)}</dd></div>${t.discount ? `<div class="good"><dt>Coupon discount</dt><dd>−${BD(t.discount)}</dd></div>` : ""}<div><dt>Delivery <small>${Z.zoneLabel(t.zone)}</small></dt><dd>${BD(t.ship)}</dd></div><div class="total"><dt>${o.cod ? "Total payable" : "Total"}</dt><dd>${BD(t.total)}</dd></div></dl>${t.saving ? `<p class="saving">${icon("gift", 16)} You’re saving ${BD(t.saving)} on sale prices.</p>` : ""}`;
  }
  Z.orderItems = (o) => `<ul class="oitems">${o.items.map((i) => { const p = Z.byId(i.pid); return `<li><span class="oi-img">${Z.kit(p, "front")}</span><span class="oi-txt"><b>${esc(Z.short(p))}</b><small>${variantText(i)} · Qty ${i.qty}</small></span><span class="oi-amt">${BD(i.now * i.qty)}</span></li>`; }).join("")}</ul>`;
  Z.orderTotals = (o) => `<dl class="sum"><div><dt>Subtotal</dt><dd>${BD(o.sub)}</dd></div>${o.discount ? `<div class="good"><dt>Coupon ${o.coupon ? esc(o.coupon) : ""}</dt><dd>−${BD(o.discount)}</dd></div>` : ""}<div><dt>Delivery <small>${Z.zoneLabel(o.zone)}</small></dt><dd>${BD(o.ship)}</dd></div><div class="total"><dt>${o.payment.method === "cod" ? "Payable on delivery" : "Total paid"}</dt><dd>${BD(o.total)}</dd></div></dl>`;
  Z.payLabel = (o) => (o.payment.method === "cod" ? "Cash on Delivery" : `PipraPay · ${{ bkash: "bKash", nagad: "Nagad", card: "Card" }[o.payment.channel] || "Online"} (simulated)`);
  Z.addrBlock = (a) => `<p class="addr-text"><b>${esc(a.name)}</b><br>${esc(a.street)}, ${esc(a.area)}<br>${esc(a.district)}, ${esc(a.division)}<br>${icon("phone", 14)} ${esc(a.phone)}</p>`;

  /* ---------- cart state changes ---------- */
  Z.cartChanged = () => {
    Z.save(); Z.syncBadges(); Z.renderCartDrawer();
    if (Z.currentRoute === "cart") Z.render(true, true); else if (Z.currentRoute === "checkout") coSummary();
  };
  Z.actions.cartQty = (el) => { const l = S.cart[+el.dataset.i]; if (!l) return; l.qty = Math.min(C.MAX_QTY, Math.max(1, l.qty + +el.dataset.d)); Z.cartChanged(); };
  Z.actions.rmLine = (el) => { const l = S.cart[+el.dataset.i]; if (!l) return; S.cart.splice(+el.dataset.i, 1); Z.cartChanged(); Z.toast("Removed from cart"); };
  Z.actions.saveLater = (el) => {
    const l = S.cart[+el.dataset.i]; if (!l) return; if (!S.wish.includes(l.pid)) S.wish.push(l.pid);
    S.cart.splice(+el.dataset.i, 1); Z.cartChanged(); Z.toast("Moved to your wishlist");
  };
  Z.actions.applyCoupon = (el) => {
    const inp = $(".coupon-in", el.closest(".coupon")), t = Z.totals(), r = Z.checkCoupon(inp.value, t.sub);
    if (!inp.value.trim()) { couponErr = "Enter a coupon code first."; }
    else if (r.ok) { S.coupon = r.code; Z.toast(`Coupon ${r.code} applied`); } else couponErr = r.msg;
    Z.cartChanged();
  };
  Z.actions.removeCoupon = () => { S.coupon = null; Z.cartChanged(); };
  Z.actions.setZone = (el) => { S.zone = el.value || el.dataset.z; Z.cartChanged(); };
  Z.inputs.zone = (el) => { S.zone = el.value; Z.cartChanged(); };
  Z.actions.openCart = () => { Z.renderCartDrawer(); Z.openDrawer("cartDrawer"); };
  Z.actions.closeDrawer = () => Z.closeDrawers();

  /* ---------- cart drawer ---------- */
  Z.renderCartDrawer = () => {
    const d = $("#cartDrawer"); if (!d) return; const t = Z.totals();
    d.innerHTML = `<div class="drawer-head"><h2 class="h-sm">Your cart <span>(${t.count})</span></h2><button type="button" class="icon-btn" data-action="closeDrawer" aria-label="Close cart">${icon("close")}</button></div>
${t.ls.length ? `<ul class="lines drawer-body">${t.ls.map((l) => lineHTML(l, true)).join("")}</ul>
<div class="drawer-foot"><div class="row-between"><span>Subtotal</span><b>${BD(t.sub)}</b></div><p class="hint">Delivery and coupons are added at checkout. Cash on Delivery available.</p><a class="btn btn-accent btn-block" href="#/checkout">Checkout</a><a class="btn btn-outline btn-block" href="#/cart">View cart</a></div>`
      : `<div class="drawer-body empty-drawer">${icon("bag", 40)}<h3>Your cart is empty</h3><p>Your next favourite jersey is one click away.</p><a class="btn btn-accent" href="#/shop" data-action="closeDrawer">Start shopping</a></div>`}`;
  };

  /* ================= CART PAGE ================= */
  Z.route("/cart", () => {
    const t = Z.totals();
    const reco = Z.PRODUCTS.filter((p) => p.stock !== "out" && !t.ls.some((l) => l.pid === p.id)).sort((a, b) => b.sales - a.sales).slice(0, 4);
    if (!t.ls.length) return { title: "Your cart", nav: "cart", html: `<section class="wrap page-pad"><h1 class="display h-lg">Your cart</h1><div class="panel empty-state">${icon("bag", 48)}<h2 class="h-md">Your cart is empty</h2><p>Your next favourite jersey is one click away. Cash on Delivery is available on every order.</p><p class="row-gap center"><a class="btn btn-accent" href="#/shop">Start shopping</a><a class="btn btn-outline" href="#/wishlist">View wishlist</a></p></div><div class="sec-tight"><div class="sec-head"><h2 class="display h-md">Popular right now</h2></div><div class="grid">${reco.map((p) => Z.card(p)).join("")}</div></div></section>` };
    t.__id = "Page";
    const html = `<section class="wrap page-pad"><h1 class="display h-lg">Your cart <span class="muted-n">${t.count} ${t.count === 1 ? "item" : "items"}</span></h1>
<div class="two-col"><div class="panel"><ul class="lines">${t.ls.map((l) => lineHTML(l)).join("")}</ul><p class="row-gap"><a class="linklike" href="#/shop">← Continue shopping</a></p></div>
<aside class="panel summary sticky" aria-label="Order summary"><h2 class="h-sm">Order summary</h2>
<div class="field"><label for="zoneSel">Deliver to</label><select id="zoneSel" data-change="zone"><option value="dhaka"${t.zone === "dhaka" ? " selected" : ""}>Inside Dhaka · ${BD(C.SHIP.dhaka)} · 1–2 working days</option><option value="outside"${t.zone === "outside" ? " selected" : ""}>Outside Dhaka · ${BD(C.SHIP.outside)} · 2–4 working days</option></select></div>
${couponBox(t)}${rows(t, { cod: true })}
<p class="cod-note">${icon("cash", 18)} <span><b>Pay on delivery.</b> You can pay ${BD(t.total)} in cash when your order arrives.</span></p>
<a class="btn btn-accent btn-block btn-lg" href="#/checkout">Proceed to checkout</a>
<p class="hint center">Delivery is confirmed by district at checkout. All sales are final.</p></aside></div>
<section class="sec-tight"><div class="sec-head"><h2 class="display h-md">You may also like</h2></div><div class="grid">${reco.map((p) => Z.card(p)).join("")}</div></section></section>`;
    return { title: "Your cart", nav: "cart", html };
  });

  /* ================= CHECKOUT ================= */
  let CO = null;
  function applyAddr(a) { Object.assign(CO.f, { name: a.name, phone: a.phone, division: a.division, district: a.district, area: a.area, street: a.street }); S.zone = Z.zoneOf(a.district); Z.save(); }
  function coInit() {
    const u = S.user, as = Z.myAddresses(), def = as.find((a) => a.isDefault) || as[0];
    CO = { step: 1, addrId: def ? def.id : "new", f: { name: u ? u.name : "", phone: u ? u.phone : "", email: u ? u.email : "", division: "Dhaka", district: "Dhaka", area: "", street: "", note: "" }, save: !!u, pay: "cod", channel: "bkash", agree: false, err: {} };
    if (def) applyAddr(def); else { S.zone = "dhaka"; }
  }
  const stepper = () => `<ol class="stepper" aria-label="Checkout progress"><li class="done"><a href="#/cart">Cart</a></li><li class="${CO.step === 1 ? "cur" : "done"}" ${CO.step === 1 ? 'aria-current="step"' : ""}>${CO.step > 1 ? `<button type="button" data-action="coGo" data-s="1">Delivery</button>` : "Delivery"}</li><li class="${CO.step === 2 ? "cur" : CO.step > 2 ? "done" : ""}" ${CO.step === 2 ? 'aria-current="step"' : ""}>${CO.step > 2 ? `<button type="button" data-action="coGo" data-s="2">Payment</button>` : "Payment"}</li><li class="${CO.step === 3 ? "cur" : ""}" ${CO.step === 3 ? 'aria-current="step"' : ""}>Review</li></ol>`;

  function step1() {
    const f = CO.f, e = CO.err, as = Z.myAddresses(), t = Z.totals(), isNew = CO.addrId === "new";
    const divs = Object.keys(Z.GEO).map((d) => ({ v: d, l: d })), dists = (Z.GEO[f.division] || []).map((d) => ({ v: d, l: d }));
    return `<form class="panel co-panel" data-form="co1" novalidate aria-labelledby="co1t"><h2 class="h-md" id="co1t">Delivery details</h2>
${S.user ? "" : `<p class="login-hint">Have an account? <a href="#/login?next=/checkout">Log in</a> to use your saved addresses, or continue as a guest.</p>`}
<fieldset class="fs"><legend>Contact</legend><div class="two">${Z.field({ id: "coName", name: "name", label: "Full name", value: f.name, ac: "name", error: e.name, attrs: 'data-input="coF"' })}${Z.field({ id: "coPhone", name: "phone", label: "Mobile number", type: "tel", value: f.phone, ac: "tel", inputmode: "tel", ph: "01XXXXXXXXX", hint: "The courier will call this number.", error: e.phone, attrs: 'data-input="coF"' })}</div>
${Z.field({ id: "coEmail", name: "email", label: "Email", type: "email", value: f.email, ac: "email", required: false, hint: "For order updates. You can leave this empty.", error: e.email, attrs: 'data-input="coF"' })}</fieldset>
<fieldset class="fs"><legend>Delivery address</legend>
${as.length ? `<div class="addr-list" role="radiogroup" aria-label="Saved addresses">${as.map((a) => `<label class="addr-card${CO.addrId === a.id ? " on" : ""}"><input type="radio" name="addrPick" value="${a.id}" data-change="coAddr"${CO.addrId === a.id ? " checked" : ""}><span><span class="tag">${esc(a.label)}${a.isDefault ? " · default" : ""}</span>${Z.addrBlock(a)}</span></label>`).join("")}<label class="addr-card${isNew ? " on" : ""}"><input type="radio" name="addrPick" value="new" data-change="coAddr"${isNew ? " checked" : ""}><span><b>${icon("plus", 16)} Use a new address</b></span></label></div>` : ""}
${isNew ? `<div class="two">${Z.field({ id: "coDiv", name: "division", label: "Division", type: "select", value: f.division, options: divs, attrs: 'data-change="coSel"', error: e.division })}${Z.field({ id: "coDist", name: "district", label: "District", type: "select", value: f.district, options: dists, attrs: 'data-change="coSel"', error: e.district })}</div>
${Z.field({ id: "coArea", name: "area", label: "Area / thana", value: f.area, ph: "e.g. Mirpur 10", error: e.area, attrs: 'data-input="coF" autocomplete="address-level3"' })}
${Z.field({ id: "coStreet", name: "street", label: "Street address", value: f.street, ph: "House, road, landmark", ac: "street-address", error: e.street, attrs: 'data-input="coF"' })}
${S.user ? `<label class="check"><input type="checkbox" data-change="coSave"${CO.save ? " checked" : ""}> <span>Save this address to my account</span></label>` : ""}` : ""}
${Z.field({ id: "coNote", name: "note", label: "Delivery instructions", type: "textarea", rows: 2, value: f.note, required: false, ph: "Anything the courier should know?", attrs: 'data-input="coF"' })}</fieldset>
<fieldset class="fs"><legend>Delivery method</legend><label class="opt-card on"><input type="radio" name="dm" checked><span><b>Standard courier delivery</b><small>${Z.zoneLabel(t.zone)} · estimated ${Z.etaText(t.zone)} (${C.ETA[t.zone][0]}–${C.ETA[t.zone][1]} working days)</small></span><b class="opt-price">${BD(C.SHIP[t.zone])}</b></label></fieldset>
<div class="co-actions"><a class="linklike" href="#/cart">← Back to cart</a><button class="btn btn-accent btn-lg">Continue to payment</button></div></form>`;
  }
  function step2() {
    const t = Z.totals(), on = CO.pay === "online";
    return `<section class="panel co-panel" aria-labelledby="co2t"><h2 class="h-md" id="co2t">Payment method</h2>
<div role="radiogroup" aria-label="Payment method">
<label class="opt-card pay${CO.pay === "cod" ? " on" : ""}"><input type="radio" name="pay" value="cod" data-change="coPay"${CO.pay === "cod" ? " checked" : ""}><span>${icon("cash", 26)}</span><span><b>Cash on Delivery</b><small>Pay ${BD(t.total)} in cash when your jersey arrives. No online payment needed.</small></span><span class="tag">Pay at your door</span></label>
${CO.pay === "cod" ? `<ul class="cod-points"><li>${icon("check", 16)} You pay the courier only after you receive your order.</li><li>${icon("check", 16)} Check your jersey in front of the courier before you pay.</li><li>${icon("check", 16)} Please keep your phone reachable on delivery day.</li></ul>` : ""}
<label class="opt-card pay${on ? " on" : ""}"><input type="radio" name="pay" value="online" data-change="coPay"${on ? " checked" : ""}><span>${icon("card", 26)}</span><span><b>Pay online with PipraPay</b><small>bKash · Nagad · Card*. You will be taken to a secure payment page.</small></span></label>
${on ? `<div class="channels" role="radiogroup" aria-label="Online payment channel">${[["bkash", "bKash"], ["nagad", "Nagad"], ["card", "Card"]].map((c) => `<label class="pill-check"><input type="radio" name="ch" value="${c[0]}" data-change="coChan"${CO.channel === c[0] ? " checked" : ""}><span>${c[1]}</span></label>`).join("")}</div><p class="hint">*Channels appear only if the live gateway supports them. In this demo the payment page is simulated and nothing is charged.</p>` : ""}</div>
<div class="co-actions"><button type="button" class="linklike" data-action="coGo" data-s="1">← Back to delivery</button><button type="button" class="btn btn-accent btn-lg" data-action="coGo" data-s="3">Review your order</button></div></section>`;
  }
  function step3() {
    const t = Z.totals(), f = CO.f, a = CO.addrId === "new" ? f : Z.myAddresses().find((x) => x.id === CO.addrId) || f, cod = CO.pay === "cod", e = CO.err;
    const chName = { bkash: "bKash", nagad: "Nagad", card: "Card" }[CO.channel];
    return `<section class="panel co-panel" aria-labelledby="co3t"><h2 class="h-md" id="co3t">Review your order</h2>
<div class="rev-grid"><div class="rev-box"><div class="row-between"><h3>Deliver to</h3><button type="button" class="linklike" data-action="coGo" data-s="1">Edit</button></div>${Z.addrBlock({ name: f.name, phone: f.phone, street: a.street, area: a.area, district: a.district, division: a.division })}${f.email ? `<p class="hint">${esc(f.email)}</p>` : ""}${f.note ? `<p class="hint">Note: ${esc(f.note)}</p>` : ""}</div>
<div class="rev-box"><div class="row-between"><h3>Delivery</h3><button type="button" class="linklike" data-action="coGo" data-s="1">Edit</button></div><p>Standard courier · ${Z.zoneLabel(t.zone)}<br>Estimated ${Z.etaText(t.zone)}<br>${BD(t.ship)}</p></div>
<div class="rev-box"><div class="row-between"><h3>Payment</h3><button type="button" class="linklike" data-action="coGo" data-s="2">Edit</button></div><p>${cod ? "Cash on Delivery" : `PipraPay · ${chName} (simulated)`}</p></div></div>
<h3 class="rev-h">Items</h3><ul class="lines compact">${t.ls.map((l) => `<li class="line"><span class="line-img">${Z.kit(l.p, "front")}</span><div class="line-info"><h3>${esc(Z.short(l.p))}</h3><p class="line-var">${variantText(l)} · Qty ${l.qty}</p></div><p class="line-total">${BD(l.total)}</p></li>`).join("")}</ul>
<div class="pay-callout ${cod ? "cod" : ""}">${icon(cod ? "cash" : "card", 26)}<p>${cod ? `<b>You pay ${BD(t.total)} in cash on delivery.</b><span>Payment is made when you receive your order. No online payment is taken now.</span>` : `<b>You pay ${BD(t.total)} online.</b><span>You will see a simulated PipraPay page next. Nothing is charged in this demo.</span>`}</p></div>
<div class="field${e.agree ? " has-error" : ""}" data-field="agree"><label class="check"><input type="checkbox" id="coAgree" data-change="coAgree"${CO.agree ? " checked" : ""} aria-describedby="coAgree-e"> <span>I understand all sales are final (no returns or refunds) and that I can check my jersey with the courier on delivery. I accept the <a href="#/terms" target="_blank" rel="noopener">terms</a>.</span></label><p class="err" id="coAgree-e" role="alert">${e.agree ? esc(e.agree) : ""}</p></div>
<div class="co-actions"><button type="button" class="linklike" data-action="coGo" data-s="2">← Back to payment</button><button type="button" class="btn btn-accent btn-lg" data-action="coPlace" id="placeBtn">${cod ? "Place order" : "Pay online"} · ${BD(t.total)}</button></div>
<p class="hint center">${icon("lock", 14)} Demo storefront: your order is saved in this browser only.</p></section>`;
  }
  function coRender(focus) {
    const m = $("#coMain"); if (!m) return;
    $("#coStepper").innerHTML = stepper(); m.innerHTML = CO.step === 1 ? step1() : CO.step === 2 ? step2() : step3();
    coSummary();
    if (focus) { const f = $(focus, m); if (f) f.focus(); else { const h = $("h2", m); if (h) { h.setAttribute("tabindex", "-1"); h.focus(); } } }
  }
  function coSummary() {
    const s = $("#coAside"); if (!s) return; const t = Z.totals(); t.__id = "Co";
    if (!t.ls.length) { Z.render(true, true); return; }
    s.innerHTML = `<details class="sum-toggle" open><summary><span>Order summary</span><b>${BD(t.total)}</b></summary><ul class="oitems">${t.ls.map((l) => `<li><span class="oi-img">${Z.kit(l.p, "front")}<i>${l.qty}</i></span><span class="oi-txt"><b>${esc(Z.short(l.p))}</b><small>${variantText(l)}</small></span><span class="oi-amt">${BD(l.total)}</span></li>`).join("")}</ul>${couponBox(t)}${rows(t, { cod: CO && CO.pay === "cod" })}${CO && CO.pay === "cod" ? `<p class="cod-note">${icon("cash", 18)} <span>Pay ${BD(t.total)} in cash on delivery.</span></p>` : ""}<a class="linklike" href="#/cart">Edit cart</a></details>`;
    if (window.matchMedia && window.matchMedia("(max-width:899px)").matches) { const d = $("details", s); if (d && !s.dataset.init) { d.open = false; s.dataset.init = "1"; } }
  }
  Z.route("/checkout", () => {
    const t = Z.totals();
    if (!t.ls.length) return { title: "Checkout", nav: "cart", html: `<section class="wrap page-pad"><h1 class="display h-lg">Checkout</h1><div class="panel empty-state">${icon("bag", 48)}<h2 class="h-md">Your cart is empty</h2><p>Add a jersey to your cart before checking out.</p><p class="row-gap center"><a class="btn btn-accent" href="#/shop">Start shopping</a></p></div></section>` };
    coInit();
    return { title: "Checkout", nav: "cart", html: `<section class="wrap page-pad co-page"><h1 class="display h-lg">Checkout</h1><div id="coStepper"></div><div class="two-col co-cols"><div id="coMain"></div><aside class="panel summary sticky" id="coAside" aria-label="Order summary"></aside></div></section>`, mount: () => coRender() };
  });

  Z.inputs.coF = (el) => { if (CO) CO.f[el.name] = el.value; };
  Z.inputs.coSel = (el) => {
    CO.f[el.name] = el.value;
    if (el.name === "division") CO.f.district = Z.GEO[el.value][0];
    S.zone = Z.zoneOf(CO.f.district); Z.save(); coRender(el.name === "division" ? "#coDist" : "#coDist");
  };
  Z.inputs.coAddr = (el) => {
    CO.addrId = el.value; CO.err = {};
    if (el.value === "new") { const u = S.user; Object.assign(CO.f, { division: "Dhaka", district: "Dhaka", area: "", street: "", name: u ? u.name : CO.f.name, phone: u ? u.phone : CO.f.phone }); S.zone = "dhaka"; Z.save(); }
    else applyAddr(Z.myAddresses().find((a) => a.id === el.value));
    coRender();
  };
  Z.inputs.coSave = (el) => { CO.save = el.checked; };
  Z.inputs.coPay = (el) => { CO.pay = el.value; coRender(`input[name=pay][value=${el.value}]`); };
  Z.inputs.coChan = (el) => { CO.channel = el.value; };
  Z.inputs.coAgree = (el) => { CO.agree = el.checked; if (el.checked) { CO.err = {}; const f = $("[data-field=agree]"); if (f) { f.classList.remove("has-error"); $(".err", f).textContent = ""; } } };
  function validate1() {
    const f = CO.f, e = {};
    if (f.name.trim().length < 2) e.name = "Enter your full name.";
    if (!Z.V.phone(f.phone)) e.phone = "Enter a valid mobile number, like 01712345678.";
    if (f.email && !Z.V.email(f.email)) e.email = "Enter a valid email address, or leave it empty.";
    if (CO.addrId === "new") {
      if (!f.division) e.division = "Choose your division."; if (!f.district) e.district = "Choose your district.";
      if (!f.area.trim()) e.area = "Enter your area or thana.";
      if (f.street.trim().length < 5) e.street = "Enter your house, road and landmark (at least 5 characters).";
    }
    return e;
  }
  Z.forms.co1 = (form) => {
    CO.err = validate1(); const keys = Object.keys(CO.err);
    if (keys.length) { coRender(); const first = keys[0], map = { name: "#coName", phone: "#coPhone", email: "#coEmail", division: "#coDiv", district: "#coDist", area: "#coArea", street: "#coStreet" }; const n = $(map[first]); if (n) n.focus(); Z.toast("Please fix the highlighted fields", "warn"); return; }
    CO.step = 2; coRender(); window.scrollTo({ top: 0, behavior: "smooth" });
  };
  Z.actions.coGo = (el) => {
    const s = +el.dataset.s;
    if (s > 1) { const e = validate1(); if (Object.keys(e).length) { CO.err = e; CO.step = 1; coRender(); Z.toast("Complete your delivery details first", "warn"); return; } }
    if (s === 3 && !CO.pay) CO.pay = "cod";
    CO.step = s; CO.err = {}; coRender(); window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* place order */
  function finishOrder(pay) {
    const t = Z.totals(), f = CO.f, saved = Z.myAddresses().find((a) => a.id === CO.addrId), a = saved || f;
    const order = { id: Z.newOrderId(), uid: S.user ? S.user.id : null, placedAt: new Date().toISOString(), status: 0, zone: t.zone,
      items: t.ls.map((l) => ({ pid: l.pid, size: l.size, version: l.version, qty: l.qty, name: l.name || "", num: l.num || "", now: l.now, was: l.was })),
      sub: t.sub, discount: t.discount, coupon: t.coupon ? t.coupon.code : null, ship: t.ship, total: t.total,
      address: { name: f.name.trim(), phone: Z.normPhone(f.phone), email: f.email.trim(), division: a.division, district: a.district, area: a.area, street: a.street, note: f.note.trim() }, payment: pay };
    if (S.user && CO.addrId === "new" && CO.save) { const first = !Z.myAddresses().length; S.addresses.push({ id: "a" + Date.now(), uid: S.user.id, label: "Saved", name: order.address.name, phone: order.address.phone, division: a.division, district: a.district, area: a.area, street: a.street, isDefault: first }); }
    S.orders.unshift(order); S.cart = []; S.coupon = null; Z.save(); Z.syncBadges(); Z.renderCartDrawer(); Z.closeModal();
    Z.go("/order-confirmation/" + order.id);
  }
  function gateway() {
    const t = Z.totals(), ch = { bkash: "bKash", nagad: "Nagad", card: "Card" }[CO.channel];
    Z.modal({ title: "PipraPay (simulated)", html: `<div class="gw"><p class="sim-flag">${icon("info", 16)} Simulation only. No payment is taken and no gateway is contacted.</p><dl class="sum"><div><dt>Pay with</dt><dd>${ch}</dd></div><div class="total"><dt>Amount</dt><dd>${BD(t.total)}</dd></div></dl><div class="gw-actions"><button type="button" class="btn btn-accent btn-block" data-action="gwOk" autofocus>Simulate successful payment</button><button type="button" class="btn btn-outline btn-block" data-action="gwFail">Simulate failed payment</button><button type="button" class="linklike" data-modal-close>Cancel and go back</button></div></div>` });
  }
  Z.actions.gwOk = () => finishOrder({ method: "online", channel: CO.channel, paid: true });
  Z.actions.gwFail = () => { const m = $(".modal-body", $("#modalRoot")); if (m) m.innerHTML = `<div class="gw"><p class="alert-box" role="alert">${icon("alert", 20)} <span><b>Payment failed (simulated).</b> Your cart is safe and no money was taken. Try again, or switch to Cash on Delivery.</span></p><div class="gw-actions"><button type="button" class="btn btn-accent btn-block" data-action="gwRetry" autofocus>Try again</button><button type="button" class="btn btn-outline btn-block" data-action="gwCod">Pay with Cash on Delivery instead</button></div></div>`; };
  Z.actions.gwRetry = () => gateway();
  Z.actions.gwCod = () => { Z.closeModal(); CO.pay = "cod"; CO.step = 3; coRender(); Z.toast("Switched to Cash on Delivery"); };
  Z.actions.coPlace = (btn) => {
    if (!CO.agree) { CO.err = { agree: "Please confirm this to place your order." }; coRender("#coAgree"); return; }
    const e = validate1(); if (Object.keys(e).length) { CO.err = e; CO.step = 1; coRender(); return; }
    if (CO.pay === "online") { gateway(); return; }
    Z.busy(btn, true, "Placing your order…"); setTimeout(() => finishOrder({ method: "cod", paid: false }), 900);
  };

  /* ================= ORDER CONFIRMATION ================= */
  Z.route("/order-confirmation/:id", ({ params }) => {
    const o = Z.getOrder(params.id);
    if (!o) return { title: "Order not found", html: `<section class="wrap page-pad"><div class="panel empty-state">${icon("alert", 48)}<h1 class="display h-lg">We can’t find that order</h1><p>Orders are saved in the browser where you placed them. Check the order number, or track it from the tracking page.</p><p class="row-gap center"><a class="btn btn-accent" href="#/track">Track an order</a><a class="btn btn-outline" href="#/shop">Continue shopping</a></p></div></section>` };
    const cod = o.payment.method === "cod", first = o.address.name.split(" ")[0];
    const html = `<section class="wrap page-pad confirm"><div class="confirm-hero"><span class="tick">${icon("check", 34)}</span><h1 class="display h-lg">Order placed</h1><p class="lead">Thank you, ${esc(first)}. We have received your order.</p>
<div class="order-no"><span>Order number</span><b id="ordNo">${o.id}</b><button type="button" class="btn btn-outline btn-sm" data-action="copyText" data-t="${o.id}">${icon("copy", 16)} Copy</button></div><p class="sim-flag inline">${icon("info", 16)} Demo: this order is saved in your browser only. Nothing is sent to a real store.</p></div>
<div class="two-col confirm-cols"><div class="stack">
<div class="panel"><h2 class="h-sm">Order summary</h2>${Z.orderItems(o)}${Z.orderTotals(o)}</div>
<div class="panel"><h2 class="h-sm">What happens next</h2><ol class="next"><li><b>We confirm your order.</b> We check your details and your jersey.</li><li><b>We dispatch within 24 hours.</b> Your name and number are printed first if you added them.</li><li><b>${cod ? "Check, then pay the courier." : "Check your parcel."}</b> Open the parcel in front of the courier${cod ? ` and pay ${BD(o.total)} in cash` : ""}.</li></ol></div></div>
<aside class="stack"><div class="panel cod-card ${cod ? "" : "paid"}">${icon(cod ? "cash" : "check", 28)}<p>${cod ? `<span>Amount payable on delivery</span><b>${BD(o.total)}</b><small>Pay in cash to the courier when you receive your order.</small>` : `<span>Paid online (simulated)</span><b>${BD(o.total)}</b><small>Nothing more to pay on delivery.</small>`}</p></div>
<div class="panel"><h2 class="h-sm">Delivery</h2>${Z.addrBlock(o.address)}<p class="kv"><span>Estimated delivery</span><b>${Z.etaText(o.zone, new Date(o.placedAt))}</b></p><p class="kv"><span>Payment method</span><b>${esc(Z.payLabel(o))}</b></p></div>
<div class="row-gap"><a class="btn btn-accent btn-block" href="#/track?id=${o.id}">Track order</a><a class="btn btn-outline btn-block" href="#/shop">Continue shopping</a></div></aside></div></section>`;
    return { title: "Order " + o.id, nav: "", html };
  });
  Z.actions.copyText = (el) => { const t = el.dataset.t; if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => Z.toast("Copied " + t), () => Z.toast(t)); else Z.toast(t); };

  /* ================= TRACKING ================= */
  Z.timeline = (o) => {
    const cur = Z.statusOf(o);
    return `<ol class="timeline" aria-label="Order progress">${Z.STEPS.map((s, i) => `<li class="${i < cur ? "done" : i === cur ? "cur" : ""}"${i === cur ? ' aria-current="step"' : ""}><span class="dot">${i <= cur ? icon("check", 14) : ""}</span><div><h3>${s.t}${i === cur && cur < 5 ? ' <span class="tag">Current</span>' : ""}</h3><p>${s.d}</p><small>${i <= cur ? Z.fmtTime(Z.stepTime(o, i)) : "Pending"}</small></div></li>`).join("")}</ol>`;
  };
  Z.trackBody = (o) => {
    const cur = Z.statusOf(o), cod = o.payment.method === "cod";
    return `<div class="track-head"><div><p class="muted">Order</p><h2 class="display h-md">${o.id}</h2></div><div class="status-pill s${cur}">${Z.STEPS[cur].t}</div>${cur >= 3 ? `<div><p class="muted">Tracking ID</p><b>${Z.tracking(o)}</b></div>` : ""}</div>
<div class="two-col"><div class="panel"><h3 class="h-sm">Order timeline</h3>${Z.timeline(o)}${!o.seed || true ? `<p class="hint">Timeline times are simulated in this demo.</p>` : ""}${cur < 5 ? `<button type="button" class="btn btn-outline" data-action="advance" data-id="${o.id}">Demo: move to next status</button>` : ""}</div>
<aside class="stack"><div class="panel"><h3 class="h-sm">Delivery details</h3>${Z.addrBlock(o.address)}<p class="kv"><span>${cur === 5 ? "Delivered" : "Estimated delivery"}</span><b>${cur === 5 ? Z.fmtDay(Z.stepTime(o, 5)) : Z.etaText(o.zone, new Date(o.placedAt))}</b></p><p class="kv"><span>Payment</span><b>${esc(Z.payLabel(o))}</b></p><p class="kv"><span>${cod ? (cur === 5 ? "Paid on delivery" : "Pay on delivery") : "Paid online"}</span><b>${BD(o.total)}</b></p></div>
<div class="panel"><h3 class="h-sm">Items</h3>${Z.orderItems(o)}</div><p class="hint">Need help? <a href="#/contact">Contact us</a> with your order number.</p></aside></div>`;
  };
  Z.route("/track", ({ q }) => {
    const id = (q.id || "").trim(), o = id ? Z.getOrder(id) : null;
    const body = !id ? `<div class="panel empty-state">${icon("box", 44)}<h2 class="h-md">Enter your order number</h2><p>You can find it on your confirmation page. Try the demo order <a href="#/track?id=ZTS-1047">ZTS-1047</a>.</p></div>`
      : o ? Z.trackBody(o) : `<div class="panel empty-state" role="alert">${icon("alert", 44)}<h2 class="h-md">No order found for “${esc(id)}”</h2><p>Check the number and try again. Order numbers look like ZTS-10523. Orders are saved in the browser where you placed them.</p></div>`;
    return { title: "Track your order", nav: "track", html: `<section class="wrap page-pad"><h1 class="display h-lg">Track your order</h1><form class="track-form" data-form="track" novalidate><div class="field"><label for="trackId">Order number or tracking ID</label><input id="trackId" name="id" value="${esc(id)}" placeholder="e.g. ZTS-10523" autocomplete="off"></div><button class="btn btn-accent">Track order</button></form>${body}</section>` };
  });
  Z.forms.track = (f) => { const v = $("#trackId", f).value.trim(); Z.go("/track" + (v ? "?id=" + encodeURIComponent(v) : "")); };
  Z.actions.advance = (el) => { const o = Z.getOrder(el.dataset.id); if (!o) return; S.progress[o.id] = Math.min(5, Z.statusOf(o) + 1); Z.save(); Z.render(true, true); Z.toast("Status updated (demo): " + Z.STEPS[S.progress[o.id]].t); };
})();
