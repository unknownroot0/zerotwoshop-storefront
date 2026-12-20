/* ZeroTwoShop — authentication, customer account, wishlist (all simulated in the browser) */
(function () {
  "use strict";
  const Z = window.ZTS, S = Z.S, C = Z.CONFIG, { $, $$, esc, BD, icon } = Z;
  const DEMO_USER = { id: "demo", demo: true, name: "Rahim Uddin", email: "rahim@example.com", phone: "01700000000" };
  let PENDING = null, otpTimer = null;

  const authShell = (title, sub, inner) => `<section class="wrap auth"><div class="panel auth-panel"><h1 class="display h-md">${title}</h1>${sub ? `<p class="muted">${sub}</p>` : ""}${inner}</div></section>`;
  const showPw = (ids) => `<label class="check"><input type="checkbox" data-change="showPw" data-for="${ids}"> <span>Show password</span></label>`;
  Z.inputs.showPw = (el) => el.dataset.for.split(",").forEach((id) => { const i = $("#" + id); if (i) i.type = el.checked ? "text" : "password"; });
  const sim = `<p class="sim-flag">${icon("info", 16)} Demo sign-in: use any valid email or mobile number with a password of 6 or more characters.</p>`;

  /* ================= LOGIN ================= */
  Z.route("/login", ({ q }) => {
    if (S.user) return { redirect: "/account" };
    const html = authShell("Log in", "Welcome back to ZeroTwoShop.", `<form data-form="login" data-next="${esc(q.next || "/account")}" novalidate>
${Z.field({ id: "lgId", name: "id", label: "Email or mobile number", ac: "username" })}
${Z.field({ id: "lgPw", name: "pw", label: "Password", type: "password", ac: "current-password" })}
<div class="row-between">${showPw("lgPw")}<a href="#/forgot-password">Forgot password?</a></div>
<button class="btn btn-accent btn-block btn-lg" id="lgBtn">Log in</button></form>${sim}
<p class="center-text">New to ZeroTwoShop? <a href="#/register">Create an account</a></p>`);
    return { title: "Log in", nav: "account", html };
  });
  Z.forms.login = (f) => {
    const d = Z.formData(f), e = {};
    if (!(Z.V.email(d.id || "") || Z.V.phone(d.id || ""))) e.id = "Enter a valid email address or mobile number.";
    if ((d.pw || "").length < 6) e.pw = "Password must be at least 6 characters.";
    if (!Z.showErrors(f, e)) return;
    const btn = $("#lgBtn"); Z.busy(btn, true, "Logging in…");
    setTimeout(() => {
      const id = d.id.toLowerCase(), acc = S.accounts.find((a) => a.email.toLowerCase() === id || Z.normPhone(a.phone) === Z.normPhone(d.id));
      Z.signIn(acc || DEMO_USER); Z.toast("Logged in. Welcome back, " + (acc || DEMO_USER).name.split(" ")[0] + ".");
      Z.go(f.dataset.next || "/account");
    }, 700);
  };

  /* ================= REGISTER ================= */
  Z.route("/register", () => {
    if (S.user) return { redirect: "/account" };
    return { title: "Create account", nav: "account", html: authShell("Create your account", "Save your delivery addresses once. Checkout reuses them every time.", `<form data-form="register" novalidate>
${Z.field({ id: "rgName", name: "name", label: "Full name", ac: "name" })}
${Z.field({ id: "rgEmail", name: "email", label: "Email", type: "email", ac: "email" })}
${Z.field({ id: "rgPhone", name: "phone", label: "Mobile number", type: "tel", ac: "tel", ph: "01XXXXXXXXX", hint: "We send a verification code to this number." })}
${Z.field({ id: "rgPw", name: "pw", label: "Password", type: "password", ac: "new-password", hint: "At least 8 characters." })}
${Z.field({ id: "rgPw2", name: "pw2", label: "Confirm password", type: "password", ac: "new-password" })}
${showPw("rgPw,rgPw2")}
<div class="field" data-field="terms"><label class="check"><input type="checkbox" name="terms" id="rgTerms" aria-describedby="rgTerms-e"> <span>I agree to the <a href="#/terms" target="_blank" rel="noopener">terms</a> and <a href="#/privacy" target="_blank" rel="noopener">privacy policy</a>.</span></label><p class="err" id="rgTerms-e" role="alert"></p></div>
<button class="btn btn-accent btn-block btn-lg" id="rgBtn">Create account</button></form>
<p class="center-text">Already registered? <a href="#/login">Log in</a></p>`), };
  });
  Z.forms.register = (f) => {
    const d = Z.formData(f), e = {};
    if ((d.name || "").length < 2) e.name = "Enter your full name.";
    if (!Z.V.email(d.email || "")) e.email = "Enter a valid email address, like name@example.com.";
    if (!Z.V.phone(d.phone || "")) e.phone = "Enter a valid mobile number, like 01712345678.";
    if ((d.pw || "").length < 8) e.pw = "Password must be at least 8 characters.";
    if (d.pw2 !== d.pw) e.pw2 = "Passwords do not match.";
    if (!d.terms) e.terms = "Please accept the terms to create an account.";
    if (!e.email && S.accounts.some((a) => a.email.toLowerCase() === d.email.toLowerCase())) e.email = "An account with this email already exists. Try logging in.";
    if (!e.phone && S.accounts.some((a) => Z.normPhone(a.phone) === Z.normPhone(d.phone))) e.phone = "An account with this number already exists. Try logging in.";
    if (!Z.showErrors(f, e)) return;
    Z.busy($("#rgBtn"), true, "Creating account…");
    setTimeout(() => { PENDING = { id: "u" + Date.now(), name: d.name, email: d.email, phone: Z.normPhone(d.phone) }; Z.go("/verify"); }, 600);
  };

  /* ================= OTP ================= */
  Z.route("/verify", () => {
    if (!PENDING) return { redirect: "/register" };
    const masked = PENDING.phone.slice(0, 3) + "•••••" + PENDING.phone.slice(-3);
    return { title: "Verify your number", nav: "account", html: authShell("Verify your number", `Enter the 6-digit code we sent to ${masked}.`, `<form data-form="otp" novalidate><div class="otp-row" role="group" aria-label="6-digit verification code">${[0, 1, 2, 3, 4, 5].map((i) => `<input class="otp" inputmode="numeric" autocomplete="${i ? "off" : "one-time-code"}" maxlength="1" aria-label="Digit ${i + 1}" data-i="${i}">`).join("")}</div><p class="err" id="otpErr" role="alert"></p>
<button class="btn btn-accent btn-block btn-lg" id="otpBtn">Verify and continue</button></form>
<p class="center-text"><span id="otpTimer"></span> <button type="button" class="linklike" id="otpResend" data-action="otpResend" disabled>Resend code</button></p>
<p class="sim-flag">${icon("info", 16)} Demo code: <b>${C.DEMO_OTP}</b>. No SMS is sent.</p>`), mount: mountOtp };
  });
  function mountOtp(app) {
    const ins = $$(".otp", app); clearInterval(otpTimer); let n = 30;
    ins[0].focus();
    ins.forEach((el, i) => {
      el.addEventListener("input", () => { el.value = el.value.replace(/\D/g, "").slice(0, 1); if (el.value && ins[i + 1]) ins[i + 1].focus(); });
      el.addEventListener("keydown", (e) => { if (e.key === "Backspace" && !el.value && ins[i - 1]) ins[i - 1].focus(); });
      el.addEventListener("paste", (e) => { const t = (e.clipboardData || window.clipboardData).getData("text").replace(/\D/g, "").slice(0, 6); if (!t) return; e.preventDefault(); t.split("").forEach((c, k) => { if (ins[k]) ins[k].value = c; }); ins[Math.min(t.length, 5)].focus(); });
    });
    const tick = () => { const t = $("#otpTimer"), b = $("#otpResend"); if (!t) { clearInterval(otpTimer); return; } if (n > 0) { t.textContent = `Resend available in ${n}s.`; b.disabled = true; n--; } else { t.textContent = "Didn’t get a code?"; b.disabled = false; clearInterval(otpTimer); } };
    tick(); otpTimer = setInterval(tick, 1000); app.__resetOtp = () => { n = 30; clearInterval(otpTimer); tick(); otpTimer = setInterval(tick, 1000); };
  }
  Z.actions.otpResend = () => { Z.toast("A new demo code was sent. Use " + C.DEMO_OTP + "."); const a = $("#app"); if (a.__resetOtp) a.__resetOtp(); };
  Z.forms.otp = (f) => {
    const code = $$(".otp", f).map((i) => i.value).join(""), err = $("#otpErr");
    if (code.length < 6) { err.textContent = "Enter all 6 digits of the code."; return; }
    if (code !== C.DEMO_OTP) { err.textContent = "That code is not correct. Check the code and try again."; $$(".otp", f).forEach((i) => (i.value = "")); $(".otp", f).focus(); return; }
    err.textContent = ""; Z.busy($("#otpBtn"), true, "Verifying…");
    setTimeout(() => { S.accounts.push(PENDING); Z.signIn(PENDING); const nm = PENDING.name.split(" ")[0]; PENDING = null; clearInterval(otpTimer); Z.toast("Account created. Welcome, " + nm + "."); Z.go("/account"); }, 600);
  };

  /* ================= FORGOT PASSWORD ================= */
  Z.route("/forgot-password", () => ({ title: "Reset password", nav: "account", html: authShell("Reset your password", "Enter your email or mobile number and we will send a reset link.", `<form data-form="forgot" novalidate>${Z.field({ id: "fpId", name: "id", label: "Email or mobile number", ac: "username" })}<button class="btn btn-accent btn-block btn-lg" id="fpBtn">Send reset link</button></form><p class="center-text"><a href="#/login">← Back to log in</a></p><p class="sim-flag">${icon("info", 16)} Simulated. No message is sent.</p>`) }));
  Z.forms.forgot = (f) => {
    const d = Z.formData(f), e = {};
    if (!(Z.V.email(d.id || "") || Z.V.phone(d.id || ""))) e.id = "Enter a valid email address or mobile number.";
    if (!Z.showErrors(f, e)) return;
    Z.busy($("#fpBtn"), true, "Sending…");
    setTimeout(() => { $(".auth-panel").innerHTML = `<div class="empty-state flat">${icon("mail", 44)}<h1 class="display h-md">Check your messages</h1><p>If an account exists for <b>${esc(d.id)}</b>, a reset link is on its way. It can take a few minutes.</p><p class="row-gap center"><a class="btn btn-accent" href="#/login">Back to log in</a></p><p class="sim-flag">${icon("info", 16)} Simulated. No message was sent.</p></div>`; }, 700);
  };

  /* ================= ACCOUNT SHELL ================= */
  const guard = (fn) => (ctx) => (S.user ? fn(ctx) : { redirect: "/login?next=" + encodeURIComponent(ctx.path) });
  const NAV = [["dash", "/account", "Dashboard", "home"], ["orders", "/account/orders", "Orders", "box"], ["addresses", "/account/addresses", "Addresses", "pin"], ["profile", "/account/profile", "Profile", "user"], ["wishlist", "/wishlist", "Wishlist", "heart"], ["settings", "/account/settings", "Settings", "lock"]];
  const shell = (active, title, inner) => `<section class="wrap page-pad"><h1 class="display h-lg">${title}</h1><div class="acct"><nav class="acct-nav" aria-label="Account sections">${NAV.map((n) => `<a href="#${n[1]}" class="${n[0] === active ? "on" : ""}"${n[0] === active ? ' aria-current="page"' : ""}>${icon(n[3], 18)} ${n[2]}</a>`).join("")}<button type="button" class="acct-logout" data-action="logout">${icon("logout", 18)} Log out</button></nav><div class="acct-main">${inner}</div></div></section>`;
  const pill = (o) => { const s = Z.statusOf(o); return `<span class="status-pill s${s}">${Z.STEPS[s].t}</span>`; };
  Z.actions.logout = () => { Z.signOut(); Z.toast("You are logged out."); Z.go("/"); };

  /* dashboard */
  Z.route("/account", guard(() => {
    const u = S.user, os = Z.myOrders(), as = Z.myAddresses(), def = as.find((a) => a.isDefault) || as[0];
    const inner = `<div class="statgrid"><div class="stat"><b>${os.length}</b><span>Orders placed</span></div><div class="stat"><b>${as.length}</b><span>Saved addresses</span></div><div class="stat"><b>${S.wish.length}</b><span>Wishlist items</span></div></div>
<div class="panel"><div class="row-between"><h2 class="h-sm">Recent orders</h2>${os.length ? `<a href="#/account/orders">View all</a>` : ""}</div>${os.length ? `<ul class="olist">${os.slice(0, 3).map((o) => `<li><div><b>${o.id}</b><small>${Z.fmtDate(o.placedAt)} · ${o.items.length} ${o.items.length === 1 ? "item" : "items"}</small></div>${pill(o)}<b>${BD(o.total)}</b><a class="btn btn-outline btn-sm" href="#/account/orders/${o.id}">View</a></li>`).join("")}</ul>` : `<div class="empty-state flat">${icon("box", 40)}<h3>No orders yet</h3><p>When you place an order it appears here, with live tracking.</p><a class="btn btn-accent" href="#/shop">Shop jerseys</a></div>`}</div>
<div class="two"><div class="panel"><h2 class="h-sm">Default delivery address</h2>${def ? `${Z.addrBlock(def)}<a href="#/account/addresses">Manage addresses</a>` : `<p class="muted">You have no saved addresses yet. Add one to speed up checkout.</p><a class="btn btn-outline" href="#/account/addresses">Add an address</a>`}</div>
<div class="panel"><h2 class="h-sm">Account</h2><p><b>${esc(u.name)}</b><br>${esc(u.email)}<br>${esc(u.phone)}</p><a href="#/account/profile">Edit profile</a></div></div>`;
    return { title: "My account", nav: "account", html: shell("dash", `Welcome back, ${esc(u.name.split(" ")[0])}`, inner) };
  }));

  /* orders */
  Z.route("/account/orders", guard(() => {
    const os = Z.myOrders();
    const inner = os.length ? `<div class="panel"><div class="table-scroll"><table class="data orders"><thead><tr><th scope="col">Order</th><th scope="col">Date</th><th scope="col">Items</th><th scope="col">Total</th><th scope="col">Status</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead><tbody>${os.map((o) => `<tr><th scope="row">${o.id}</th><td>${Z.fmtDate(o.placedAt)}</td><td>${o.items.map((i) => esc(Z.byId(i.pid).club) + " · " + i.size).join(", ")}</td><td>${BD(o.total)}</td><td>${pill(o)}</td><td><a href="#/account/orders/${o.id}">View</a></td></tr>`).join("")}</tbody></table></div></div>`
      : `<div class="panel empty-state">${icon("box", 48)}<h2 class="h-md">No orders yet</h2><p>Your orders will show up here once you place one.</p><a class="btn btn-accent" href="#/shop">Start shopping</a></div>`;
    return { title: "Orders", nav: "account", html: shell("orders", "Order history", inner) };
  }));
  Z.route("/account/orders/:id", guard(({ params }) => {
    const o = Z.myOrders().find((x) => x.id === params.id); if (!o) return Z.notFound();
    const inner = `<p><a href="#/account/orders">← All orders</a></p><div class="panel"><div class="row-between wrap-m"><div><h2 class="display h-md">${o.id}</h2><p class="muted">Placed ${Z.fmtDate(o.placedAt)}</p></div>${pill(o)}</div>${Z.orderItems(o)}${Z.orderTotals(o)}</div>
<div class="two"><div class="panel"><h3 class="h-sm">Delivery address</h3>${Z.addrBlock(o.address)}<p class="kv"><span>Payment</span><b>${esc(Z.payLabel(o))}</b></p></div><div class="panel"><h3 class="h-sm">Progress</h3>${Z.timeline(o)}</div></div>
<p class="row-gap"><a class="btn btn-accent" href="#/track?id=${o.id}">Track order</a><button type="button" class="btn btn-outline" data-action="reorder" data-id="${o.id}">Order again</button><a class="btn btn-ghost" href="#/contact">Need help?</a></p><p class="hint">All sales are final. See the <a href="#/returns">returns &amp; refunds policy</a>.</p>`;
    return { title: o.id, nav: "account", html: shell("orders", "Order details", inner) };
  }));
  Z.actions.reorder = (el) => {
    const o = Z.myOrders().find((x) => x.id === el.dataset.id); if (!o) return; let n = 0, skip = 0;
    o.items.forEach((i) => { const p = Z.byId(i.pid); if (p && Z.hasSize(p, i.size)) { Z.addLine({ pid: i.pid, size: i.size, version: i.version, qty: i.qty, name: i.name, num: i.num }); n++; } else skip++; });
    Z.renderCartDrawer(); if (n) { Z.openDrawer("cartDrawer"); } Z.toast(skip ? `${n} added. ${skip} sold out and skipped.` : "Items added to your cart", skip ? "warn" : "");
  };

  /* addresses */
  const addrFormHTML = (a) => {
    const f = a || { id: "", label: "Home", name: S.user.name, phone: S.user.phone, division: "Dhaka", district: "Dhaka", area: "", street: "", isDefault: !Z.myAddresses().length };
    return `<form data-form="addr" novalidate><input type="hidden" name="id" value="${f.id}">
${Z.field({ id: "adLabel", name: "label", label: "Label", type: "select", value: f.label, options: ["Home", "Office", "Other"].map((x) => ({ v: x, l: x })) })}
<div class="two">${Z.field({ id: "adName", name: "name", label: "Full name", value: f.name, ac: "name" })}${Z.field({ id: "adPhone", name: "phone", label: "Mobile number", type: "tel", value: f.phone, ac: "tel" })}</div>
<div class="two">${Z.field({ id: "adDiv", name: "division", label: "Division", type: "select", value: f.division, options: Object.keys(Z.GEO).map((x) => ({ v: x, l: x })), attrs: 'data-change="addrDiv"' })}${Z.field({ id: "adDist", name: "district", label: "District", type: "select", value: f.district, options: Z.GEO[f.division].map((x) => ({ v: x, l: x })) })}</div>
${Z.field({ id: "adArea", name: "area", label: "Area / thana", value: f.area })}${Z.field({ id: "adStreet", name: "street", label: "Street address", value: f.street, ph: "House, road, landmark" })}
<label class="check"><input type="checkbox" name="isDefault"${f.isDefault ? " checked" : ""}> <span>Use as my default delivery address</span></label>
<div class="co-actions"><button type="button" class="btn btn-outline" data-modal-close>Cancel</button><button class="btn btn-accent">Save address</button></div></form>`;
  };
  Z.inputs.addrDiv = (el) => { const s = $("#adDist"); s.innerHTML = Z.GEO[el.value].map((d) => `<option>${d}</option>`).join(""); };
  Z.route("/account/addresses", guard(() => {
    const as = Z.myAddresses();
    const inner = `<div class="row-between wrap-m"><p class="muted">Saved addresses are reused at checkout. Delivery is ${BD(C.SHIP.dhaka)} inside Dhaka and ${BD(C.SHIP.outside)} outside.</p><button type="button" class="btn btn-accent" data-action="addrNew">${icon("plus", 18)} Add address</button></div>
${as.length ? `<div class="two addr-grid">${as.map((a) => `<div class="panel addr-panel"><div class="row-between"><span class="tag">${esc(a.label)}</span>${a.isDefault ? `<span class="tag ok">Default</span>` : ""}</div>${Z.addrBlock(a)}<p class="row-gap"><button type="button" class="linklike" data-action="addrEdit" data-id="${a.id}">Edit</button>${a.isDefault ? "" : `<button type="button" class="linklike" data-action="addrDefault" data-id="${a.id}">Set as default</button>`}<button type="button" class="linklike danger" data-action="addrDelete" data-id="${a.id}">Delete</button></p></div>`).join("")}</div>`
        : `<div class="panel empty-state">${icon("pin", 48)}<h2 class="h-md">No saved addresses</h2><p>Add an address once and checkout fills it in for you.</p></div>`}`;
    return { title: "Addresses", nav: "account", html: shell("addresses", "Addresses", inner) };
  }));
  Z.actions.addrNew = () => Z.modal({ title: "Add address", html: addrFormHTML() });
  Z.actions.addrEdit = (el) => Z.modal({ title: "Edit address", html: addrFormHTML(Z.myAddresses().find((a) => a.id === el.dataset.id)) });
  Z.actions.addrDefault = (el) => { Z.myAddresses().forEach((a) => (a.isDefault = a.id === el.dataset.id)); Z.save(); Z.render(true); Z.toast("Default address updated"); };
  Z.actions.addrDelete = (el) => Z.modal({ title: "Delete this address?", html: `<p>This removes the address from your account. You can add it again later.</p><div class="co-actions"><button type="button" class="btn btn-outline" data-modal-close>Keep address</button><button type="button" class="btn btn-danger" data-action="addrDeleteOk" data-id="${el.dataset.id}">Delete address</button></div>` });
  Z.actions.addrDeleteOk = (el) => {
    const was = Z.myAddresses().find((a) => a.id === el.dataset.id); S.addresses = S.addresses.filter((a) => a.id !== el.dataset.id);
    if (was && was.isDefault) { const n = Z.myAddresses()[0]; if (n) n.isDefault = true; }
    Z.save(); Z.closeModal(); Z.render(true); Z.toast("Address deleted");
  };
  Z.forms.addr = (f) => {
    const d = Z.formData(f), e = {};
    if ((d.name || "").length < 2) e.name = "Enter the recipient’s full name.";
    if (!Z.V.phone(d.phone || "")) e.phone = "Enter a valid mobile number, like 01712345678.";
    if (!(d.area || "")) e.area = "Enter your area or thana.";
    if ((d.street || "").length < 5) e.street = "Enter your house, road and landmark (at least 5 characters).";
    if (!Z.showErrors(f, e)) return;
    const mine = Z.myAddresses(), isDef = !!d.isDefault || !mine.length || (mine.length === 1 && mine[0].id === d.id);
    if (isDef) mine.forEach((a) => (a.isDefault = false));
    const rec = { id: d.id || "a" + Date.now(), uid: S.user.id, label: d.label, name: d.name, phone: Z.normPhone(d.phone), division: d.division, district: d.district, area: d.area, street: d.street, isDefault: isDef };
    if (d.id) S.addresses = S.addresses.map((a) => (a.id === d.id ? rec : a)); else S.addresses.push(rec);
    Z.save(); Z.closeModal(); Z.render(true); Z.toast(d.id ? "Address updated" : "Address added");
  };

  /* profile + settings */
  Z.route("/account/profile", guard(() => {
    const u = S.user;
    const inner = `<div class="panel"><h2 class="h-sm">Profile information</h2><form data-form="profile" novalidate><div class="two">${Z.field({ id: "pfName", name: "name", label: "Full name", value: u.name, ac: "name" })}${Z.field({ id: "pfPhone", name: "phone", label: "Mobile number", type: "tel", value: u.phone, ac: "tel" })}</div>${Z.field({ id: "pfEmail", name: "email", label: "Email", type: "email", value: u.email, ac: "email" })}<button class="btn btn-accent">Save changes</button></form></div>`;
    return { title: "Profile", nav: "account", html: shell("profile", "Profile", inner) };
  }));
  Z.forms.profile = (f) => {
    const d = Z.formData(f), e = {};
    if ((d.name || "").length < 2) e.name = "Enter your full name.";
    if (!Z.V.phone(d.phone || "")) e.phone = "Enter a valid mobile number, like 01712345678.";
    if (!Z.V.email(d.email || "")) e.email = "Enter a valid email address.";
    if (!Z.showErrors(f, e)) return;
    Object.assign(S.user, { name: d.name, phone: Z.normPhone(d.phone), email: d.email });
    const acc = S.accounts.find((a) => a.id === S.user.id); if (acc) Object.assign(acc, S.user);
    Z.save(); Z.renderChrome(); Z.toast("Profile saved");
  };
  Z.route("/account/settings", guard(() => {
    const n = S.notify;
    const inner = `<div class="panel"><h2 class="h-sm">Change password</h2><form data-form="pw" novalidate><div class="stack-sm">${Z.field({ id: "pwOld", name: "old", label: "Current password", type: "password", ac: "current-password" })}${Z.field({ id: "pwNew", name: "nw", label: "New password", type: "password", ac: "new-password", hint: "At least 8 characters." })}${Z.field({ id: "pwNew2", name: "nw2", label: "Confirm new password", type: "password", ac: "new-password" })}</div>${showPw("pwOld,pwNew,pwNew2")}<button class="btn btn-accent">Update password</button></form><p class="sim-flag">${icon("info", 16)} Simulated. Passwords are never stored in this demo.</p></div>
<div class="panel"><h2 class="h-sm">Notifications</h2><label class="switch"><input type="checkbox" data-change="notify" data-k="orders"${n.orders ? " checked" : ""}><span>Order updates by SMS or email</span></label><label class="switch"><input type="checkbox" data-change="notify" data-k="offers"${n.offers ? " checked" : ""}><span>Drops, restocks and offers</span></label></div>
<div class="panel"><h2 class="h-sm">Demo data</h2><p class="muted">Clear the cart, orders, addresses and accounts saved in this browser.</p><button type="button" class="btn btn-outline" data-action="resetDemo">Reset demo data</button></div>`;
    return { title: "Settings", nav: "account", html: shell("settings", "Account settings", inner) };
  }));
  Z.forms.pw = (f) => {
    const d = Z.formData(f), e = {};
    if ((d.old || "").length < 6) e.old = "Enter your current password.";
    if ((d.nw || "").length < 8) e.nw = "Password must be at least 8 characters.";
    if (d.nw2 !== d.nw) e.nw2 = "Passwords do not match.";
    if (!Z.showErrors(f, e)) return; f.reset(); Z.toast("Password updated (simulated)");
  };
  Z.inputs.notify = (el) => { S.notify[el.dataset.k] = el.checked; Z.save(); Z.toast("Preference saved"); };
  Z.actions.resetDemo = () => Z.modal({ title: "Reset demo data?", html: `<p>This clears everything saved in this browser for the demo and logs you out.</p><div class="co-actions"><button type="button" class="btn btn-outline" data-modal-close>Cancel</button><button type="button" class="btn btn-danger" data-action="resetOk">Reset everything</button></div>` });
  Z.actions.resetOk = () => { Z.reset(); location.hash = "#/"; location.reload(); };

  /* ================= WISHLIST ================= */
  Z.route("/wishlist", () => {
    const items = S.wish.map(Z.byId).filter(Boolean);
    const html = `<section class="wrap page-pad"><h1 class="display h-lg">My wishlist ${items.length ? `<span class="muted-n">${items.length} ${items.length === 1 ? "jersey" : "jerseys"}</span>` : ""}</h1>${items.length ? `<div class="grid">${items.map((p) => Z.card(p, { shop: true })).join("")}</div>` : `<div class="panel empty-state">${icon("heart", 48)}<h2 class="h-md">Nothing saved yet</h2><p>Tap the heart on any jersey to save it here for later.</p><a class="btn btn-accent" href="#/shop">Browse jerseys</a></div>`}</section>`;
    return { title: "Wishlist", nav: "wishlist", html };
  });
})();
