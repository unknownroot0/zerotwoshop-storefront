/* ZeroTwoShop — contact, about, FAQ, policies, size guide */
(function () {
  "use strict";
  const Z = window.ZTS, C = Z.CONFIG, { $, $$, esc, BD, icon } = Z;

  const draftNote = `<p class="draft-note">${icon("info", 16)} Draft copy for the prototype. The owner should review it (and have legal text checked) before launch.</p>`;
  const prose = (title, updated, body, nav) => ({ title, nav: nav || "", html: `<section class="wrap page-pad"><nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a><span aria-hidden="true">/</span><span aria-current="page">${title}</span></nav><div class="prose-wrap"><h1 class="display h-lg">${title}</h1>${updated ? `<p class="muted">Last updated ${updated}</p>` : ""}<div class="prose">${body}</div></div></section>` });

  /* ---------- contact ---------- */
  Z.route("/contact", () => ({ title: "Contact us", nav: "", html: `<section class="wrap page-pad"><h1 class="display h-lg">Contact us</h1><p class="lead dark">Questions about an order, a size or a delivery? Send us a message and include your order number if you have one.</p>
<div class="two-col contact"><div class="panel" id="contactPanel"><form data-form="contact" novalidate>
<div class="two">${Z.field({ id: "ctName", name: "name", label: "Your name", ac: "name" })}${Z.field({ id: "ctPhone", name: "phone", label: "Mobile number", type: "tel", ac: "tel", ph: "01XXXXXXXXX" })}</div>
${Z.field({ id: "ctEmail", name: "email", label: "Email", type: "email", ac: "email", required: false })}
<div class="two">${Z.field({ id: "ctTopic", name: "topic", label: "Topic", type: "select", value: "Order", options: ["Order", "Delivery", "Sizing", "Name & number printing", "Something else"].map((x) => ({ v: x, l: x })) })}${Z.field({ id: "ctOrder", name: "order", label: "Order number", required: false, ph: "e.g. ZTS-10523" })}</div>
${Z.field({ id: "ctMsg", name: "message", label: "Message", type: "textarea", rows: 5, hint: "Tell us what you need help with." })}
<button class="btn btn-accent btn-lg" id="ctBtn">Send message</button></form></div>
<aside class="stack"><div class="panel info-list"><h2 class="h-sm">Get in touch</h2><p>${icon("mail", 20)} <span><b>Email</b><br>hello@zerotwoshop.xyz</span></p><p>${icon("phone", 20)} <span><b>Phone</b><br>Owner to supply</span></p><p>${icon("pin", 20)} <span><b>Location</b><br>Dhaka, Bangladesh</span></p></div>
<div class="panel"><h2 class="h-sm">Quick answers</h2><ul class="plain"><li><a href="#/track">Where is my order?</a></li><li><a href="#/faq">How does Cash on Delivery work?</a></li><li><a href="#/size-guide">Which size should I choose?</a></li><li><a href="#/returns">Returns and refunds</a></li></ul></div></aside></div></section>` }));
  Z.forms.contact = (f) => {
    const d = Z.formData(f), e = {};
    if ((d.name || "").length < 2) e.name = "Enter your name.";
    if (!Z.V.phone(d.phone || "")) e.phone = "Enter a valid mobile number, like 01712345678.";
    if (d.email && !Z.V.email(d.email)) e.email = "Enter a valid email address, or leave it empty.";
    if ((d.message || "").length < 10) e.message = "Write a short message (at least 10 characters).";
    if (!Z.showErrors(f, e)) return;
    Z.busy($("#ctBtn"), true, "Sending…");
    setTimeout(() => { $("#contactPanel").innerHTML = `<div class="empty-state flat">${icon("check", 44)}<h2 class="h-md">Message sent</h2><p>Thanks, ${esc(d.name.split(" ")[0])}. We will reply using the details you gave.</p><p class="sim-flag">${icon("info", 16)} Simulated. No message is sent from this demo.</p><p class="row-gap center"><a class="btn btn-accent" href="#/shop">Continue shopping</a></p></div>`; }, 700);
  };

  /* ---------- about ---------- */
  Z.route("/about", () => ({ title: "About us", nav: "", html: `<section class="about-hero on-dark"><div class="wrap"><h1 class="display h-xl">Football kit,<br>honestly sold.</h1><p class="lead">ZeroTwoShop brings player-version football jerseys from the world’s biggest clubs and national teams to fans across Bangladesh.</p></div></section>
<section class="sec"><div class="wrap"><div class="values">
<div>${icon("shield", 30)}<h2 class="h-sm">Quality checked</h2><p>Every jersey is inspected before dispatch. Player-version spec, imported finish.</p></div>
<div>${icon("cash", 30)}<h2 class="h-sm">Cash on delivery</h2><p>Pay at your door. Online payment is there if you prefer it, but never required.</p></div>
<div>${icon("eye", 30)}<h2 class="h-sm">Check before you pay</h2><p>Open the parcel with the courier and check your jersey before you hand over any money.</p></div>
<div>${icon("info", 30)}<h2 class="h-sm">Clear pricing</h2><p>Delivery is ${BD(C.SHIP.dhaka)} inside Dhaka and ${BD(C.SHIP.outside)} outside. Large sizes add ${BD(C.XL_FEE)}. You see every charge before you pay.</p></div></div>
<div class="about-cta"><h2 class="display h-md">Find your kit</h2><p class="row-gap"><a class="btn btn-accent" href="#/shop">Shop jerseys</a><a class="btn btn-outline" href="#/contact">Contact us</a></p></div></div></section>` }));

  /* ---------- FAQ ---------- */
  let FQ = { g: "All", q: "" };
  const faqList = () => { const q = FQ.q.toLowerCase(); return Z.FAQ.filter((f) => (FQ.g === "All" || f.g === FQ.g) && (!q || (f.q + " " + f.a).toLowerCase().includes(q))); };
  const faqBody = () => { const l = faqList(); return l.length ? l.map((f) => `<details class="acc"><summary>${esc(f.q)}</summary><div><p>${esc(f.a)}</p></div></details>`).join("") : `<div class="panel empty-state flat"><h2 class="h-sm">No questions match “${esc(FQ.q)}”</h2><p>Try a different word, or <a href="#/contact">contact us</a>.</p></div>`; };
  Z.route("/faq", () => {
    FQ = { g: "All", q: "" }; const gs = ["All"].concat(Array.from(new Set(Z.FAQ.map((f) => f.g))));
    return { title: "FAQ", nav: "", html: `<section class="wrap page-pad"><nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a><span aria-hidden="true">/</span><span aria-current="page">FAQ</span></nav><div class="prose-wrap"><h1 class="display h-lg">Frequently asked questions</h1>
<div class="field"><label for="faqQ" class="sr-only">Search questions</label><input id="faqQ" type="search" placeholder="Search questions" data-input="faqQ"></div>
<div class="tabs" role="group" aria-label="Question topics">${gs.map((g) => `<button type="button" class="chip-btn${g === "All" ? " on" : ""}" data-action="faqTab" data-g="${esc(g)}" aria-pressed="${g === "All"}">${esc(g)}</button>`).join("")}</div>
<div id="faqBody" class="acc-list">${faqBody()}</div><p class="faq-more">Still need help? <a href="#/contact">Contact us</a>.</p></div></section>` };
  });
  Z.actions.faqTab = (el) => { FQ.g = el.dataset.g; $$("[data-action=faqTab]").forEach((b) => { const on = b === el; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); $("#faqBody").innerHTML = faqBody(); };
  Z.inputs.faqQ = (el) => { FQ.q = el.value.trim(); $("#faqBody").innerHTML = faqBody(); };

  /* ---------- policies ---------- */
  Z.route("/returns", () => prose("Returns & refunds", "20 December 2026", `<p class="callout">ZeroTwoShop follows a <b>strict no-return, no-refund policy</b>. All purchases are final.</p>
<h2>Before you order</h2><p>Use the <a href="#/size-guide">size guide</a> on every product page. If you are between sizes, choose the larger one. Name and number printing is made exactly as you type it, so check the spelling and number before you add it to your cart.</p>
<h2>Check your jersey on delivery</h2><p>You may open your parcel and check your jersey in front of the delivery person before you pay. If something is wrong, tell the courier at the door and contact us straight away.</p>
<h2>Exchanges and delivery changes</h2><p>If you request a delivery change or an exchange that needs extra delivery charge, that charge is payable in advance.</p>
<h2>Cancelling an order</h2><p>Contact us as soon as possible with your order number. Orders already handed to the courier cannot be changed.</p><p><a href="#/contact">Contact us</a></p>${draftNote}`));
  Z.route("/shipping", () => prose("Shipping policy", "20 December 2026", `<div class="table-scroll"><table class="data"><thead><tr><th>Area</th><th>Delivery charge</th><th>Time</th></tr></thead><tbody><tr><th scope="row">Inside Dhaka</th><td>${BD(C.SHIP.dhaka)}</td><td>1–2 working days</td></tr><tr><th scope="row">Outside Dhaka</th><td>${BD(C.SHIP.outside)}</td><td>2–4 working days</td></tr></tbody></table></div>
<h2>Dispatch</h2><p>Orders are dispatched within 24 hours. Jerseys with a name and number are printed before dispatch.</p>
<h2>Cash on delivery</h2><p>Pay the courier in cash when your order arrives. You may check your parcel before you pay.</p>
<h2>Tracking</h2><p>Use your order number on the <a href="#/track">tracking page</a> to see where your order is.</p>
<h2>Delivery changes</h2><p>If a delivery change needs extra delivery charge, that charge is payable in advance.</p>${draftNote}`));
  Z.route("/privacy", () => prose("Privacy policy", "20 December 2026", `<h2>What we collect</h2><p>When you order or create an account we collect your name, mobile number, delivery address and, if you give it, your email address. We also keep your order details so we can deliver and support your order.</p>
<h2>How we use it</h2><p>We use your details to confirm, print, pack and deliver your order, to contact you about it, and to run your account. We do not sell your personal information.</p>
<h2>Who we share it with</h2><p>We share the details a courier needs to deliver your parcel. If you pay online, the payment gateway handles your payment details. We never see or store your full card number.</p>
<h2>Storage in this demo</h2><p>This prototype stores your cart, wishlist, orders and account details in your own browser (localStorage). You can clear them at any time from Account settings.</p>
<h2>Your choices</h2><p>You can update or delete your saved addresses and profile in your account. To ask us to delete your data, <a href="#/contact">contact us</a>.</p>${draftNote}`));
  Z.route("/terms", () => prose("Terms & conditions", "20 December 2026", `<h2>Orders</h2><p>An order is placed when you confirm it at checkout. We may contact you to verify details before dispatch.</p>
<h2>Prices</h2><p>Prices are in Bangladeshi taka (৳). XXL and XXXL sizes add ${BD(C.XL_FEE)}. Delivery is ${BD(C.SHIP.dhaka)} inside Dhaka and ${BD(C.SHIP.outside)} outside Dhaka. Any name and number fee is shown before you pay.</p>
<h2>Payment</h2><p>You can pay by Cash on Delivery or, where available, online through our payment gateway.</p>
<h2>Delivery</h2><p>Delivery times are estimates. See the <a href="#/shipping">shipping policy</a>.</p>
<h2>No returns or refunds</h2><p>All sales are final. See the <a href="#/returns">returns and refunds policy</a>.</p>
<h2>Product information</h2><p>We try to show products accurately. Colours on screen can differ slightly from the jersey you receive.</p>
<h2>Changes</h2><p>We may update these terms. The version on this page applies to orders placed after it is published.</p>${draftNote}`));
  Z.route("/size-guide", () => prose("Size guide", "", `<p>Measurements are in centimetres, taken flat. If you are between sizes, choose the larger one.</p>
<div class="table-scroll"><table class="data"><thead><tr><th>Size</th><th>Chest</th><th>Length</th><th>Price</th></tr></thead><tbody>${Z.SIZE_GUIDE.map((r) => `<tr><th scope="row">${r.s}</th><td>${r.chest} cm</td><td>${r.len} cm</td><td>${r.s === "XXL" || r.s === "XXXL" ? "+" + BD(C.XL_FEE) : "Standard"}</td></tr>`).join("")}</tbody></table></div>
<h2>How to measure</h2><p>Lay a jersey you already own flat. Measure straight across the chest, just under the armpits, then from the top of the shoulder to the hem. Compare these numbers with the table.</p>
<p class="draft-note">${icon("info", 16)} These are prototype values. Replace them with the owner’s real measurements before launch.</p><p><a class="btn btn-accent" href="#/shop">Shop jerseys</a></p>`));
})();
