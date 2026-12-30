(function () {
  if (window.__zuLoadBar) return;
  window.__zuLoadBar = true;

  var css = document.createElement("style");
  css.textContent =
    "#zu-loadbar{position:fixed;top:0;left:0;height:3px;width:0;background:linear-gradient(90deg,#00cc77,#00f0a0);box-shadow:0 0 8px rgba(0,240,160,.6);z-index:2147483646;transition:width .25s ease,opacity .4s ease;opacity:0;pointer-events:none;border-radius:0 3px 3px 0}";
  document.head.appendChild(css);

  var bar = document.createElement("div");
  bar.id = "zu-loadbar";
  document.body.appendChild(bar);

  var total = 0;
  var done = 0;
  var shown = false;
  var safety = null;
  var hideTimer = null;

  function render() {
    if (total === 0) return;
    var pct = done >= total ? 100 : Math.min(95, 10 + (done / total) * 85);
    bar.style.width = pct + "%";
  }

  function reset() {
    total = 0;
    done = 0;
    shown = false;
    bar.style.transition = "none";
    bar.style.width = "0";
    void bar.offsetWidth;
    bar.style.transition = "";
  }

  function selesaikan() {
    if (safety) { clearTimeout(safety); safety = null; }
    bar.style.width = "100%";
    hideTimer = setTimeout(function () {
      bar.style.opacity = "0";
      setTimeout(reset, 400);
    }, 200);
  }

  function mulai() {
    total++;
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
    if (!shown) {
      shown = true;
      bar.style.opacity = "1";
      bar.style.width = "8%";
    }
    if (safety) clearTimeout(safety);
    // Pengaman: kalau ada yang macet, bar tetap selesai setelah 12 detik
    safety = setTimeout(function () { done = total; selesaikan(); }, 12000);
    render();
  }

  function selesai() {
    done++;
    if (done >= total) {
      selesaikan();
    } else {
      render();
    }
  }

  // Pantau request data (fetch). Polling status pembayaran diabaikan supaya bar tidak muncul terus.
  var origFetch = window.fetch;
  window.fetch = function (input) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    if (url.indexOf("/api/orders/status") !== -1) {
      return origFetch.apply(this, arguments);
    }
    mulai();
    return origFetch.apply(this, arguments).then(
      function (r) { selesai(); return r; },
      function (e) { selesai(); throw e; }
    );
  };

  // Pantau gambar yang sedang dimuat
  function pantauGambar(img) {
    if (img.__zl) return;
    if (img.complete) return;
    img.__zl = true;
    mulai();
    var f = function () { selesai(); };
    img.addEventListener("load", f, { once: true });
    img.addEventListener("error", f, { once: true });
  }

  function pantauSemua(root) {
    if (!root || !root.querySelectorAll) return;
    if (root.tagName === "IMG") pantauGambar(root);
    root.querySelectorAll("img").forEach(pantauGambar);
  }

  // Pemuatan halaman awal
  if (document.readyState !== "complete") {
    mulai();
    window.addEventListener("load", function () { selesai(); }, { once: true });
  }

  // Gambar baru yang ditambahkan ke halaman (misalnya saat pilih game)
  var mo = new MutationObserver(function (list) {
    list.forEach(function (m) {
      m.addedNodes.forEach(function (n) {
        if (n.nodeType === 1) pantauSemua(n);
      });
    });
  });
  mo.observe(document.body, { childList: true, subtree: true });

  // Gambar yang sudah ada sejak awal
  pantauSemua(document);

  // Gambar di bawah layar dimuat saat di-scroll (lebih ringan saat pertama masuk)
  function optimasiGambar() {
    document.querySelectorAll("img").forEach(function (img) {
      if (!img.hasAttribute("decoding")) img.decoding = "async";
      if (!img.hasAttribute("loading") && img.getBoundingClientRect().top > window.innerHeight + 200) {
        img.loading = "lazy";
      }
    });
  }
  setTimeout(optimasiGambar, 800);
  setInterval(optimasiGambar, 2000);
})();
