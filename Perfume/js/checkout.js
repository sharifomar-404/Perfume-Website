// Demo checkout. Personal details are never stored or sent.

(function () {
  const form = document.getElementById("checkout-form");
  if (!form) return;

  const layout = document.getElementById("checkout-layout");
  const empty = document.getElementById("checkout-empty");
  const list = document.getElementById("summary-list");
  const subEl = document.getElementById("sum-subtotal");
  const delEl = document.getElementById("sum-delivery");
  const totEl = document.getElementById("sum-total");
  const feeStandard = document.getElementById("fee-standard");
  const feeExpress = document.getElementById("fee-express");
  const freeHint = document.getElementById("free-hint");

  const ORDER_KEY = "dam-last-order";
  const FREE_FROM = 300;
  const FEES = { standard: 25, express: 45 };
  const PAYMENTS = ["mada", "card", "applepay", "tabby", "cod"];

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

  function getLines() {
    return window.DaratCart ? window.DaratCart.lines() : [];
  }

  function subtotalOf(lines) {
    return lines.reduce(function (sum, line) {
      return sum + getProduct(line.id).options[line.size].price * line.qty;
    }, 0);
  }

  function selectedDelivery() {
    const choice = form.elements.delivery.value;
    return Object.prototype.hasOwnProperty.call(FEES, choice) ? choice : "standard";
  }

  function feeFor(method, subtotal) {
    if (method === "standard" && subtotal >= FREE_FROM) return 0;
    return FEES[method];
  }

  function feeText(fee) {
    return fee === 0 ? t("free") : formatPrice(fee);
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
    const lines = getLines();
    empty.hidden = lines.length > 0;
    layout.hidden = lines.length === 0;
    if (lines.length === 0) return;

    list.replaceChildren(...lines.map(buildItem));

    const subtotal = subtotalOf(lines);
    const fee = feeFor(selectedDelivery(), subtotal);

    subEl.textContent = formatPrice(subtotal);
    delEl.textContent = feeText(fee);
    totEl.textContent = formatPrice(subtotal + fee);

    feeStandard.textContent = feeText(feeFor("standard", subtotal));
    feeExpress.textContent = feeText(feeFor("express", subtotal));
    freeHint.textContent = t("freeDeliveryHint").replace("{amount}", formatPrice(FREE_FROM));
  }

  function makeOrderNumber() {
    const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1000000;
    return "DAM-" + String(n).padStart(6, "0");
  }

  form.addEventListener("change", function (event) {
    if (event.target.name === "delivery") render();
  });

  // Runs only when the browser says every field is valid.
  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const lines = getLines();
    if (lines.length === 0) {
      render();
      return;
    }

    const payment = form.elements.payment.value;
    const delivery = selectedDelivery();

    // Only items and the chosen methods are kept. No name, phone or address.
    const order = {
      number: makeOrderNumber(),
      lines: lines,
      delivery: delivery,
      payment: PAYMENTS.includes(payment) ? payment : "cod"
    };

    try {
      sessionStorage.setItem(ORDER_KEY, JSON.stringify(order));
    } catch (error) {
      // If storage is blocked, the order page shows a general message.
    }

    form.reset();
    window.DaratCart.clear();
    location.href = "order.html";
  });

  document.addEventListener("cartchange", render);
  document.addEventListener("langchange", render);

  render();
})();