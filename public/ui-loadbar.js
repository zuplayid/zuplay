(function () {
  if (window.__zuLoadBar2) return;
  window.__zuLoadBar2 = true;

  var css = document.createElement("style");
  css.textContent =
    "#zu-loadbar{position:fixed;top:0;left:0;height:3px;width:0;background:linear-gradient(90deg,#00cc77,#00f0a0);box-shadow:0 0 8px rgba(0,240,160,.6);z-index:2147483646;transition:width .4s ease,opacity .3s ease;opacity:0;pointer-events:none;border-radius:0 3px 3px 0}";
  document.head.appendChild(css);

  var bar = document.createElement("div");
  bar.id = "zu-loadbar";
  document.body.appendChild(bar);

  var aktif = 0;        // jumlah permintaan data yang sedang berjalan
  var naik = null;      // timer animasi naik pelan-pelan
  var pengaman = null;  // timer pengaman supaya bar tidak macet
  var sembunyi = null;
  var pct = 0;

  function mulaiBar() {
    if (sembunyi) { clearTimeout(sembunyi); sembunyi = null; }
    if (!naik) {
      pct = 8;
      bar.style.transition = "none";
      bar.style.width = "8%";
      bar.style.opacity = "1";
      void bar.offsetWidth;
      bar.style.transition = "";
      naik = setInterval(function () {
        // Naik pelan, tidak pernah sampai 90% sebelum selesai
        pct = pct + (90 - pct) * 0.08;
        bar.style.width = pct + "%";
      }, 300);
    }
    clearTimeout(pengaman);
    pengaman = setTimeout(function () { aktif = 0; selesaiBar(); }, 10000);
  }

  function selesaiBar() {
    if (naik) { clearInterval(naik); naik = null; }
    if (pengaman) { clearTimeout(pengaman); pengaman = null; }
    bar.style.width = "100%";
    sembunyi = setTimeout(function () {
      bar.style.opacity = "0";
      setTimeout(function () {
        bar.style.transition = "none";
        bar.style.width = "0";
        void bar.offsetWidth;
        bar.style.transition = "";
      }, 350);
    }, 250);
  }

  function catat(delta) {
    aktif = Math.max(0, aktif + delta);
    if (aktif > 0) mulaiBar();
    else selesaiBar();
  }

  // Hanya permintaan data (bukan polling status pembayaran)
  var origFetch = window.fetch;
  window.fetch = function (input) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    if (url.indexOf("/api/orders/status") !== -1) {
      return origFetch.apply(this, arguments);
    }
    catat(1);
    return origFetch.apply(this, arguments).then(
      function (r) { catat(-1); return r; },
      function (e) { catat(-1); throw e; }
    );
  };

  // Pemuatan halaman awal
  if (document.readyState !== "complete") {
    catat(1);
    window.addEventListener("load", function () { catat(-1); }, { once: true });
  }

  // Gambar di bawah layar dimuat saat di-scroll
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
