(function () {
  if (window.__zuNominal3) return;
  window.__zuNominal3 = true;

  var css = document.createElement("style");
  css.textContent =
    ".zn-wrap{font-family:'Plus Jakarta Sans',system-ui,sans-serif}" +
    ".zn-lbl{font-size:15px;font-weight:800;color:#e8f5ee;margin:14px 0 8px}" +
    ".zn-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:6px}" +
    ".zn-ico{display:inline-block;vertical-align:middle;margin-right:6px;line-height:0}";
  document.head.appendChild(css);

  var ICON = {
    vip: '<svg width="30" height="20" viewBox="0 0 40 26"><rect x="1" y="1" width="38" height="24" rx="4" fill="#facc15" stroke="#b45309"/><text x="20" y="18" text-anchor="middle" font-size="10" font-weight="900" fill="#3b2a05" font-family="sans-serif">VIP</text></svg>',
    dia: '<svg width="20" height="20" viewBox="0 0 24 24" fill="rgba(56,189,248,.25)" stroke="#38bdf8" stroke-width="1.4" stroke-linejoin="round"><path d="M6 4h12l4 5-10 11L2 9z"/><path d="M2 9h20M9 4l3 5 3-5M12 9l0 11"/></svg>',
    uc: '<svg width="20" height="20" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#facc15" stroke="#b45309"/><text x="12" y="15.5" text-anchor="middle" font-size="8" font-weight="900" fill="#3b2a05" font-family="sans-serif">UC</text></svg>'
  };

  function isMember(n) {
    return /MEMBER|BP CARD|BOOYAH/i.test(n);
  }

  function isPubg() {
    return /PUBG|PLAYERUNKNOWN/i.test(String(window.zuCurrentGame || ""));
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

  function hias(btn, jenis, pubg) {
    if (btn.classList.contains("zn-done")) return;
    btn.classList.add("zn-done");

    var amount = btn.querySelector(".amount");
    var currency = btn.querySelector(".currency");

    if (pubg) {
      if (amount) amount.textContent = amount.textContent.replace(/\bDiamonds?\b/gi, "UC");
      if (currency) currency.textContent = "UC";
    }

    var ico = document.createElement("span");
    ico.className = "zn-ico";
    ico.innerHTML = ICON[jenis];
    btn.insertBefore(ico, btn.firstChild);
  }

  function tampil() {
    var wrap = document.getElementById("purchasePackages");
    if (!wrap) return;

    var langsung = Array.from(wrap.children).filter(function (c) {
      return c.classList && c.classList.contains("zu-purchase-package");
    });

    // Belum disusun ulang (baru dirender oleh renderPurchase)
    if (!langsung.length) return;

    var pubg = isPubg();
    var mem = [];
    var dia = [];

    langsung.forEach(function (b) {
      var nama = b.getAttribute("data-pack") || "";
      (isMember(nama) ? mem : dia).push(b);
    });

    // Tombol dipindah, bukan dibuat ulang, supaya klik dari renderPurchase tetap jalan
    wrap.innerHTML = "";
    wrap.classList.add("zn-wrap");

    if (mem.length) {
      wrap.appendChild(label("Special Items"));
      var g1 = grid();
      mem.forEach(function (b) {
        hias(b, "vip", pubg);
        g1.appendChild(b);
      });
      wrap.appendChild(g1);
    }

    if (dia.length) {
      wrap.appendChild(label(pubg ? "UC" : "Diamonds"));
      var g2 = grid();
      dia.forEach(function (b) {
        hias(b, pubg ? "uc" : "dia", pubg);
        g2.appendChild(b);
      });
      wrap.appendChild(g2);
    }
  }

  setInterval(function () {
    try { tampil(); } catch (e) {}
  }, 300);
})();
