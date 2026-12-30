(function () {
  if (window.__zuNominal2) return;
  window.__zuNominal2 = true;

  var css = document.createElement("style");
  css.textContent =
    ".zn-wrap{font-family:'Plus Jakarta Sans',system-ui,sans-serif}" +
    ".zn-lbl{font-size:15px;font-weight:800;color:#e8f5ee;margin:14px 0 8px}" +
    ".zn-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:6px}" +
    ".zn-tag{position:relative;padding-right:44px !important}" +
    ".zn-ico{position:absolute;top:10px;right:10px;line-height:0;pointer-events:none}";
  document.head.appendChild(css);

  var ICON = {
    vip: '<svg width="36" height="24" viewBox="0 0 40 26"><rect x="1" y="1" width="38" height="24" rx="4" fill="#facc15" stroke="#b45309"/><text x="20" y="18" text-anchor="middle" font-size="10" font-weight="900" fill="#3b2a05" font-family="sans-serif">VIP</text></svg>',
    dia: '<svg width="24" height="24" viewBox="0 0 24 24" fill="rgba(56,189,248,.25)" stroke="#38bdf8" stroke-width="1.4" stroke-linejoin="round"><path d="M6 4h12l4 5-10 11L2 9z"/><path d="M2 9h20M9 4l3 5 3-5M12 9l0 11"/></svg>',
    uc: '<svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#facc15" stroke="#b45309"/><text x="12" y="15.5" text-anchor="middle" font-size="8" font-weight="900" fill="#3b2a05" font-family="sans-serif">UC</text></svg>'
  };

  function norm(s) {
    return String(s).replace(/\s+/g, " ").trim().toUpperCase();
  }

  function listNama() {
    var g = window.zuCurrentGame;
    if (!g) return null;
    if (window.zuGameData && zuGameData[g] && zuGameData[g].packs && zuGameData[g].packs.length) {
      return zuGameData[g].packs.map(function (p) { return p[0]; });
    }
    if (window.zuOperatorItems && zuOperatorItems[g] && zuOperatorItems[g].length) {
      return zuOperatorItems[g].map(function (x) { return Array.isArray(x) ? x[0] : x.name; });
    }
    return null;
  }

  function isPubg() {
    var h = Array.from(document.querySelectorAll("div,span,h1,h2,h3,p")).find(function (e) {
      return /^Top Up /i.test(e.textContent.trim()) && e.children.length <= 3;
    });
    var teks = String(window.zuCurrentGame || "") + " " + (h ? h.textContent : "");
    return /pubg|playerunknown/i.test(teks);
  }

  function isMember(n) {
    return /MEMBER|BP CARD|BOOYAH/i.test(n);
  }

  function cariKartu(names) {
    var targets = names.map(norm);
    var hasil = [];
    var semua = Array.from(document.querySelectorAll("div,button,a,li,article"));

    targets.forEach(function (t, idx) {
      var best = null;
      semua.forEach(function (el) {
        if (el.closest && el.closest(".zn-wrap")) return;
        var x = norm(el.textContent);
        if (x.indexOf(t) !== 0) return;
        if (x.length > t.length + 80) return;
        if (!best || el.textContent.length < best.textContent.length) best = el;
      });
      if (!best) return;

      var card = best;
      while (card.parentElement && card.parentElement !== document.body) {
        var pt = norm(card.parentElement.textContent);
        var ada = targets.some(function (o, j) { return j !== idx && pt.indexOf(o) !== -1; });
        if (ada) break;
        card = card.parentElement;
      }
      hasil.push({ nama: names[idx], el: card, mem: isMember(names[idx]) });
    });
    return hasil;
  }

  function lbl(teks) {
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

  function tandai(el, jenis) {
    el.classList.add("zn-done", "zn-tag");
    var s = document.createElement("span");
    s.className = "zn-ico";
    s.innerHTML = ICON[jenis];
    el.appendChild(s);
  }

  function gantiUC(el) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var list = [];
    var n;
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (t) {
      t.nodeValue = t.nodeValue.replace(/\bDiamonds?\b/gi, "UC");
    });
  }

  function tampil() {
    var names = listNama();
    if (!names || !names.length) return;

    var all = cariKartu(names);
    if (!all.length || all[0].el.classList.contains("zn-done")) return;

    var parent = all[0].el.parentElement;
    if (!parent) return;
    all = all.filter(function (k) { return k.el.parentElement === parent; });

    var pubg = isPubg();
    var wrap = document.createElement("div");
    wrap.className = "zn-wrap";
    parent.insertBefore(wrap, all[0].el);

    var mem = all.filter(function (k) { return k.mem; });
    var dia = all.filter(function (k) { return !k.mem; });

    if (mem.length) {
      wrap.appendChild(lbl("Special Items"));
      var g1 = grid();
      mem.forEach(function (k) {
        tandai(k.el, "vip");
        g1.appendChild(k.el);
      });
      wrap.appendChild(g1);
    }

    if (dia.length) {
      wrap.appendChild(lbl(pubg ? "UC" : "Diamonds"));
      var g2 = grid();
      dia.forEach(function (k) {
        if (pubg) {
          gantiUC(k.el);
          tandai(k.el, "uc");
        } else {
          tandai(k.el, "dia");
        }
        g2.appendChild(k.el);
      });
      wrap.appendChild(g2);
    }
  }

  setInterval(function () {
    try { tampil(); } catch (e) {}
  }, 500);
})();
