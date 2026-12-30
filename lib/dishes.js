// Saara content yahan hai: naam, dishes, prices, combos, offers
export const brand = { name: "DUM GHAR", tagline: "Dum biryani, seedha handi se", hours: "Roz 12 PM – 11 PM" };

export const dishes = [
  { id: "chicken", name: "Chicken Dum", line: "Slow cooked with saffron rice", price: 260, floor: "#0f4a40", food: "#d98e32", veg: false, desc: "Long-grain basmati aur dahi-masala mein marinate kiya chicken, kesar aur tale pyaaz ke saath handi mein dum par pakaya.", shot: "Chicken Dum Biryani: golden saffron and white basmati rice, juicy bone-in chicken pieces, fried onions, mint, served in a copper handi" },
  { id: "mutton", name: "Mutton Dum", line: "Tender meat, deep masala", price: 380, floor: "#6d0f19", food: "#a85a24", veg: false, desc: "Narm mutton ke tukde, gehra masala aur kesar chawal. Dheemi aanch par der tak dum.", shot: "Mutton Dum Biryani: tender bone-in mutton pieces in saffron basmati, deep brown masala, fried onions, coriander, in a copper handi" },
  { id: "egg", name: "Egg Biryani", line: "Boiled eggs, fried onions", price: 190, floor: "#0f4a40", food: "#e0ab3c", veg: false, desc: "Masale mein bhune ubale ande, tale pyaaz aur khushboodar basmati.", shot: "Egg Biryani: halved and whole masala-roasted boiled eggs on spiced basmati, fried onions, coriander, in a brass bowl" },
  { id: "paneer", name: "Paneer Biryani", line: "Charred paneer and mint", price: 230, floor: "#14513c", food: "#cfa448", veg: true, desc: "Tandoor jaise sikey paneer ke tukde, pudina aur kesar chawal ki parat.", shot: "Paneer Biryani: charred paneer cubes, saffron basmati, mint leaves, fried onions, in a clay handi" },
  { id: "veg", name: "Veg Handi", line: "Garden vegetables, ghee rice", price: 180, floor: "#0d3d3c", food: "#c9973b", veg: true, desc: "Mausami sabziyan aur ghee wale chawal, handi mein dum.", shot: "Veg Dum Biryani: carrot, beans, peas, cauliflower and potato in saffron basmati, mint, fried onions, in a clay handi" },
];

export const sides = [
  { id: "raita", name: "Boondi Raita", line: "Cool curd, roasted jeera", price: 60, food: "#f1ead8", veg: true, desc: "Thanda dahi, boondi aur bhuna jeera. Teekhi biryani ka saathi.", shot: "Boondi raita: thick curd with boondi, roasted cumin and red chilli powder, in a small brass bowl" },
  { id: "salan", name: "Mirchi ka Salan", line: "Peanut and sesame gravy", price: 90, food: "#7d8f2c", veg: true, desc: "Moongphali, til aur badi hari mirch ki Hyderabadi gravy.", shot: "Mirchi ka salan: whole long green chillies in a brown peanut-sesame gravy with curry leaves, in a small copper bowl" },
  { id: "kebab", name: "Seekh Kebab", line: "From the coal grill", price: 180, food: "#7a3b1d", veg: false, desc: "Keeme ke seekh, koyle ki grill se, pyaaz aur hari chutney ke saath.", shot: "Seekh kebab: char-grilled minced meat skewers on a steel platter with onion rings, lemon wedges and green chutney" },
];

export const sweets = [
  { id: "phirni", name: "Kesar Phirni", line: "Set in a clay cup", price: 90, food: "#f0cf7a", veg: true, desc: "Pise chawal aur kesar doodh, mitti ke kulhad mein jamaya.", shot: "Kesar phirni: creamy saffron rice pudding set in a clay cup, pistachio slivers and saffron strands" },
  { id: "tukda", name: "Shahi Tukda", line: "Ghee toast, rabri on top", price: 110, food: "#c9782c", veg: true, desc: "Ghee mein talay bread ke tukde, upar gaadhi rabri aur mewe.", shot: "Shahi tukda: ghee-fried bread triangles topped with thick rabri, pistachio and almond slivers, on a small plate" },
  { id: "chaas", name: "Masala Chaas", line: "Salted buttermilk, chilled", price: 50, food: "#e6efd9", veg: true, desc: "Namkeen chhaas, bhuna jeera aur dhaniya. Thandi serve hoti hai.", shot: "Masala chaas: chilled spiced buttermilk in a tall steel or clay glass, roasted cumin, coriander leaves" },
];

export const combos = [
  { id: "solo", name: "Solo", serves: 1, price: 299, parts: ["chicken", "raita", "chaas"] },
  { id: "couple", name: "Couple", serves: 2, price: 649, parts: ["chicken", "mutton", "raita", "phirni"] },
  { id: "family", name: "Family", serves: 4, price: 1299, parts: ["chicken", "chicken", "mutton", "mutton", "kebab", "raita", "phirni", "phirni"] },
  { id: "party", name: "Party", serves: 12, price: 3599, parts: [..."123456"].flatMap(() => ["chicken", "mutton"]).concat("kebab", "kebab", "kebab", "salan", "salan", "raita", "raita") },
];

export const offers = [
  { id: "o-rain", mood: "rainy monsoon evening", word: "MONSOON", name: "Rainy day Chicken Dum", base: "chicken", price: 219, color: "#a50a1c" },
  { id: "o-friday", mood: "festive Friday dinner", word: "FRIDAY", name: "Friday Mutton Dum", base: "mutton", price: 329, color: "#0f5a48" },
  { id: "o-night", mood: "late night, dim lamp light", word: "MIDNIGHT", name: "Late night Egg Biryani", base: "egg", price: 149, color: "#1a1f4d" },
  { id: "o-monday", mood: "bright fresh afternoon", word: "MONDAY", name: "Monday Veg Handi", base: "veg", price: 139, color: "#7a4a08" },
  { id: "o-first", mood: "warm welcoming", word: "WELCOME", name: "First order Paneer Biryani", base: "paneer", price: 169, color: "#6b1140" },
];

export const single = [...dishes, ...sides, ...sweets];

// Order mein jo bhi ja sakta hai, id se
export const catalog = Object.fromEntries(
  [
    ...single,
    ...combos.map((c) => ({ ...c, name: `${c.name} combo`, food: "#d98e32" })),
    ...offers.map((o) => ({ ...o, food: dishes.find((d) => d.id === o.base).food })),
  ].map((x) => [x.id, x])
);

export const totalOf = (items) => Object.entries(items).reduce((s, [id, q]) => s + catalog[id].price * q, 0);
