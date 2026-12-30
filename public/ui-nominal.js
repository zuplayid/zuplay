(function () {
  if (window.__zuNominal12) return;
  window.__zuNominal12 = true;

  var BACKEND = "https://zuplay-backend.zuplay-id.workers.dev";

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
    "#zu-type-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0 4px}" +
    "#zu-type-row .zu-type-btn{background:#0d2318;border:1px solid #1d4a34;border-radius:10px;padding:10px 4px;color:#e8f5ee;font-size:13px;font-weight:800;cursor:pointer;text-align:center}" +
    "#zu-type-row .zu-type-btn.on{border:2px solid #00cc77;background:#11301f;box-shadow:0 0 10px rgba(0,204,119,.3)}";
  document.head.appendChild(css);

  var BOLT = '<svg width="9" height="9" viewBox="0 0 24 24" fill="#03200f"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>';

  var games = null;
  var gamesLoading = false;
  var mode = "pulsa";

  function norm(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  }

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

  function isMember(n) {
    return /MEMBER|BP CARD|BOOYAH/i.test(n);
  }

  function tipeProduk(nama) {
    var n = String(nama || "").toUpperCase();
    if (/PULSA/.test(n)) return "pulsa";
    if (/KUOTA|\bGB\b|PAKET|INTERNET|\bDATA\b/.test(n)) return "kuota";
    return "lain";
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

  function ikonPulsa() {
    return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4ade80" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/></svg>';
  }

  function ikonKuota() {
    return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round"><path d="M5 12.5a10 10 0 0 1 14 0"/><path d="M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1" fill="#38bdf8"/></svg>';
  }

  function ikonLogo(src, nama) {
    return '<img src="' + esc(src) + '" alt="' + esc(nama) + '" style="width:24px;height:24px;border-radius:6px;object-fit:cover;display:block">';
  }

  function ikonKoin(teks) {
    return '<svg width="22" height="22" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#facc15" stroke="#b45309"/><text x="12" y="15.5" text-anchor="middle" font-size="7" font-weight="900" fill="#3b2a05" font-family="sans-serif">' + esc(teks) + '</text></svg>';
  }

  function label(teks) {
    var d = document.createElement("div");
    d.className = "zn-lbl";
    d.textContent = teks;
    return d;
  }

  function grid() {
    var d = document.createElement("div");
    d.className = "zn-grid";
    return d;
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

    var tipe = tipeProduk(btn.getAttribute("data-pack") || nama);

    if (cur !== "DIAMOND" && cur !== "DM") {
      nama = nama.replace(/\b(Diamonds?|DM)\b/gi, cur);
    }

    var ikon;
    if (tipe === "pulsa") ikon = ikonPulsa();
    else if (tipe === "kuota") ikon = ikonKuota();
    else if (jenis === "vip") ikon = ikonVip();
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

  function terapkanFilter(wrap) {
    if (!wrap.querySelector("#zu-type-row")) return;

    Array.from(wrap.querySelectorAll(".zu-purchase-package")).forEach(function (b) {
      var t = tipeProduk(b.getAttribute("data-pack") || "");
      b.style.display = (t === "lain" || t === mode) ? "" : "none";
    });

    Array.from(wrap.querySelectorAll(".zn-grid")).forEach(function (g) {
      var terlihat = Array.from(g.children).some(function (c) { return c.style.display !== "none"; });
      g.style.display = terlihat ? "" : "none";
    });

    Array.from(wrap.querySelectorAll(".zu-type-btn")).forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-mode") === mode);
    });
  }

  function buatTombolTipe(wrap) {
    var row = document.createElement("div");
    row.id = "zu-type-row";

    [["pulsa", "Pulsa"], ["kuota", "Kuota"]].forEach(function (x) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "zu-type-btn";
      b.setAttribute("data-mode", x[0]);
      b.textContent = x[1];
      // Tidak memicu scroll otomatis saat tombol ditekan
      b.addEventListener("mousedown", function (e) { e.preventDefault(); });
      b.addEventListener("click", function () {
        var y = window.scrollY;
        mode = x[0];
        terapkanFilter(wrap);
        window.scrollTo({ top: y, behavior: "auto" });
      });
      row.appendChild(b);
    });
    return row;
  }

  // Cek nama tidak dipakai untuk pulsa/kuota: kotak cek nama disembunyikan
  function aturCekNama(aktif) {
    var u = document.getElementById("purchaseUserId");
    var el = document.querySelector(".zu-name");
    if (!u || !el) return;
    var box = el.closest('[class*="cek"],[id*="cek"]');
    if (!box) {
      box = el;
      while (box.parentElement && !box.parentElement.contains(u)) box = box.parentElement;
    }
    box.style.display = aktif ? "none" : "";
  }

  // Ikon di kotak ringkasan bawah mengikuti produk yang dipilih
  function sinkronIkonRingkasan(wrap) {
    var box = document.querySelector("#zu-pesan-box .zp-ico");
    var act = wrap.querySelector(".zu-purchase-package.active .zn-ico");
    if (!box || !act) return;
    var html = act.innerHTML;
    if (box.getAttribute("data-zn") === html) return;
    box.innerHTML = html;
    box.setAttribute("data-zn", html);
  }

  function tampil() {
    var wrap = document.getElementById("purchasePackages");
    if (!wrap) return;

    var langsung = Array.from(wrap.children).filter(function (c) {
      return c.classList && c.classList.contains("zu-purchase-package");
    });
    if (!langsung.length) {
      terapkanFilter(wrap);
      aturCekNama(!!wrap.querySelector("#zu-type-row"));
      sinkronIkonRingkasan(wrap);
      return;
    }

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
    langsung.forEach(function (b) {
      var nama = b.getAttribute("data-pack") || "";
      (isMember(nama) ? mem : lain).push(b);
    });

    wrap.innerHTML = "";
    wrap.classList.add("zn-wrap");

    if (mem.length) {
      wrap.appendChild(label("Special Items"));
      var g1 = grid();
      mem.forEach(function (b) {
        hias(b, cur, "vip", "");
        g1.appendChild(b);
      });
      wrap.appendChild(g1);
    }

    if (lain.length) {
      var adaPulsa = lain.some(function (b) { return tipeProduk(b.getAttribute("data-pack")) === "pulsa"; });
      var adaKuota = lain.some(function (b) { return tipeProduk(b.getAttribute("data-pack")) === "kuota"; });

      if (adaPulsa || adaKuota) {
        if (!adaPulsa) mode = "kuota";
        if (!adaKuota) mode = "pulsa";
        wrap.appendChild(buatTombolTipe(wrap));
      }

      wrap.appendChild(label(labelMata(cur)));
      var g2 = grid();
      lain.forEach(function (b) {
        hias(b, cur, jenis, logo);
        g2.appendChild(b);
      });
      wrap.appendChild(g2);
    }

    terapkanFilter(wrap);
    aturCekNama(!!wrap.querySelector("#zu-type-row"));
    sinkronIkonRingkasan(wrap);
  }

  setInterval(function () {
    try { tampil(); } catch (e) {}
  }, 300);
})();
