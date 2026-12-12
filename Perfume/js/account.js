// My device: shows what this store saved in the browser, and clears it.

(function () {
  const cartEl = document.getElementById("device-cart");
  if (!cartEl) return;

  const wishEl = document.getElementById("device-wish");
  const langEl = document.getElementById("device-lang");
  const viewCart = document.getElementById("device-view-cart");
  const dialog = document.getElementById("confirm-dialog");
  const confirmText = document.getElementById("confirm-text");

  const LANG_KEY = "lang";
  const ORDER_KEY = "dam-last-order";

  let pending = null;

  function formatNumber(number) {
    const locale = document.documentElement.lang === "ar" ? "ar-SA" : "en-SA";
    return new Intl.NumberFormat(locale).format(number);
  }

  function render() {
    const lines = window.DaratCart ? window.DaratCart.lines() : [];
    const items = lines.reduce(function (sum, line) { return sum + line.qty; }, 0);
    const saved = window.DaratWishlist ? window.DaratWishlist.count() : 0;

    cartEl.textContent = t("deviceItems").replace("{n}", formatNumber(items));
    wishEl.textContent = t("deviceSaved").replace("{n}", formatNumber(saved));
    langEl.textContent = document.documentElement.lang === "ar" ? "العربية" : "English";
  }

  // Only removes this store's own keys, nothing from other sites on the same address.
  function clearAll() {
    if (window.DaratCart) window.DaratCart.clear();
    if (window.DaratWishlist) window.DaratWishlist.clear();
    try {
      localStorage.removeItem(LANG_KEY);
      sessionStorage.removeItem(ORDER_KEY);
    } catch (error) {
      // Storage blocked: nothing to remove.
    }
    location.reload();
  }

  const ACTIONS = {
    cart: {
      message: "confirmCart",
      run: function () { if (window.DaratCart) window.DaratCart.clear(); }
    },
    wishlist: {
      message: "confirmWishlist",
      run: function () { if (window.DaratWishlist) window.DaratWishlist.clear(); }
    },
    all: {
      message: "confirmAll",
      run: clearAll
    }
  };

  document.addEventListener("click", function (event) {
    const btn = event.target.closest("[data-clear]");
    if (!btn) return;
    const key = btn.dataset.clear;
    if (!Object.prototype.hasOwnProperty.call(ACTIONS, key)) return;

    pending = key;
    confirmText.textContent = t(ACTIONS[key].message);
    dialog.returnValue = "";
    dialog.showModal();
  });

  dialog.addEventListener("close", function () {
    if (dialog.returnValue === "ok" && pending) {
      ACTIONS[pending].run();
    }
    pending = null;
  });

  viewCart.addEventListener("click", function () {
    const cartBtn = document.getElementById("cart-btn");
    if (cartBtn) cartBtn.click();
  });

  document.addEventListener("cartchange", render);
  document.addEventListener("wishchange", render);
  document.addEventListener("langchange", render);

  render();
})();
