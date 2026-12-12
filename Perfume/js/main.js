// ===== Page elements =====
const menuBtn = document.getElementById("menu-btn");
const menuClose = document.getElementById("menu-close");
const categoryNav = document.getElementById("category-nav");
const menuToggles = document.querySelectorAll(".menu-toggle");
const desktopQuery = window.matchMedia("(min-width: 900px)");

// ===== Phone menu =====
function setBackgroundInert(isInert) {
  for (const el of document.body.children) {
    if (el !== categoryNav && el.tagName !== "SCRIPT") {
      el.inert = isInert;
    }
  }
}

function openMenu() {
  categoryNav.classList.add("is-open");
  menuBtn.setAttribute("aria-expanded", "true");
  document.body.classList.add("no-scroll");
  setBackgroundInert(true);
  menuClose.focus();
}

function closeMenu() {
  categoryNav.classList.remove("is-open");
  menuBtn.setAttribute("aria-expanded", "false");
  document.body.classList.remove("no-scroll");
  setBackgroundInert(false);
  menuBtn.focus();
}

function isMenuOpen() {
  return categoryNav.classList.contains("is-open");
}

menuBtn.addEventListener("click", openMenu);
menuClose.addEventListener("click", closeMenu);

desktopQuery.addEventListener("change", (event) => {
  if (event.matches && isMenuOpen()) {
    closeMenu();
  }
});

// ===== Dropdowns =====
function getSubmenu(toggle) {
  return document.getElementById(toggle.getAttribute("aria-controls"));
}

function closeAllSubmenus(except) {
  menuToggles.forEach((toggle) => {
    if (toggle !== except) {
      toggle.setAttribute("aria-expanded", "false");
      getSubmenu(toggle).hidden = true;
    }
  });
}

menuToggles.forEach((toggle) => {
  toggle.addEventListener("click", () => {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";

    closeAllSubmenus(toggle);
    toggle.setAttribute("aria-expanded", String(!isOpen));
    getSubmenu(toggle).hidden = isOpen;
  });
});

document.addEventListener("click", (event) => {
  if (!event.target.closest(".has-menu")) {
    closeAllSubmenus();
  }
});

// ===== Escape key =====
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") {
    return;
  }

  const openToggle = document.querySelector('.menu-toggle[aria-expanded="true"]');

  if (openToggle) {
    closeAllSubmenus();
    openToggle.focus();
  } else if (isMenuOpen()) {
    closeMenu();
  }
});

// ===== Cart panel =====
const cartBtn = document.getElementById("cart-btn");
const cartPanel = document.getElementById("cart-panel");
const cartClose = document.getElementById("cart-close");

function openCart() {
  cartPanel.showModal();
  document.body.classList.add("no-scroll");
}

cartBtn.addEventListener("click", openCart);

cartClose.addEventListener("click", () => {
  cartPanel.close();
});

cartPanel.addEventListener("click", (event) => {
  if (event.target === cartPanel) {
    cartPanel.close();
  }
});

cartPanel.addEventListener("close", () => {
  document.body.classList.remove("no-scroll");
});

// ===== Back to top =====
const toTop = document.getElementById("to-top");
const ringProgress = document.getElementById("ring-progress");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const RING_LENGTH = 2 * Math.PI * 21;

ringProgress.style.strokeDasharray = RING_LENGTH;
ringProgress.style.strokeDashoffset = RING_LENGTH;

function updateToTop() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? window.scrollY / scrollable : 0;

  toTop.hidden = window.scrollY < 400;
  ringProgress.style.strokeDashoffset = RING_LENGTH * (1 - progress);
}

window.addEventListener("scroll", updateToTop, { passive: true });
window.addEventListener("resize", updateToTop);
updateToTop();

toTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
  document.querySelector(".logo").focus({ preventScroll: true });
});

// ===== Hide images that haven't been downloaded yet =====
document.querySelectorAll("img").forEach((img) => {
  const markMissing = () => img.classList.add("is-missing");

  if (img.complete && img.naturalWidth === 0) {
    markMissing();
  } else {
    img.addEventListener("error", markMissing);
  }
});

// ===== Hero slider =====
const hero = document.querySelector(".hero");

if (hero) {
  const slides = hero.querySelectorAll(".hero-slide");
  const dots = hero.querySelectorAll(".hero-dot");
  const slidesBox = document.getElementById("hero-slides");
  const pauseBtn = document.getElementById("hero-pause");
  const pauseIcon = pauseBtn.querySelector("use");

  let current = 0;
  let timer = null;
  let isPaused = reduceMotion.matches;
  let isHeld = false;

  function showSlide(index) {
    current = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
      const isActive = i === current;
      slide.classList.toggle("is-active", isActive);
      slide.inert = !isActive;
    });

    dots.forEach((dot, i) => {
      if (i === current) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  }

  function stopTimer() {
    clearInterval(timer);
    timer = null;
  }

  function startTimer() {
    stopTimer();

    if (!isPaused && !isHeld) {
      timer = setInterval(() => showSlide(current + 1), 5000);
    }
  }

  function updatePauseButton() {
    const key = isPaused ? "playSlides" : "pauseSlides";

    pauseBtn.dataset.i18nLabel = key;
    pauseBtn.setAttribute("aria-label", t(key));
    pauseIcon.setAttribute("href", isPaused ? "#icon-play" : "#icon-pause");
    slidesBox.setAttribute("aria-live", isPaused ? "polite" : "off");
  }

  pauseBtn.addEventListener("click", () => {
    isPaused = !isPaused;
    updatePauseButton();
    startTimer();
  });

  document.getElementById("hero-prev").addEventListener("click", () => {
    showSlide(current - 1);
    startTimer();
  });

  document.getElementById("hero-next").addEventListener("click", () => {
    showSlide(current + 1);
    startTimer();
  });

  dots.forEach((dot, i) => {
    dot.addEventListener("click", () => {
      showSlide(i);
      startTimer();
    });
  });

  hero.addEventListener("mouseenter", () => {
    isHeld = true;
    stopTimer();
  });

  hero.addEventListener("mouseleave", () => {
    isHeld = false;
    startTimer();
  });

  hero.addEventListener("focusin", () => {
    isHeld = true;
    stopTimer();
  });

  hero.addEventListener("focusout", (event) => {
    if (!hero.contains(event.relatedTarget)) {
      isHeld = false;
      startTimer();
    }
  });

  showSlide(0);
  updatePauseButton();
  startTimer();
}

// ===== Product lists =====
function renderProductLists() {
  document.querySelectorAll("[data-product-list]").forEach((list) => {
    const tag = list.dataset.productList;
    const limit = Number(list.dataset.limit) || 4;
    const products = getProductsByTag(tag).slice(0, limit);

    list.replaceChildren(...products.map(createProductCard));
  });
}

renderProductLists();
document.addEventListener("langchange", renderProductLists);

// Newsletter demo: nothing leaves the browser.
const newsForm = document.getElementById("newsletter-form");

if (newsForm) {
  const newsStatus = document.getElementById("news-status");

  newsForm.addEventListener("submit", function (event) {
    event.preventDefault();
    newsForm.reset();
    newsStatus.dataset.i18n = "newsThanks";
    newsStatus.textContent = t("newsThanks");
  });
}

// Any form with data-demo-form: never sends, just thanks the visitor.
document.querySelectorAll("form[data-demo-form]").forEach((form) => {
  const status = form.querySelector('[role="status"]');
  const key = form.dataset.demoForm;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    form.reset();
    if (status) {
      status.dataset.i18n = key;
      status.textContent = t(key);
    }
  });
});