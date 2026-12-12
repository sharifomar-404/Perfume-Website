// Wishlist for Darat Al Misk.
// Saved only in this browser (localStorage).

(function () {
  const WISH_KEY = "dam-wishlist";
  const wishCount = document.getElementById("wish-count");
  const wishGrid = document.getElementById("wishlist-grid");
  const wishEmpty = document.getElementById("wishlist-empty");

  function formatNumber(number) {
    const locale = document.documentElement.lang === "ar" ? "ar-SA" : "en-SA";
    return new Intl.NumberFormat(locale).format(number);
  }

  // Keep only real product ids, no repeats.
  function loadWishlist() {
    let saved;
    try {
      saved = JSON.parse(localStorage.getItem(WISH_KEY));
    } catch (error) {
      return [];
    }
    if (!Array.isArray(saved)) return [];

    const clean = [];
    for (const id of saved.slice(0, PRODUCTS.length)) {
      const product = getProduct(id);
      if (product && !clean.includes(product.id)) clean.push(product.id);
    }
    return clean;
  }

  let wishlist = loadWishlist();

  function saveWishlist() {
    try {
      localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
    } catch (error) {
      // Storage blocked or full: hearts still work until the page closes.
    }
  }

  // Make every heart on the page match the saved list.
  function syncHearts() {
    document.querySelectorAll(".wish-btn, .product-wish").forEach(function (btn) {
      const saved = wishlist.includes(btn.dataset.id);
      btn.setAttribute("aria-pressed", saved ? "true" : "false");
    });
    if (wishCount) wishCount.textContent = formatNumber(wishlist.length);
  }

  // Only on wishlist.html: show the saved products, newest first.
  function renderWishlistPage() {
    if (!wishGrid) return;
    const products = wishlist.slice().reverse().map(getProduct).filter(Boolean);
    wishGrid.replaceChildren(...products.map(function (product) { return createProductCard(product); }));
    wishEmpty.hidden = products.length > 0;
  }

  function refresh() {
    renderWishlistPage();
    syncHearts();
    document.dispatchEvent(new Event("wishchange"));
  }

  // After a card is removed, keep keyboard focus nearby.
  function focusAfterRemove(index) {
    const hearts = wishGrid.querySelectorAll(".wish-btn");
    const target = hearts[Math.min(index, hearts.length - 1)] || wishEmpty.querySelector("a");
    if (target) target.focus();
  }

  document.addEventListener("click", function (event) {
    const btn = event.target.closest(".wish-btn, .product-wish");
    if (!btn) return;
    event.preventDefault();
    const product = getProduct(btn.dataset.id);
    if (!product) return;

    const onPage = wishGrid !== null && wishGrid.contains(btn);
    const index = onPage ? Array.from(wishGrid.querySelectorAll(".wish-btn")).indexOf(btn) : -1;

    if (wishlist.includes(product.id)) {
      wishlist = wishlist.filter(function (id) { return id !== product.id; });
    } else {
      wishlist.push(product.id);
    }

    saveWishlist();
    refresh();
    if (onPage) focusAfterRemove(index);
  });

  // Cards are rebuilt when the language changes, so redraw and repaint.
  document.addEventListener("langchange", refresh);
  document.addEventListener("cardsrendered", syncHearts);

  window.addEventListener("storage", function (event) {
    if (event.key === WISH_KEY) {
      wishlist = loadWishlist();
      refresh();
    }
  });

  // Lets the My device page read and clear the wishlist.
  window.DaratWishlist = {
    count: function () {
      return wishlist.length;
    },
    clear: function () {
      wishlist = [];
      saveWishlist();
      refresh();
    }
  };

  refresh();
})();