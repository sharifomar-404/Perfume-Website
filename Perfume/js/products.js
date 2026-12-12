// ===== Products =====
const PRODUCTS = [
  {
    id: "misk-al-layl",
    name: { en: "Misk Al Layl", ar: "مسك الليل" },
    notes: { en: "Musk, rose, vanilla", ar: "مسك، ورد، فانيلا" },
    category: "perfumes",
    type: null,
    gender: "women",
    collection: "lady",
    giftFor: ["her"],
    tags: ["bestseller"],
    options: [
      { label: "50ml", price: 180 },
      { label: "100ml", price: 245 }
    ],
    barcode: "6280000000017",
    image: "assets/images/Misk-al-layl.jpeg"
  },
  {
    id: "oud-hijazi",
    name: { en: "Oud Hijazi", ar: "عود حجازي" },
    notes: { en: "Oud, saffron, leather", ar: "عود، زعفران، جلد" },
    category: "perfumes",
    type: null,
    gender: "men",
    collection: "prestige",
    giftFor: ["him"],
    tags: ["bestseller"],
    options: [
      { label: "50ml", price: 290 },
      { label: "100ml", price: 390 }
    ],
    barcode: "6280000000024",
    image: "assets/images/Oud-al-hijazi.jpeg"
  },
  {
    id: "amber-corniche",
    name: { en: "Amber Corniche", ar: "عنبر الكورنيش" },
    notes: { en: "Amber, sea salt, cedar", ar: "عنبر، ملح البحر، أرز" },
    category: "perfumes",
    type: null,
    gender: "unisex",
    collection: "woody",
    giftFor: ["him", "her"],
    tags: ["new", "offer"],
    options: [
      { label: "50ml", price: 180, oldPrice: 220 },
      { label: "100ml", price: 280, oldPrice: 320 }
    ],
    barcode: "6280000000031",
    image: "assets/images/Amber-corniche.jpeg"
  },
  {
    id: "ward-taifi",
    name: { en: "Ward Taifi", ar: "ورد طائفي" },
    notes: { en: "Taif rose, oud, musk", ar: "ورد طائفي، عود، مسك" },
    category: "perfumes",
    type: null,
    gender: "women",
    collection: "classic",
    giftFor: ["her", "wedding"],
    tags: ["bestseller", "offer"],
    options: [
      { label: "50ml", price: 200, oldPrice: 235 },
      { label: "100ml", price: 272, oldPrice: 320 }
    ],
    barcode: "6280000000048",
    image: "assets/images/Ward-taifi.jpeg"
  },
  {
    id: "dehn-al-ameer",
    name: { en: "Dehn Al Ameer", ar: "دهن الأمير" },
    notes: { en: "Aged oud oil, deep and smoky", ar: "دهن عود معتّق، عميق ودخاني" },
    category: "oils",
    type: "dehn-oud",
    gender: "men",
    collection: null,
    giftFor: ["him", "wedding"],
    tags: ["bestseller"],
    options: [
      { label: "3ml", price: 450 },
      { label: "6ml", price: 850 }
    ],
    barcode: "6280000000055",
    image: "assets/images/Dehen-al-ameer.jpeg"
  },
  {
    id: "dukhoon-al-majlis",
    name: { en: "Dukhoon Al Majlis", ar: "دخون المجلس" },
    notes: { en: "Oud chips, rose, amber", ar: "رقائق عود، ورد، عنبر" },
    category: "oud",
    type: "dukhoon",
    gender: null,
    collection: null,
    giftFor: null,
    tags: ["new"],
    options: [
      { label: "50g", price: 95 }
    ],
    barcode: "6280000000062",
    image: "assets/images/Dkhoon.jpeg"
  },
  {
    id: "mabkhara-hijaz",
    name: { en: "Mabkhara Hijaz", ar: "مبخرة الحجاز" },
    notes: { en: "Brass and wood incense burner", ar: "مبخرة من النحاس والخشب" },
    category: "oud",
    type: "mabkhara",
    gender: null,
    collection: null,
    giftFor: ["wedding"],
    tags: ["new"],
    options: [
      { label: "One size", price: 260 }
    ],
    barcode: "6280000000079",
    image: "assets/images/mabkhara.avif"
  },
  {
    id: "sandal-drive",
    name: { en: "Sandal Drive", ar: "صندل درايف" },
    notes: { en: "Sandalwood, citrus, musk", ar: "صندل، حمضيات، مسك" },
    category: "fresheners",
    type: "car",
    gender: null,
    collection: null,
    giftFor: null,
    tags: ["new", "offer"],
    options: [
      { label: "One size", price: 36, oldPrice: 45 }
    ],
    barcode: "6280000000086",
    image: "assets/images/Sandal-drive.jpeg"
  }
];

// ===== Helpers =====
function getProduct(id) {
  return PRODUCTS.find((product) => product.id === id) || null;
}

function getProductByBarcode(code) {
  return PRODUCTS.find((product) => product.barcode === code) || null;
}

function getProductsByTag(tag) {
  return PRODUCTS.filter((product) => product.tags.includes(tag));
}

function formatPrice(amount) {
  return new Intl.NumberFormat(lang === "ar" ? "ar-SA" : "en-SA", {
    style: "currency",
    currency: "SAR",
    maximumFractionDigits: 0
  }).format(amount);
}

// ===== Product card =====
function formatPercent(fraction) {
  return new Intl.NumberFormat(lang === "ar" ? "ar-SA" : "en-SA", {
    style: "percent",
    maximumFractionDigits: 0
  }).format(fraction);
}

function lowestOption(product) {
  return product.options.reduce((lowest, option) => (option.price < lowest.price ? option : lowest));
}

function makeIcon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");

  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", `#icon-${name}`);

  svg.appendChild(use);
  return svg;
}

function makeText(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  return el;
}

function createProductCard(product) {
  const option = lowestOption(product);
  const name = product.name[lang];

  const item = document.createElement("li");
  item.className = "product-card";

  // Photo and name, linking to the product page
  const link = document.createElement("a");
  link.className = "product-link";
  link.href = `product.html?id=${encodeURIComponent(product.id)}`;

  const media = document.createElement("span");
  media.className = "product-media";

  const img = document.createElement("img");
  img.src = product.image;
  img.alt = "";
  img.width = 600;
  img.height = 750;
  img.loading = "lazy";
  img.addEventListener("error", () => img.classList.add("is-missing"));
  media.appendChild(img);

  if (option.oldPrice) {
    const off = formatPercent(1 - option.price / option.oldPrice);
    media.appendChild(makeText("span", "badge badge-offer", t("badgeOff").replace("{pct}", off)));
  } else if (product.tags.includes("new")) {
    media.appendChild(makeText("span", "badge", t("badgeNew")));
  }

  link.append(media, makeText("span", "product-name", name));

  // Notes and price
  const notes = makeText("p", "product-notes", product.notes[lang]);

  const price = document.createElement("p");
  price.className = "product-price";

  const nowText = product.options.length > 1
    ? t("fromPrice").replace("{price}", formatPrice(option.price))
    : formatPrice(option.price);

  price.appendChild(makeText("span", "price-now", nowText));

  if (option.oldPrice) {
    const old = document.createElement("s");
    old.className = "price-old";
    old.append(makeText("span", "visually-hidden", t("was") + " "), formatPrice(option.oldPrice));
    price.appendChild(old);
  }

  // Buttons
  const actions = document.createElement("div");
  actions.className = "product-actions";

  const addBtn = makeText("button", "btn btn-secondary add-btn", t("addToCart"));
  addBtn.type = "button";
  addBtn.dataset.id = product.id;

  const wishBtn = document.createElement("button");
  wishBtn.type = "button";
  wishBtn.className = "icon-btn wish-btn";
  wishBtn.dataset.id = product.id;
  wishBtn.setAttribute("aria-pressed", "false");
  wishBtn.setAttribute("aria-label", t("addToWishlist").replace("{name}", name));
  wishBtn.appendChild(makeIcon("heart"));

  actions.append(addBtn, wishBtn);

  item.append(link, notes, price, actions);
  return item;
}