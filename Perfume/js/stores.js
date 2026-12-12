// Find a store: the Google map loads only after the visitor clicks.

(function () {
  const mapBox = document.getElementById("map-box");
  if (!mapBox) return;

  const loadBtn = document.getElementById("map-load");

  // Only these places can ever be sent to Google.
  const STORES = {
    balad: "Al Balad, Jeddah, Saudi Arabia",
    rawdah: "Al Rawdah, Jeddah, Saudi Arabia",
    olaya: "Al Olaya, Riyadh, Saudi Arabia"
  };

  let current = "balad";
  let frame = null;

  function mapUrl(key) {
    const lang = document.documentElement.lang === "ar" ? "ar" : "en";
    return "https://www.google.com/maps?q=" + encodeURIComponent(STORES[key]) +
           "&hl=" + lang + "&output=embed";
  }

  function markSelected() {
    document.querySelectorAll("[data-store]").forEach(function (btn) {
      const on = btn.dataset.store === current;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.closest(".store").classList.toggle("is-selected", on);
    });
  }

  function showMap() {
    if (!frame) {
      frame = document.createElement("iframe");
      frame.width = 800;
      frame.height = 600;
      frame.referrerPolicy = "no-referrer";
      frame.setAttribute("sandbox", "allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox");
      frame.setAttribute("allowfullscreen", "");
      mapBox.replaceChildren(frame);
    }
    frame.title = t("mapTitle");
    frame.src = mapUrl(current);
  }

  // A store button picks the store, and loads the map if it isn't loaded yet.
  document.addEventListener("click", function (event) {
    const btn = event.target.closest("[data-store]");
    if (!btn) return;
    const key = btn.dataset.store;
    if (!Object.prototype.hasOwnProperty.call(STORES, key)) return;

    current = key;
    markSelected();
    showMap();
  });

  loadBtn.addEventListener("click", showMap);

  // Reload the map in the new language, but only if it was already loaded.
  document.addEventListener("langchange", function () {
    if (frame) showMap();
  });
})();