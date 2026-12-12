// Product page: shows one product chosen by ?id= in the link.

(function () {
  const layout = document.getElementById("product-layout");
  if (!layout) return;

  const crumbCategory = document.getElementById("crumb-category");
  const crumbCurrent = document.getElementById("crumb-current");
  const missing = document.getElementById("product-missing");

  const params = new URLSearchParams(location.search);
  const product = getProduct((params.get("id") || "").slice(0, 60));

  // Wrong or missing id: show the "not found" message and stop.
  if (!product) {
    missing.hidden = false;
    crumbCategory.parentElement.hidden = true;
    const showMissing = function () {
      crumbCurrent.textContent = t("productMissing");
      document.title = t("productMissing") + " | " + t("brand");
    };
    showMissing();
    document.addEventListener("langchange", showMissing);
    return;
  }

  const CATEGORY_KEYS = { perfumes: "navPerfumes", oud: "navOud", oils: "navOils", gifts: "navGifts", fresheners: "navFresheners" };
  const COLLECTION_KEYS = { classic: "classic", prestige: "prestige", lady: "lady", woody: "woody" };

  const photo = document.getElementById("product-photo");
  const collectionEl = document.getElementById("product-collection");
  const nameEl = document.getElementById("product-name");
  const notesEl = document.getElementById("product-notes");
  const priceEl = document.getElementById("product-price");
  const sizeBox = document.getElementById("size-options");
  const addBtn = document.getElementById("product-add");
  const wishBtn = document.getElementById("product-wish");
  const detailCategory = document.getElementById("detail-category");
  const detailCollection = document.getElementById("detail-collection");
  const related = document.getElementById("related");
  const relatedGrid = document.getElementById("related-grid");

  function currentLang() {
    return document.documentElement.lang === "ar" ? "ar" : "en";
  }

  function optionLabel(option) {
    if (typeof option.label === "string") return option.label;
    return option.label[currentLang()];
  }

  function cheapestIndex() {
    let best = 0;
    product.options.forEach(function (option, i) {
      if (option.price < product.options[best].price) best = i;
    });
    return best;
  }

  let selected = cheapestIndex();

  // The photo is made once. Only its alt text changes with the language.
  const img = document.createElement("img");
  img.src = product.image;
  img.width = 900;
  img.height = 1125;
  photo.append(img);

  wishBtn.dataset.id = product.id;

  function renderPrice() {
    const option = product.options[selected];

    const now = document.createElement("span");
    now.textContent = formatPrice(option.price);
    const parts = [now];

    if (option.oldPrice) {
      const old = document.createElement("s");
      old.className = "price-old";
      const was = document.createElement("span");
      was.className = "visually-hidden";
      was.textContent = t("priceWas") + " ";
      old.append(was, formatPrice(option.oldPrice));
      parts.push(old);
    }
    priceEl.replaceChildren(...parts);
  }

  function renderSizes() {
    const boxes = product.options.map(function (option, i) {
      const label = document.createElement("label");
      label.className = "size-option";

      const input = document.createElement("input");
      input.type = "radio";
      input.name = "size";
      input.value = i;
      input.checked = i === selected;

      const text = document.createElement("span");
      text.textContent = optionLabel(option);

      label.append(input, text);
      return label;
    });
    sizeBox.replaceChildren(...boxes);
  }

  function renderRelated() {
    const same = PRODUCTS.filter(function (p) { return p.id !== product.id && p.category === product.category; });
    const others = PRODUCTS.filter(function (p) { return p.id !== product.id && p.category !== product.category; });
    const list = same.concat(others).slice(0, 4);

    related.hidden = list.length === 0;
    relatedGrid.replaceChildren(...list.map(function (p) { return createProductCard(p); }));
  }

  function render() {
    const lang = currentLang();
    const name = product.name[lang];
    const catKey = CATEGORY_KEYS[product.category];
    const colKey = COLLECTION_KEYS[product.collection];

    img.alt = name;
    nameEl.textContent = name;
    notesEl.textContent = product.notes[lang];
    crumbCurrent.textContent = name;
    document.title = name + " | " + t("brand");

    crumbCategory.textContent = catKey ? t(catKey) : t("allProducts");
    crumbCategory.href = catKey ? "shop.html?category=" + product.category : "shop.html";
    detailCategory.textContent = catKey ? t(catKey) : "";

    collectionEl.textContent = colKey ? t(colKey) : "";
    collectionEl.hidden = !colKey;
    detailCollection.textContent = colKey ? t(colKey) : "";
    detailCollection.parentElement.hidden = !colKey;

    renderPrice();
    renderSizes();
    renderRelated();
    document.dispatchEvent(new Event("cardsrendered"));
  }

  sizeBox.addEventListener("change", function (event) {
    const value = Number(event.target.value);
    if (Number.isInteger(value) && value >= 0 && value < product.options.length) {
      selected = value;
      renderPrice();
    }
  });

  addBtn.addEventListener("click", function () {
    if (window.DaratCart) window.DaratCart.add(product.id, selected);
    const cartBtn = document.getElementById("cart-btn");
    if (cartBtn) cartBtn.click();
  });

  document.addEventListener("langchange", render);

  layout.hidden = false;
  render();
})();