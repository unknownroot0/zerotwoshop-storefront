/* ZeroTwoShop — catalogue and reference data.
   Products 1–9 come from the original prototype. Products 10–14 are demo catalogue
   entries added so filters, sorting and "load more" have something to work with. */
(function () {
  const Z = (window.ZTS = window.ZTS || {});

  /* kit = main colour, alt = pattern colour, trim = collar/cuffs/details.
     pattern: solid | stripes | sleeves | band. Colours stand in for real photography. */
  Z.PRODUCTS = [
    { id: 1, code: "RM-HOM", club: "Real Madrid", cat: "Club", name: "Real Madrid Home Jersey 2026-27 – Player Version", price: 1290, was: 1790, kit: "#f5f5f5", trim: "#e63946", pattern: "solid", colour: "White", num: "10", stock: "in", fresh: 3, sales: 90 },
    { id: 2, code: "RM-AWY", club: "Real Madrid", cat: "Club", name: "Real Madrid Away Jersey 2026-27 – Player Version", price: 1290, was: 1790, kit: "#1d4ed8", trim: "#ffffff", pattern: "solid", colour: "Blue", num: "5", stock: "in", fresh: 4, sales: 80 },
    { id: 3, code: "ARS-HOM", club: "Arsenal", cat: "Club", name: "Arsenal Home Jersey 2026-27 – Player Version", price: 1490, was: 1990, kit: "#e63946", alt: "#ffffff", trim: "#ffffff", pattern: "sleeves", colour: "Red", num: "7", isNew: 1, stock: "in", fresh: 1, sales: 40 },
    { id: 4, code: "FCB-HOM", club: "FC Barcelona", cat: "Club", name: "FC Barcelona Home Jersey 2026-27 – Player Version", price: 1490, was: 1990, kit: "#7c1d3f", alt: "#1e3a8a", trim: "#f5c542", pattern: "stripes", colour: "Maroon", num: "19", isNew: 1, stock: "low", fresh: 2, sales: 55, outSizes: ["XXXL"] },
    { id: 5, code: "BAN-HOM", club: "Bangladesh", cat: "National", name: "Bangladesh National Team Jersey 2026-27", price: 1190, was: 1590, kit: "#177245", trim: "#e63946", pattern: "solid", colour: "Green", num: "10", stock: "in", fresh: 5, sales: 120 },
    { id: 6, code: "ARG-HOM", club: "Argentina", cat: "National", name: "Argentina World Cup 2026 Home Jersey – Player Version", price: 1590, was: 2090, kit: "#7db8dd", alt: "#ffffff", trim: "#101010", pattern: "stripes", colour: "Sky blue", num: "10", stock: "in", fresh: 6, sales: 200 },
    { id: 7, code: "BRA-RET94", club: "Brazil", cat: "National", retro: true, name: "Brazil Home Jersey Retro 1994", price: 1790, was: 2290, kit: "#f5c542", trim: "#177245", pattern: "solid", colour: "Yellow", num: "11", stock: "in", fresh: 8, sales: 70 },
    { id: 8, code: "LIV-HOM", club: "Liverpool", cat: "Club", name: "Liverpool Home Jersey 2026-27 – Player Version", price: 1490, was: 1990, kit: "#b91c1c", trim: "#ffffff", pattern: "solid", colour: "Red", num: "11", isNew: 1, stock: "in", fresh: 2, sales: 35 },
    { id: 9, code: "MCI-RET12", club: "Manchester City", cat: "Club", retro: true, name: "Manchester City Retro Jersey 2011-12", price: 1690, was: 2190, kit: "#7db8dd", trim: "#101010", pattern: "solid", colour: "Sky blue", num: "16", stock: "out", fresh: 9, sales: 60 },
    { id: 10, code: "BAY-HOM", club: "Bayern Munich", cat: "Club", name: "Bayern Munich Home Jersey 2026-27 – Player Version", price: 1490, was: 1990, kit: "#d1202f", trim: "#ffffff", pattern: "solid", colour: "Red", num: "9", stock: "in", fresh: 7, sales: 48 },
    { id: 11, code: "PSG-HOM", club: "Paris Saint-Germain", cat: "Club", name: "Paris Saint-Germain Home Jersey 2026-27 – Player Version", price: 1490, was: 1990, kit: "#0b1f4d", alt: "#e63946", trim: "#ffffff", pattern: "band", colour: "Navy", num: "7", isNew: 1, stock: "in", fresh: 1, sales: 52 },
    { id: 12, code: "JUV-HOM", club: "Juventus", cat: "Club", name: "Juventus Home Jersey 2026-27 – Player Version", price: 1490, kit: "#f5f5f5", alt: "#101010", trim: "#101010", pattern: "stripes", colour: "White", num: "10", stock: "in", fresh: 10, sales: 30 },
    { id: 13, code: "POR-HOM", club: "Portugal", cat: "National", name: "Portugal World Cup 2026 Home Jersey – Player Version", price: 1590, was: 2090, kit: "#9b1b30", trim: "#177245", pattern: "solid", colour: "Maroon", num: "7", stock: "in", fresh: 11, sales: 85 },
    { id: 14, code: "ITA-RET82", club: "Italy", cat: "National", retro: true, name: "Italy Home Jersey Retro 1982", price: 1790, was: 2290, kit: "#1d4ed8", trim: "#ffffff", pattern: "solid", colour: "Blue", num: "20", stock: "in", fresh: 12, sales: 45 },
    /* Demo catalogue additions (ids 15+): they exist so every menu link has something to show. Replace with real stock. */
    { id: 15, code: "MUN-HOM", club: "Manchester United", cat: "Club", name: "Manchester United Home Jersey 2026-27 – Player Version", price: 1490, was: 1990, kit: "#c8102e", trim: "#101010", pattern: "solid", colour: "Red", num: "8", stock: "in", fresh: 3, sales: 88 },
    { id: 16, code: "MCI-HOM", club: "Manchester City", cat: "Club", name: "Manchester City Home Jersey 2026-27 – Player Version", price: 1490, was: 1990, kit: "#7db8dd", trim: "#ffffff", pattern: "solid", colour: "Sky blue", num: "9", isNew: 1, stock: "in", fresh: 2, sales: 64 },
    { id: 17, code: "CHE-HOM", club: "Chelsea", cat: "Club", name: "Chelsea Home Jersey 2026-27 – Player Version", price: 1490, was: 1990, kit: "#1d4ed8", trim: "#ffffff", pattern: "solid", colour: "Blue", num: "10", stock: "in", fresh: 5, sales: 41 },
    { id: 18, code: "MIL-HOM", club: "AC Milan", cat: "Club", name: "AC Milan Home Jersey 2026-27 – Player Version", price: 1490, was: 1990, kit: "#d1202f", alt: "#101010", trim: "#101010", pattern: "stripes", colour: "Red", num: "10", stock: "in", fresh: 6, sales: 38 },
    { id: 19, code: "INT-HOM", club: "Inter Milan", cat: "Club", name: "Inter Milan Home Jersey 2026-27 – Player Version", price: 1490, was: 1990, kit: "#1d4ed8", alt: "#101010", trim: "#f5c542", pattern: "stripes", colour: "Blue", num: "10", stock: "low", fresh: 7, sales: 36 },
    { id: 20, code: "BVB-HOM", club: "Borussia Dortmund", cat: "Club", name: "Borussia Dortmund Home Jersey 2026-27 – Player Version", price: 1490, was: 1990, kit: "#f5c542", trim: "#101010", pattern: "solid", colour: "Yellow", num: "9", stock: "in", fresh: 8, sales: 33 },
    { id: 21, code: "ATM-HOM", club: "Atlético Madrid", cat: "Club", name: "Atlético Madrid Home Jersey 2026-27 – Player Version", price: 1490, was: 1990, kit: "#e63946", alt: "#f5f5f5", trim: "#1d4ed8", pattern: "stripes", colour: "Red", num: "19", stock: "in", fresh: 9, sales: 29 },
    { id: 22, code: "ENG-HOM", club: "England", cat: "National", name: "England World Cup 2026 Home Jersey – Player Version", price: 1590, was: 2090, kit: "#f5f5f5", trim: "#0b1f4d", pattern: "solid", colour: "White", num: "9", isNew: 1, stock: "in", fresh: 1, sales: 95 },
    { id: 23, code: "FRA-HOM", club: "France", cat: "National", name: "France World Cup 2026 Home Jersey – Player Version", price: 1590, was: 2090, kit: "#0b1f4d", trim: "#e63946", pattern: "solid", colour: "Navy", num: "10", stock: "in", fresh: 4, sales: 92 },
    { id: 24, code: "ESP-HOM", club: "Spain", cat: "National", name: "Spain World Cup 2026 Home Jersey – Player Version", price: 1590, was: 2090, kit: "#d1202f", trim: "#f5c542", pattern: "solid", colour: "Red", num: "19", stock: "in", fresh: 4, sales: 70 },
    { id: 25, code: "GER-HOM", club: "Germany", cat: "National", name: "Germany World Cup 2026 Home Jersey – Player Version", price: 1590, was: 2090, kit: "#f5f5f5", trim: "#101010", pattern: "solid", colour: "White", num: "10", stock: "in", fresh: 5, sales: 66 },
    { id: 26, code: "NED-HOM", club: "Netherlands", cat: "National", name: "Netherlands World Cup 2026 Home Jersey – Player Version", price: 1590, was: 2090, kit: "#f58220", trim: "#101010", pattern: "solid", colour: "Orange", num: "4", stock: "in", fresh: 6, sales: 52 },
    { id: 27, code: "BRA-HOM", club: "Brazil", cat: "National", name: "Brazil World Cup 2026 Home Jersey – Player Version", price: 1590, was: 2090, kit: "#f5c542", trim: "#177245", pattern: "solid", colour: "Yellow", num: "10", stock: "in", fresh: 2, sales: 110 },
  ];

  /* Menu taxonomy. The mega-menu, filters and category pages are all built from these plus each product's "club".
     Add a club to a league here to place it in the menu; clubs not listed appear under "More clubs". */
  Z.LEAGUES = {
    "Premier League": ["Manchester United", "Manchester City", "Liverpool", "Arsenal", "Chelsea"],
    "La Liga": ["Real Madrid", "FC Barcelona", "Atlético Madrid"],
    "Serie A": ["Juventus", "AC Milan", "Inter Milan"],
    "Bundesliga": ["Bayern Munich", "Borussia Dortmund"],
    "Ligue 1": ["Paris Saint-Germain"],
  };
  Z.LEAGUE_OF = {};
  Object.keys(Z.LEAGUES).forEach((l) => Z.LEAGUES[l].forEach((c) => (Z.LEAGUE_OF[c] = l)));
  /* National teams that get a "World Cup 2026" kit in the shop (demo list; the owner decides). */
  Z.WC_TEAMS = ["Argentina", "Brazil", "England", "France", "Germany", "Netherlands", "Portugal", "Spain"];
  Z.PRODUCTS.forEach((p) => {
    p.league = p.cat === "Club" ? Z.LEAGUE_OF[p.club] || "More clubs" : "National";
    p.wc = p.cat === "National" && !p.retro && Z.WC_TEAMS.includes(p.club);
  });

  /* Demo reviews. Every product shows a deterministic subset (see ZTS.reviewsFor). */
  Z.REVIEWS = [
    { n: "Arif H.", city: "Dhaka", r: 5, d: "2026-12-14", size: "L", t: "Player version quality is exactly like the match kits. Size chart was spot on — went true to size." },
    { n: "Tanvir R.", city: "Chattogram", r: 5, d: "2026-12-09", size: "M", t: "অর্ডার করেছিলাম নাম আর নম্বর প্রিন্ট সহ। কোরিয়ার সামনে খুলে দেখে ক্যাশ পেমেন্ট করলাম, একদম ঝামেলা ছাড়া।" },
    { n: "Nusrat J.", city: "Khulna", r: 4, d: "2026-12-02", size: "XXL", t: "ঢাকার বাইরে ৩ দিন লেগেছিল, বলা সময়মতোই। XXL ফিট একটু বড় — সাইজ গাইডটা দেখে নিলে ভালো হয়।" },
    { n: "Sabbir A.", city: "Sylhet", r: 5, d: "2026-11-27", size: "XL", t: "The crest is heat-sealed and sharp. Fabric feels light and breathable. Wore it to the match day." },
    { n: "Mehnaz K.", city: "Rajshahi", r: 4, d: "2026-11-21", size: "S", t: "প্লেয়ার ভার্সনে ফিট স্লিম, মাঝামাঝি সাইজে থাকলে এক সাইজ আপ নেবেন। প্রিন্টিং একদম পরিষ্কার হয়েছে।" },
    { n: "Rafi M.", city: "Dhaka", r: 5, d: "2026-11-18", size: "M", t: "Arrived next day inside Dhaka. Opened the parcel in front of the courier, everything was right." },
    { n: "Tasnim F.", city: "Cumilla", r: 5, d: "2026-11-11", size: "L", t: "ভাইকে গিফট দিয়েছিলাম, ও অনেক খুশি হয়েছে। প্যাকেজিংও পরিপাটি, জার্সিতে কোনো ভাঁজও ছিল না।" },
    { n: "Imran S.", city: "Gazipur", r: 4, d: "2026-11-05", size: "XL", t: "Good value for a player edition. I wish there were more colourways, but the quality is solid." },
    { n: "Farhana B.", city: "Rangpur", r: 5, d: "2026-10-29", size: "M", t: "ক্যাশ অন ডেলিভারিতে অর্ডার করা খুব সহজ ছিল। ছবিতে আর সাইজ গাইডে যেমন দেখাছিল তেমনই পেয়েছি।" },
  ];

  Z.COUPONS = {
    ZERO10: { type: "pct", value: 10, min: 0, label: "10% off your order" },
    GOAL150: { type: "flat", value: 150, min: 2500, label: "৳150 off orders over ৳2,500" },
  };

  Z.SIZES = ["S", "M", "L", "XL", "XXL", "XXXL"];
  /* Prototype values — replace with the owner's real measurements. */
  Z.SIZE_GUIDE = [
    { s: "S", chest: 51, len: 69 }, { s: "M", chest: 54, len: 71 }, { s: "L", chest: 57, len: 73 },
    { s: "XL", chest: 60, len: 75 }, { s: "XXL", chest: 63, len: 77 }, { s: "XXXL", chest: 66, len: 79 },
  ];

  Z.GEO = {
    Dhaka: ["Dhaka", "Faridpur", "Gazipur", "Gopalganj", "Kishoreganj", "Madaripur", "Manikganj", "Munshiganj", "Narayanganj", "Narsingdi", "Rajbari", "Shariatpur", "Tangail"],
    Chattogram: ["Bandarban", "Brahmanbaria", "Chandpur", "Chattogram", "Cumilla", "Cox's Bazar", "Feni", "Khagrachhari", "Lakshmipur", "Noakhali", "Rangamati"],
    Rajshahi: ["Bogura", "Chapainawabganj", "Joypurhat", "Naogaon", "Natore", "Pabna", "Rajshahi", "Sirajganj"],
    Khulna: ["Bagerhat", "Chuadanga", "Jashore", "Jhenaidah", "Khulna", "Kushtia", "Magura", "Meherpur", "Narail", "Satkhira"],
    Barishal: ["Barguna", "Barishal", "Bhola", "Jhalokati", "Patuakhali", "Pirojpur"],
    Sylhet: ["Habiganj", "Moulvibazar", "Sunamganj", "Sylhet"],
    Rangpur: ["Dinajpur", "Gaibandha", "Kurigram", "Lalmonirhat", "Nilphamari", "Panchagarh", "Rangpur", "Thakurgaon"],
    Mymensingh: ["Jamalpur", "Mymensingh", "Netrokona", "Sherpur"],
  };

  Z.FAQ = [
    { g: "Ordering", q: "How do I order?", a: "Pick a jersey, choose your size, add an optional name and number, then add it to your cart. At checkout enter your delivery details, choose a payment method and review your order before you place it." },
    { g: "Ordering", q: "Do I need an account to order?", a: "No. You can check out as a guest. An account lets you save delivery addresses, see your order history and keep a wishlist." },
    { g: "Ordering", q: "Can I add a name and number?", a: "Yes. Type the name (up to 14 letters) and a number from 0 to 99 on the product page. The back preview updates as you type, and the print is made exactly as you type it. Printing is free in this demo; the final fee is set by the owner." },
    { g: "Delivery & COD", q: "How does Cash on Delivery work?", a: "Choose Cash on Delivery at checkout. You pay the courier in cash when your order arrives. No online payment is needed." },
    { g: "Delivery & COD", q: "How much is delivery and how long does it take?", a: "Inside Dhaka is ৳80 and takes 1–2 working days. Outside Dhaka is ৳150 and takes 2–4 working days. We dispatch within 24 hours." },
    { g: "Delivery & COD", q: "Can I check my jersey before paying?", a: "Yes. You may open the parcel and check your jersey in front of the delivery person before you pay." },
    { g: "Delivery & COD", q: "Can I change my delivery details after ordering?", a: "Contact us as soon as possible. If a delivery change or exchange needs an extra delivery charge, that charge is payable in advance." },
    { g: "Sizing & printing", q: "How do I choose my size?", a: "Use the size guide on every product page. Sizes run S to XXXL. XXL and XXXL add ৳500. If you are between sizes, choose the larger one." },
    { g: "Sizing & printing", q: "What is the difference between Player and Fan version?", a: "The player version is the match-spec edition with engineered breathable fabric and a heat-sealed crest and sponsor. The fan version is a lower-priced option (৳300 less in this demo). The owner confirms the exact differences before launch." },
    { g: "Returns", q: "Can I return or exchange a jersey?", a: "ZeroTwoShop follows a strict no-return, no-refund policy. All purchases are final, so please use the size guide before ordering and check your jersey with the courier on delivery." },
    { g: "Payments", q: "Which online payment methods are available?", a: "Online payment goes through PipraPay. bKash, Nagad and card appear only if the live gateway supports them. In this demo the payment page is simulated." },
  ];

  Z.POPULAR_SEARCHES = ["Real Madrid", "Argentina", "Bangladesh", "Retro", "Barcelona", "Arsenal"];
  /* Bengali search aliases so Bangla queries match English product data (and vice versa). */
  Z.SEARCH_ALIAS = [
    ["রিয়েল মাদ্রিদ", "real madrid"], ["আর্জেন্টিনা", "argentina"], ["বাংলাদেশ", "bangladesh"],
    ["ব্রাজিল", "brazil"], ["বার্সেলোনা", "barcelona"], ["আর্সেনাল", "arsenal"], ["রেট্রো", "retro"],
    ["লিভারপুল", "liverpool"], ["মানচেস্টার সিটি", "manchester city"], ["ম্যানচেস্টার সিটি", "manchester city"],
    ["মানচেস্টার ইউনাইটেড", "manchester united"], ["ম্যানচেস্টার ইউনাইটেড", "manchester united"],
    ["বায়ার্ন", "bayern"], ["পিএসজি", "psg paris"], ["পর্তুগাল", "portugal"], ["ইতালি", "italy"],
    ["ইংল্যান্ড", "england"], ["ফ্রান্স", "france"], ["স্পেন", "spain"], ["জার্মানি", "germany"],
    ["নেদারল্যান্ডস", "netherlands"], ["চেলসি", "chelsea"], ["মিলান", "milan"], ["ডর্টমুন্ড", "dortmund"],
    ["অ্যাটলেটিকো", "atletico"], ["য়ুভেন্টাস", "juventus"], ["ওয়ার্ল্ড কাপ", "world cup"], ["সেল", "sale"],
  ];
})();
