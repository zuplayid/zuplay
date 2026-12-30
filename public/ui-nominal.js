(function () {
  if (window.__zuNominal4) return;
  window.__zuNominal4 = true;

  var css = document.createElement("style");
  css.textContent =
    "#purchasePackages.zn-wrap{display:block !important;width:100%;font-family:'Plus Jakarta Sans',system-ui,sans-serif}" +
    "#purchasePackages .zn-lbl{display:block;width:100%;font-size:15px;font-weight:800;color:#e8f5ee;margin:14px 0 10px}" +
    "#purchasePackages .zn-grid{display:grid !important;grid-template-columns:1fr 1fr;gap:12px;width:100%;margin-bottom:8px}" +
    "#purchasePackages .zu-purchase-package.zn-done{display:flex !important;flex-direction:column !important;align-items:stretch !important;justify-content:flex-start !important;width:100% !important;min-width:0;min-height:128px;height:auto !important;padding:0 !important;margin:0;box-sizing:border-box;overflow:hidden;border-radius:14px;background:#4f4c60;border:1px solid #6b6682;color:#f1f1f5;text-align:left;cursor:pointer}" +
    "#purchasePackages .zu-purchase-package.zn-done.active{border:2px solid #00cc77}" +
    "#purchasePackages .zn-name{padding:12px 12px 4px;font-size:14px;font-weight:700;line-height:1.25;color:#f1f1f5;word-break:break-word}" +
    "#purchasePackages .zn-row{display:flex;align-items:center;gap:8px;padding:0 12px;flex:1;min-height:34px}" +
    "#purchasePackages .zn-ico{display:flex;align-items:center;flex:0 0 auto;line-height:0}" +
    "#purchasePackages .zn-price{font-size:16px;font-weight:800;color:#facc15;white-space:nowrap}" +
    "#purchasePackages .zn-foot{background:#746e88;padding:8px 10px;display:flex;justify-content:flex-end}" +
    "#purchasePackages .zn-ship{display:inline-flex;align-items:center;gap:4px;background:#fff;color:#1f5f3f;font-size:10px;font-weight:800;font-style:italic;padding:4px 8px;border-radius:8px;white-space:nowrap}";
  document.head.appendChild(css);

  var BOLT = '<svg width="10" height="10" viewBox="0 0 24 24" fill="#1f5f3f"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>';

  var ICON = {
    vip: '<svg width="40" height="26" viewBox="0 0 40 26"><rect x="1" y="1" width="38" height="24" rx="4" fill="#facc15" stroke="#b45309"/><rect x="4" y="5" width="32" height="3" fill="#b45309" opacity=".45"/><text x="20" y="19" text-anchor="middle" font-size="9" font-weight="900" fill="#3b2a05" font-family="sans-serif">VIP</text></svg>',
    dia: '<svg width="28" height="28" viewBox="0 0 24 24" fill="rgba(56,189,248,.25)" stroke="#38bdf8" stroke-width="1.4" stroke-linejoin="round"><path d="M6 4h12l4 5-10 11L2 9z"/><path d="M2 9h20M9 4l3 5 3-5M12 9l0 11"/></svg>',
    uc: '<svg width="28" height="28" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#facc15" stroke="#b45309"/><text x="12" y="15.5" text-anchor="middle" font-size="8" font-weight="900" fill="#3b2a05" font-family="sans-serif">UC</text></svg>'
  };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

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

  // Susun ulang isi kartu: nama di atas, logo + harga di tengah, badge di bawah.
  // Tombolnya sendiri tidak dibuat ulang, jadi klik dari renderPurchase tetap jalan.
  function hias(btn, jenis, pubg) {
    if (btn.classList.contains("zn-done")) return;

    var amountEl = btn.querySelector(".amount");
    var priceEl = btn.querySelector(".price");
    var nama = amountEl ? amountEl.textContent : (btn.getAttribute("data-pack") || "");
    var harga = priceEl ? priceEl.textContent : "";

    if (pubg) nama = nama.replace(/\bDiamonds?\b/gi, "UC");

    btn.innerHTML =
      '<div class="zn-name">' + esc(nama) + '</div>' +
      '<div class="zn-row"><span class="zn-ico">' + ICON[jenis] + '</span>' +
        '<span class="zn-price">' + esc(harga) + '</span></div>' +
      '<div class="zn-foot"><span class="zn-ship">' + BOLT + ' Pengiriman INSTAN</span></div>';

    btn.classList.add("zn-done");
  }

  function tampil() {
    var wrap = document.getElementById("purchasePackages");
    if (!wrap) return;

    var langsung = Array.from(wrap.children).filter(function (c) {
      return c.classList && c.classList.contains("zu-purchase-package");
    });

    if (!langsung.length) return;

    var pubg = isPubg();
    var mem = [];
    var dia = [];

    langsung.forEach(function (b) {
      var nama = b.getAttribute("data-pack") || "";
      (isMember(nama) ? mem : dia).push(b);
    });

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
