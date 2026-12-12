// Search extras: barcode search with the camera, and voice search.
// The camera picture never leaves the device. Voice uses the browser's own speech service.

(function () {
  const barcodeBtn = document.getElementById("barcode-btn");
  const voiceBtn = document.getElementById("voice-btn");
  const searchInput = document.getElementById("search-input");
  const searchForm = searchInput ? searchInput.form : null;

  function textEl(tag, className, key) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (key) {
      el.dataset.i18n = key;
      el.textContent = t(key);
    }
    return el;
  }

  function makeButton(className, key) {
    const btn = textEl("button", className, key);
    btn.type = "button";
    return btn;
  }

  // One pop-up box with a heading and a close button.
  function makeDialog(id, titleKey) {
    const dialog = document.createElement("dialog");
    dialog.className = "confirm-dialog search-dialog";
    dialog.id = id;
    dialog.setAttribute("aria-labelledby", id + "-title");

    const head = document.createElement("div");
    head.className = "search-dialog-head";

    const title = textEl("h2", "summary-title", titleKey);
    title.id = id + "-title";

    const close = document.createElement("button");
    close.type = "button";
    close.className = "icon-btn";
    close.dataset.i18nLabel = "closeDialog";
    close.setAttribute("aria-label", t("closeDialog"));
    close.append(makeIcon("close"));
    close.addEventListener("click", function () { dialog.close(); });

    head.append(title, close);
    dialog.append(head);
    document.body.append(dialog);
    return dialog;
  }

  function goToProduct(product) {
    location.href = "product.html?id=" + encodeURIComponent(product.id);
  }

  // ===== Barcode search =====
  let scanDialog = null;
  let scanStatus = null;
  let scanVideo = null;
  let scanStart = null;
  let stream = null;
  let timer = null;

  function setScanStatus(key) {
    scanStatus.dataset.i18n = key;
    scanStatus.textContent = t(key);
  }

  function stopCamera() {
    clearInterval(timer);
    timer = null;
    if (stream) {
      stream.getTracks().forEach(function (track) { track.stop(); });
      stream = null;
    }
    if (scanVideo) {
      scanVideo.srcObject = null;
      scanVideo.hidden = true;
    }
    if (scanStart) scanStart.disabled = false;
  }

  function findByCode(raw) {
    const code = String(raw).replace(/\D/g, "").slice(0, 14);
    const product = getProductByBarcode(code);
    if (product) {
      stopCamera();
      goToProduct(product);
      return true;
    }
    setScanStatus("scanNoMatch");
    return false;
  }

  async function startCamera() {
    scanStart.disabled = true;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
    } catch (error) {
      scanStart.disabled = false;
      setScanStatus(error && error.name === "NotAllowedError" ? "scanDenied" : "scanNoCamera");
      return;
    }

    scanVideo.srcObject = stream;
    scanVideo.hidden = false;
    await scanVideo.play().catch(function () {});
    setScanStatus("scanLooking");

    const detector = new BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e", "code_128"] });
    timer = setInterval(async function () {
      if (!stream || scanVideo.readyState < 2) return;
      try {
        const codes = await detector.detect(scanVideo);
        if (codes.length > 0) findByCode(codes[0].rawValue);
      } catch (error) {
        // A frame that can't be read is skipped.
      }
    }, 300);
  }

  function buildScanDialog() {
    scanDialog = makeDialog("scan-dialog", "scanTitle");

    const canScan = "BarcodeDetector" in window && navigator.mediaDevices && navigator.mediaDevices.getUserMedia;

    scanDialog.append(textEl("p", "search-note", canScan ? "scanNote" : "scanUnsupported"));

    scanVideo = document.createElement("video");
    scanVideo.className = "scan-video";
    scanVideo.muted = true;
    scanVideo.playsInline = true;
    scanVideo.setAttribute("aria-hidden", "true");
    scanVideo.hidden = true;

    scanStart = makeButton("btn btn-primary", "scanStart");
    scanStart.addEventListener("click", startCamera);

    if (canScan) scanDialog.append(scanVideo, scanStart);

    // Typing the number works in every browser.
    const form = document.createElement("form");
    form.className = "scan-form";

    const field = document.createElement("div");
    field.className = "field";

    const label = textEl("label", "", "scanManual");
    label.htmlFor = "scan-code";

    const input = document.createElement("input");
    input.type = "text";
    input.id = "scan-code";
    input.inputMode = "numeric";
    input.autocomplete = "off";
    input.required = true;
    input.maxLength = 14;
    input.pattern = "[0-9]{8,14}";
    input.dir = "ltr";

    field.append(label, input);

    const find = textEl("button", "btn btn-secondary", "scanFind");
    find.type = "submit";

    form.append(field, find);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      findByCode(input.value);
    });

    scanStatus = document.createElement("p");
    scanStatus.className = "newsletter-status";
    scanStatus.setAttribute("role", "status");

    scanDialog.append(form, textEl("p", "field-hint", "scanTry"), scanStatus);
    scanDialog.addEventListener("close", stopCamera);
  }

  if (barcodeBtn) {
    barcodeBtn.addEventListener("click", function () {
      if (!scanDialog) buildScanDialog();
      scanStatus.textContent = "";
      scanDialog.showModal();
    });
  }

  // ===== Voice search =====
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (voiceBtn && Recognition && searchForm) {
    voiceBtn.hidden = false;

    let voiceDialog = null;
    let voiceStatus = null;
    let voiceStart = null;
    let recognition = null;

    function setVoiceStatus(key) {
      voiceStatus.dataset.i18n = key;
      voiceStatus.textContent = t(key);
    }

    function listen() {
      recognition = new Recognition();
      recognition.lang = document.documentElement.lang === "ar" ? "ar-SA" : "en-US";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = function (event) {
        const words = event.results[0][0].transcript.trim().slice(0, 60);
        if (!words) return;
        searchInput.value = words;
        voiceDialog.close();
        searchForm.requestSubmit();
      };

      recognition.onerror = function (event) {
        setVoiceStatus(event.error === "not-allowed" ? "voiceDenied" : "voiceError");
      };

      recognition.onend = function () {
        voiceStart.disabled = false;
        recognition = null;
      };

      voiceStart.disabled = true;
      setVoiceStatus("voiceListening");
      recognition.start();
    }

    voiceBtn.addEventListener("click", function () {
      if (!voiceDialog) {
        voiceDialog = makeDialog("voice-dialog", "voiceTitle");
        voiceStart = makeButton("btn btn-primary", "voiceStart");
        voiceStart.addEventListener("click", listen);
        voiceStatus = document.createElement("p");
        voiceStatus.className = "newsletter-status";
        voiceStatus.setAttribute("role", "status");
        voiceDialog.append(textEl("p", "search-note", "voiceNote"), voiceStart, voiceStatus);
        voiceDialog.addEventListener("close", function () {
          if (recognition) recognition.abort();
        });
      }
      voiceStatus.textContent = "";
      voiceDialog.showModal();
    });
  }
})();
