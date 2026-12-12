// Order confirmation. Reads the last demo order from this tab only.

(function () {
  const done = document.getElementById("order-done");
  if (!done) return;

  const none = document.getElementById("order-none");
  const numberEl = document.getElementById("order-number");
  const list = document.getElementById("order-list");
  const subEl = document.getElementById("order-subtotal");
  const feeEl = document.getElementById("order-fee");
  const totEl = document.getElementById("order-total");
  const deliveryEl = document.getElementById("order-delivery");
  const paymentEl = document.getElementById("order-payment");

  const ORDER_KEY = "dam-last-order";
  const MAX_LINES = 30;
  const MAX_QTY = 10;
  const FREE_FROM = 300;
  const FEES = { standard: 25, express: 45 };
  const DELIVERY_KEYS = { standard: "standardDelivery", express: "expressDelivery" };
  const PAYMENT_KEYS = { mada: "payMada", card: "payCard", applepay: "payApple", tabby: "payTabby", cod: "payCod" };

  function has(object, key) {
    return Object.prototype.hasOwnProperty.call(object, key);
  }

  // Check everything. Anything odd means "no order".
  function loadOrder() {
    let saved;
    try {
      saved = JSON.parse(sessionStorage.getItem(ORDER_KEY));
    } catch (error) {
      return null;
    }
    if (!saved || typeof saved !== "object") return null;
    if (typeof saved.number !== "string" || !/^DAM-\d{6}$/.test(saved.number)) return null;
    if (!has(FEES, saved.delivery) || !has(PAYMENT_KEYS, saved.payment)) return null;
    if (!Array.isArray(saved.lines)) return null;

    const lines = [];
    for (const line of saved.lines.slice(0, MAX_LINES)) {
      if (!line || typeof line !== "object") continue;
      const product = getProduct(line.id);
      if (!product) continue;
      if (!Number.isInteger(line.size) || line.size < 0 || line.size >= product.options.length) continue;
      if (!Number.isInteger(line.qty) || line.qty < 1 || line.qty > MAX_QTY) continue;
      lines.push({ id: product.id, size: line.size, qty: line.qty });
    }
    if (lines.length === 0) return null;

    return { number: saved.number, delivery: saved.delivery, payment: saved.payment, lines: lines };
  }

  const order = loadOrder();

  if (!order) {
    none.hidden = false;
    return;
  }

  function currentLang() {
    return document.documentElement.lang === "ar" ? "ar" : "en";
  }

  function formatNumber(number) {
    return new Intl.NumberFormat(currentLang() === "ar" ? "ar-SA" : "en-SA").format(number);
  }

  function optionLabel(option) {
    if (typeof option.label === "string") return option.label;
    return option.label[currentLang()];
  }

  function buildItem(line) {
    const product = getProduct(line.id);
    const option = product.options[line.size];

    const li = document.createElement("li");
    li.className = "summary-item";

    const name = document.createElement("span");
    name.className = "summary-name";
    name.textContent = product.name[currentLang()];

    const detail = document.createElement("span");
    detail.className = "summary-detail";
    detail.textContent = optionLabel(option) + " \u00D7 " + formatNumber(line.qty);

    const price = document.createElement("span");
    price.className = "summary-price";
    price.textContent = formatPrice(option.price * line.qty);

    li.append(name, detail, price);
    return li;
  }

  function render() {
    list.replaceChildren(...order.lines.map(buildItem));

    const subtotal = order.lines.reduce(function (sum, line) {
      return sum + getProduct(line.id).options[line.size].price * line.qty;
    }, 0);
    const fee = order.delivery === "standard" && subtotal >= FREE_FROM ? 0 : FEES[order.delivery];

    numberEl.textContent = order.number;
    subEl.textContent = formatPrice(subtotal);
    feeEl.textContent = fee === 0 ? t("free") : formatPrice(fee);
    totEl.textContent = formatPrice(subtotal + fee);
    deliveryEl.textContent = t(DELIVERY_KEYS[order.delivery]);
    paymentEl.textContent = t(PAYMENT_KEYS[order.payment]);
  }

  done.hidden = false;
  render();
  document.addEventListener("langchange", render);
})();