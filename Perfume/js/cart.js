// Cart for Darat Al Misk.
// Saved only in this browser (localStorage). No server, no payment.

(function () {
  const CART_KEY = "dam-cart";
  const MAX_LINES = 30;
  const MAX_QTY = 10;

  const cartList = document.getElementById("cart-items");
  const cartEmpty = document.getElementById("cart-empty");
  const cartFoot = document.getElementById("cart-foot");
  const cartSubtotal = document.getElementById("cart-subtotal");
  const cartCount = document.getElementById("cart-count");
  const cartBtn = document.getElementById("cart-btn");

  if (!cartList) return;

  function currentLang() {
    return document.documentElement.lang === "ar" ? "ar" : "en";
  }

  function formatNumber(number) {
    const locale = currentLang() === "ar" ? "ar-SA" : "en-SA";
    return new Intl.NumberFormat(locale).format(number);
  }

  function optionLabel(option) {
    if (typeof option.label === "string") return option.label;
    return option.label[currentLang()];
  }

  function cheapestIndex(product) {
    let best = 0;
    product.options.forEach(function (option, i) {
      if (option.price < product.options[best].price) best = i;
    });
    return best;
  }

  // Read the saved cart and keep only lines that make sense.
  function loadCart() {
    let saved;
    try {
      saved = JSON.parse(localStorage.getItem(CART_KEY));
    } catch (error) {
      return [];
    }
    if (!Array.isArray(saved)) return [];

    const clean = [];
    for (const line of saved.slice(0, MAX_LINES)) {
      if (!line || typeof line !== "object") continue;
      const product = getProduct(line.id);
      if (!product) continue;
      if (!Number.isInteger(line.size) || line.size < 0 || line.size >= product.options.length) continue;
      if (!Number.isInteger(line.qty) || line.qty < 1 || line.qty > MAX_QTY) continue;
      if (clean.some(function (item) { return item.id === line.id && item.size === line.size; })) continue;
      clean.push({ id: product.id, size: line.size, qty: line.qty });
    }
    return clean;
  }

  let cart = loadCart();

  function saveCart() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (error) {
      // Storage blocked or full: the cart still works until the page closes.
    }
  }

  function update() {
    saveCart();
    renderCart();
  }

  function addToCart(id, size) {
    const line = cart.find(function (item) { return item.id === id && item.size === size; });
    if (line) {
      line.qty = Math.min(line.qty + 1, MAX_QTY);
    } else if (cart.length < MAX_LINES) {
      cart.push({ id: id, size: size, qty: 1 });
    }
    update();
  }

  function changeQty(index, change) {
    const line = cart[index];
    if (!line) return;
    line.qty = Math.min(Math.max(line.qty + change, 1), MAX_QTY);
    update();
  }

  function removeLine(index) {
    if (!cart[index]) return;
    cart.splice(index, 1);
    update();
  }

  function changeSize(index, newSize) {
    const line = cart[index];
    const product = line && getProduct(line.id);
    if (!product || !Number.isInteger(newSize) || newSize < 0 || newSize >= product.options.length) return;

    const twin = cart.find(function (item, i) {
      return i !== index && item.id === line.id && item.size === newSize;
    });
    if (twin) {
      twin.qty = Math.min(twin.qty + line.qty, MAX_QTY);
      cart.splice(index, 1);
    } else {
      line.size = newSize;
    }
    update();
  }

  function makeQtyButton(symbol, action, index, label, off) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "qty-btn";
    btn.dataset.action = action;
    btn.dataset.index = index;
    btn.setAttribute("aria-label", label);
    btn.setAttribute("aria-disabled", off ? "true" : "false");
    btn.textContent = symbol;
    return btn;
  }

  function buildLine(line, index) {
    const product = getProduct(line.id);
    const option = product.options[line.size];
    const name = product.name[currentLang()];

    const li = document.createElement("li");
    li.className = "cart-item";

    const img = document.createElement("img");
    img.src = product.image;
    img.alt = "";
    img.width = 80;
    img.height = 100;

    const info = document.createElement("div");
    info.className = "cart-item-info";

    const link = document.createElement("a");
    link.className = "cart-item-name";
    link.href = "product.html?id=" + encodeURIComponent(product.id);
    link.textContent = name;

    const sizeLabel = document.createElement("label");
    sizeLabel.className = "visually-hidden";
    sizeLabel.htmlFor = "cart-size-" + index;
    sizeLabel.textContent = t("cartSize");

    const select = document.createElement("select");
    select.id = "cart-size-" + index;
    select.className = "cart-size";
    select.dataset.action = "size";
    select.dataset.index = index;
    product.options.forEach(function (opt, i) {
      const choice = document.createElement("option");
      choice.value = i;
      choice.textContent = optionLabel(opt);
      choice.selected = i === line.size;
      select.append(choice);
    });

    const row = document.createElement("div");
    row.className = "cart-item-row";

    const qty = document.createElement("div");
    qty.className = "qty";
    qty.setAttribute("role", "group");
    qty.setAttribute("aria-label", t("cartQty"));

    const value = document.createElement("span");
    value.className = "qty-value";
    value.textContent = formatNumber(line.qty);

    qty.append(
      makeQtyButton("\u2212", "minus", index, t("cartLess"), line.qty <= 1),
      value,
      makeQtyButton("+", "plus", index, t("cartMore"), line.qty >= MAX_QTY)
    );

    const price = document.createElement("p");
    price.className = "cart-item-price";
    price.textContent = formatPrice(option.price * line.qty);

    row.append(qty, price);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-btn";
    remove.dataset.action = "remove";
    remove.dataset.index = index;
    remove.textContent = t("cartRemove");
    remove.setAttribute("aria-label", t("cartRemove") + " " + name);

    info.append(link, sizeLabel, select, row, remove);
    li.append(img, info);
    return li;
  }

  function renderCart() {
    let items = 0;
    let total = 0;
    const lines = cart.map(function (line, index) {
      const product = getProduct(line.id);
      items += line.qty;
      total += product.options[line.size].price * line.qty;
      return buildLine(line, index);
    });

    cartList.replaceChildren(...lines);
    cartEmpty.hidden = cart.length > 0;
    cartFoot.hidden = cart.length === 0;
    cartSubtotal.textContent = formatPrice(total);
    if (cartCount) cartCount.textContent = formatNumber(items);
    document.dispatchEvent(new Event("cartchange"));
  }

  // After redrawing, put keyboard focus back where the shopper was.
  function refocus(action, index) {
    const target =
      cartList.querySelector('[data-action="' + action + '"][data-index="' + index + '"]') ||
      cartList.querySelector(".remove-btn") ||
      document.getElementById("cart-close");
    if (target) target.focus();
  }

  cartList.addEventListener("click", function (event) {
    const btn = event.target.closest("button[data-action]");
    if (!btn || btn.getAttribute("aria-disabled") === "true") return;
    const index = Number(btn.dataset.index);
    const action = btn.dataset.action;

    if (action === "minus") changeQty(index, -1);
    if (action === "plus") changeQty(index, 1);
    if (action === "remove") {
      removeLine(index);
      refocus("remove", Math.min(index, cart.length - 1));
      return;
    }
    refocus(action, index);
  });

  cartList.addEventListener("change", function (event) {
    const select = event.target.closest('select[data-action="size"]');
    if (!select) return;
    const index = Number(select.dataset.index);
    changeSize(index, Number(select.value));
    refocus("size", Math.min(index, cart.length - 1));
  });

  // "Add" buttons on product cards, on any page.
  document.addEventListener("click", function (event) {
    const btn = event.target.closest(".add-btn");
    if (!btn) return;
    event.preventDefault();
    const product = getProduct(btn.dataset.id);
    if (!product) return;
    addToCart(product.id, cheapestIndex(product));
    if (cartBtn) cartBtn.click();
  });

  document.addEventListener("langchange", renderCart);

  // Keep two open tabs in sync.
  window.addEventListener("storage", function (event) {
    if (event.key === CART_KEY) {
      cart = loadCart();
      renderCart();
    }
  });

  // Lets other pages use the cart safely.
  window.DaratCart = {
    add: function (id, size) {
      const product = getProduct(id);
      if (!product || !Number.isInteger(size) || size < 0 || size >= product.options.length) return;
      addToCart(product.id, size);
    },
    lines: function () {
      return cart.map(function (line) {
        return { id: line.id, size: line.size, qty: line.qty };
      });
    },
    clear: function () {
      cart = [];
      update();
    }
  };

  renderCart();
})();