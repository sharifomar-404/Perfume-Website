// Shop page: reads the link (?category=oud etc.), filters and sorts products.

(function () {
  const grid = document.getElementById("shop-grid");
  if (!grid) return;

  const form = document.getElementById("shop-filters");
  const title = document.getElementById("shop-title");
  const crumb = document.getElementById("crumb-current");
  const count = document.getElementById("shop-count");
  const empty = document.getElementById("shop-empty");
  const searchInput = document.getElementById("search-input");

  // Only these values are accepted. Each one points to its translation key.
  const ALLOWED = {
    category: { perfumes: "navPerfumes", oud: "navOud", oils: "navOils", gifts: "navGifts", fresheners: "navFresheners" },
    type: {
      oud: "oud", dukhoon: "dukhoon", mabsoos: "mabsoos", maamoul: "maamoul", mabkhara: "mabkhara",
      "dehn-oud": "dehnOud", "perfume-oil": "perfumeOils",
      air: "airFresheners", car: "carFresheners", diffuser: "diffusers"
    },
    gender: { men: "men", women: "women", unisex: "unisex" },
    for: { him: "forHim", her: "forHer", wedding: "wedding" },
    collection: { classic: "classic", prestige: "prestige", lady: "lady", woody: "woody" },
    tag: { offer: "navOffers", new: "navNew", bestseller: "navBest" },
    sort: { "price-asc": "sortPriceAsc", "price-desc": "sortPriceDesc", name: "sortName" }
  };

  function isAllowed(key, value) {
    return Object.prototype.hasOwnProperty.call(ALLOWED, key) &&
           Object.prototype.hasOwnProperty.call(ALLOWED[key], value);
  }

  function readFilters() {
    const params = new URLSearchParams(location.search);
    const result = {};
    for (const key of Object.keys(ALLOWED)) {
      const value = params.get(key);
      if (value && isAllowed(key, value)) result[key] = value;
    }
    const q = (params.get("q") || "").trim().slice(0, 60);
    if (q) result.q = q;
    return result;
  }

  let filters = readFilters();

  function currentLang() {
    return document.documentElement.lang === "ar" ? "ar" : "en";
  }

  function formatNumber(number) {
    return new Intl.NumberFormat(currentLang() === "ar" ? "ar-SA" : "en-SA").format(number);
  }

  function giftList(product) {
    return [].concat(product.giftFor || []);
  }

  function minPrice(product) {
    return Math.min(...product.options.map(function (option) { return option.price; }));
  }

  function matches(product) {
    if (filters.category === "gifts") {
      if (giftList(product).length === 0) return false;
    } else if (filters.category && product.category !== filters.category) {
      return false;
    }
    if (filters.type && product.type !== filters.type) return false;
    if (filters.gender && product.gender !== filters.gender) return false;
    if (filters.for && !giftList(product).includes(filters.for)) return false;
    if (filters.collection && product.collection !== filters.collection) return false;
    if (filters.tag && !product.tags.includes(filters.tag)) return false;
    if (filters.q) {
      const needle = filters.q.toLowerCase();
      const text = [product.name.en, product.name.ar, product.notes.en, product.notes.ar].join(" ").toLowerCase();
      if (!text.includes(needle)) return false;
    }
    return true;
  }

  function sortList(list) {
    const lang = currentLang();
    const copy = list.slice();
    if (filters.sort === "price-asc") copy.sort(function (a, b) { return minPrice(a) - minPrice(b); });
    if (filters.sort === "price-desc") copy.sort(function (a, b) { return minPrice(b) - minPrice(a); });
    if (filters.sort === "name") copy.sort(function (a, b) { return a.name[lang].localeCompare(b.name[lang], lang); });
    return copy;
  }

  function pageTitle() {
    if (filters.q) return t("resultsFor") + " \u201C" + filters.q + "\u201D";
    for (const key of ["type", "for", "tag", "collection", "category"]) {
      if (filters[key]) return t(ALLOWED[key][filters[key]]);
    }
    return t("allProducts");
  }

  function fillForm() {
    for (const name of ["category", "gender", "collection", "sort"]) {
      form.elements[name].value = filters[name] || "";
    }
    if (searchInput && filters.q) searchInput.value = filters.q;
  }

  function render() {
    const list = sortList(PRODUCTS.filter(matches));
    grid.replaceChildren(...list.map(function (product) { return createProductCard(product); }));
    empty.hidden = list.length > 0;

    const heading = pageTitle();
    title.textContent = heading;
    crumb.textContent = heading;
    document.title = heading + " | " + t("brand");

    const key = list.length === 1 ? "oneProduct" : "manyProducts";
    count.textContent = t(key).replace("{n}", formatNumber(list.length));

    document.dispatchEvent(new Event("cardsrendered"));
  }

  form.addEventListener("change", function (event) {
    const name = event.target.name;
    const value = event.target.value;
    if (!Object.prototype.hasOwnProperty.call(ALLOWED, name)) return;

    if (value && isAllowed(name, value)) {
      filters[name] = value;
    } else {
      delete filters[name];
    }

    // A new category makes the old sub-type meaningless.
    if (name === "category") {
      delete filters.type;
      delete filters.for;
    }

    const params = new URLSearchParams(filters);
    const query = params.toString();
    history.replaceState(null, "", query ? "shop.html?" + query : "shop.html");
    render();
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
  });

  document.addEventListener("langchange", render);

  fillForm();
  render();
})();