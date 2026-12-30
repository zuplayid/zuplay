(function () {
  if (window.__zuNominal10) return;
  window.__zuNominal10 = true;

  var css = document.createElement("style");
  css.textContent =
    "#purchasePackages.zn-wrap{display:block !important;width:100%;font-family:'Plus Jakarta Sans',system-ui,sans-serif}" +
    "#purchasePackages .zn-lbl{display:block;width:100%;font-size:13px;font-weight:800;color:#e8f5ee;margin:12px 0 8px}" +
    "#purchasePackages .zn-grid{display:grid !important;grid-template-columns:1fr 1fr;gap:8px;width:100%;margin-bottom:6px}" +
    "#purchasePackages .zu-purchase-package.zn-done{display:flex !important;flex-direction:column !important;align-items:stretch !important;justify-content:flex-start !important;width:100% !important;min-width:0;min-height:96px;height:auto !important;padding:0 !important;margin:0;box-sizing:border-box;overflow:hidden;border-radius:12px;background:#0d2318;border:1px solid #1d4a34;color:#e8f5ee;text-align:left;cursor:pointer}" +
    "#purchasePackages .zu-purchase-package.zn-done.active{border:2px solid #00cc77;box-shadow:0 0 12px rgba(0,204,119,.3)}" +
    "#purchasePackages .zn-name{padding:8px 10px 2px;font-size:11px;font-weight:700;line-height:1.25;color:#e8f5ee;word-break:break-word}" +
    "#purchasePackages .zn-row{display:flex;align-items:center;gap:6px;padding:0 10px;flex:1;min-height:28px}" +
    "#purchasePackages .zn-ico{display:flex;align-items:center;flex:0 0 auto;line-height:0}" +
    "#purchasePackages .zn-price{font-size:13px;font-weight:800;color:#facc15;white-space:nowrap}" +
    "#purchasePackages .zn-foot{background:#163a2a;padding:6px 8px;display:flex;justify-content:flex-end}" +
    "#purchasePackages .zn-ship{display:inline-flex;align-items:center;gap:3px;background:#00cc77;color:#03200f;font-size:9px;font-weight:800;font-style:italic;padding:3px 7px;border-radius:6px;white-space:nowrap}" +
    ".zu-op-row{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0 4px}" +
    ".zu-op-btn{background:#0d2318;border:1px solid #1d4a34;border-radius:10px;padding:8px 4px;color:#e8f5ee;font-size:11px;font-weight:800;cursor:pointer;text-align:center}" +
    ".zu-op-btn.on{border:2px solid #00cc77;box-shadow:0 0 10px rgba(0,204,119,.3)}";
  document.head.appendChild(css);

  var BACKEND = "https://zuplay-backend.zuplay-id.workers.dev";
  var BOLT = '<svg width="9" height="9" viewBox="0 0 24 24" fill="#03200f"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>';
  var OPERATORS = ["Telkomsel", "Indosat", "XL", "Tri"];
  var games = null;
  var gamesLoading = false;
  var opAktif = "";

  function norm(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9]/g, ""); }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function muatGames() {
    if (gamesLoading) return;
    gamesLoading = true;
    fetch(BACKEND + "/api/catalog/games")
      .then(function (r) { return r.json(); })
      .then(function (j) { games = j.success ? j.data || [] : []; })
      .catch(function () { games = []; });
  }

  function logoGame() {
    var el = document.getElementById("purchaseGame");
    var nama = el ? el.textContent.trim() : "";
    if (!games || !nama) return "";
    var k = norm(nama);
    var g = games.find(function (x) { return norm(x.name) === k; });
    return g && g.icon_url ? g.icon_url : "";
  }

  function mataUang() {
    var c = document.getElementById("purchaseCurrency");
    return c ? c.textContent.trim().toUpperCase() : "DIAMOND";
  }

  function isMember(n) { return /MEMBER|BP CARD|BOOYAH/i.test(n); }

  function isPulsa() {
    var g = document.getElementById("purchaseGame");
    return !!(g && /pulsa|kuota/i.test(g.textContent));
  }

  function ikonVip() {
    return '<svg width="34" height="22" viewBox="0 0 40 26"><rect x="1" y="1" width="38" height="24" rx="4" fill="#a855f7" stroke="#e9d5ff" stroke-width="1"/><rect x="4" y="5" width="32" height="3" fill="#e9d5ff" opacity=".5"/><text x="20" y="19" text-anchor="middle" font-size="9" font-weight="900" fill="#ffffff" font-family="sans-serif">VIP</text></svg>';
  }

  function ikonDiamond() {
    return '<svg width="22" height="22" viewBox="0 0 24 24" fill="rgba(56,189,248,.25)" stroke="#38bdf8" stroke-width="1.4" stroke-linejoin="round"><path d="M6 4h12l4 5-10 11L2 9z"/><path d="M2 9h20M9 4l3 5 3-5M12 9l0 11"/></svg>';
  }

  function ikonUC() {
    return '<svg width="22" height="22" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#facc15" stroke="#b45309"/><text x="12" y="15.5" text-anchor="middle" font-size="8" font-weight="900" fill="#3b2a05" font-family="sans-serif">UC</text></svg>';
  }

  function ikonKoin(teks) {
    return '<svg width="22" height="22" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#facc15" stroke="#b45309"/><text x="12" y="15.5" text-anchor="middle" font-size="7" font-weight="900" fill="#3b2a05" font-family="sans-serif">' + esc(teks) + '</text></svg>';
  }

  function ikonLogo(src, nama) {
    return '<img src="' + esc(src) + '" alt="' + esc(nama) + '" style="width:24px;height:24px;border-radius:6px;object-fit:cover;display:block">';
  }

  function labelMata(cur) {
    if (cur === "DIAMOND" || cur === "DM") return "Diamonds";
    return cur.charAt(0) + cur.slice(1).toLowerCase();
  }

  function hias(btn, cur, jenis, logo) {
    if (btn.classList.contains("zn-done")) return;
    var amountEl = btn.querySelector(".amount");
    var priceEl = btn.querySelector(".price");
    var nama = amountEl ? amountEl.textContent : (btn.getAttribute("data-pack") || "");
    var harga = priceEl ? priceEl.textContent : "";

    if (cur !== "DIAMOND" && cur !== "DM") {
      nama = nama.replace(/\b(Diamonds?|DM)\b/gi, cur);
    }

    var ikon;
    if (jenis === "vip") ikon = ikonVip();
    else if (jenis === "dia") ikon = ikonDiamond();
    else if (jenis === "uc") ikon = ikonUC();
    else ikon = logo ? ikonLogo(logo, cur) : ikonKoin(cur.slice(0, 2));

    btn.innerHTML =
      '<div class="zn-name">' + esc(nama) + '</div>' +
      '<div class="zn-row"><span class="zn-ico">' + ikon + '</span>' +
        '<span class="zn-price">' + esc(harga) + '</span></div>' +
      '<div class="zn-foot"><span class="zn-ship">' + BOLT + ' Pengiriman INSTAN</span></div>';

    btn.classList.add("zn-done");
  }

  function buatLabel(teks) {
    var d = document.createElement("div");
    d.className = "zn-lbl";
    d.textContent = teks;
    return d;
  }

  function buatGrid() {
    var d = document.createElement("div");
    d.className = "zn-grid";
    return d;
  }

  // Klik operator: cari elemen operator asli di halaman lalu klik, supaya daftar nominal ikut berubah
  function pilihOperator(nama) {
    opAktif = nama;
    var el = Array.from(document.querySelectorAll("button,div,span,label,a,li")).find(function (e) {
      if (e.closest && (e.closest("#zu-op-row") || e.closest("#purchasePackages"))) return false;
      return e.children.length <= 2 && e.textContent.trim().toLowerCase() === nama.toLowerCase();
    });
    if (el) el.click();
  }

  function buatBarisOperator() {
    var row = document.createElement("div");
    row.id = "zu-op-row";
    row.className = "zu-op-row";
    OPERATORS.forEach(function (op) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "zu-op-btn" + (opAktif === op ? " on" : "");
      b.textContent = op;
      b.addEventListener("click", function () { pilihOperator(op); });
      row.appendChild(b);
    });
    return row;
  }

  function tampil() {
    var wrap = document.getElementById("purchasePackages");
    if (!wrap) return;

    var kartu = Array.from(wrap.children).filter(function (c) {
      return c.classList && c.classList.contains("zu-purchase-package");
    });
    if (!kartu.length) return;

    var cur = mataUang();
    var butuhLogo = !/DIAMOND|\bDM\b|^UC$/.test(cur);
    if (butuhLogo && games === null) {
      muatGames();
      return;
    }

    var logo = butuhLogo ? logoGame() : "";
    var jenis = /DIAMOND|\bDM\b/.test(cur) ? "dia" : cur === "UC" ? "uc" : "gen";

    var mem = [];
    var lain = [];
    kartu.forEach(function (b) {
      var nama = b.getAttribute("data-pack") || "";
      (isMember(nama) ? mem : lain).push(b);
    });

    Array.from(wrap.querySelectorAll(":scope > .zn-lbl, :scope > .zn-grid, :scope > #zu-op-row")).forEach(function (el) {
      el.parentNode.removeChild(el);
    });

    var anchor = kartu[0];
    wrap.classList.add("zn-wrap");

    if (isPulsa()) {
      wrap.insertBefore(buatBarisOperator(), anchor);
    }

    function sisipGrup(teks, daftar, fn) {
      if (!daftar.length) return;
      var lbl = buatLabel(teks);
      var grid = buatGrid();
      wrap.insertBefore(lbl, anchor);
      wrap.insertBefore(grid, anchor);
      daftar.forEach(function (b) {
        fn(b);
        grid.appendChild(b);
      });
    }

    sisipGrup("Special Items", mem, function (b) { hias(b, cur, "vip", ""); });
    sisipGrup(isPulsa() ? "Pulsa / Kuota" : labelMata(cur), lain, function (b) { hias(b, cur, jenis, logo); });
  }

  setInterval(function () {
    try { tampil(); } catch (e) {}
  }, 300);
})();
