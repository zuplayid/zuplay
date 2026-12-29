(function () {
  if (window.__zuNominal) return;
  window.__zuNominal = true;

  var css = document.createElement("style");
  css.textContent =
    "#zu-nominal{font-family:'Plus Jakarta Sans',system-ui,sans-serif;margin-top:6px}" +
    "#zu-nominal .zn-label{font-size:15px;font-weight:800;color:#e8f5ee;margin:16px 0 10px}" +
    "#zu-nominal .zn-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}" +
    "#zu-nominal .zn-card{display:flex;flex-direction:column;position:relative;min-height:116px;padding:12px 12px 0;background:#0d2318;border:1px solid #1d4a34;border-radius:14px;overflow:hidden;cursor:pointer;text-align:left;color:#e8f5ee;font-family:inherit;transition:transform .15s,border-color .2s,box-shadow .2s,background .2s}" +
    "#zu-nominal .zn-card:active{transform:scale(.96)}" +
    "#zu-nominal .zn-card.zn-on{border-color:#00cc77;background:#11301f;box-shadow:0 0 0 2px rgba(0,204,119,.35),0 0 16px rgba(0,204,119,.25)}" +
    "#zu-nominal .zn-name{font-size:13px;font-weight:700;line-height:1.25;min-height:32px}" +
    "#zu-nominal .zn-row{display:flex;align-items:center;gap:8px;margin-top:8px}" +
    "#zu-nominal .zn-ico{flex:0 0 auto}" +
    "#zu-nominal .zn-price{font-size:15px;font-weight:800;color:#facc15}" +
    "#zu-nominal .zn-foot{margin:auto -12px 0;padding:6px 10px;background:#0a1a12;border-top:1px solid #1d4a34;display:flex;justify-content:flex-end}" +
    "#zu-nominal .zn-ship{display:flex;align-items:center;gap:4px;font-size:10px;font-weight:800;color:#00f0a0}";
  document.head.appendChild(css);

  var ICON_VIP =
    '<svg class="zn-ico" width="40" height="26" viewBox="0 0 40 26"><rect x="1" y="1" width="38" height="24" rx="4" fill="#facc15" stroke="#b45309" stroke-width="1"/><rect x="4" y="5" width="32" height="3" fill="#b45309" opacity=".45"/><text x="20" y="19" text-anchor="middle" font-size="9" font-weight="900" fill="#3b2a05" font-family="sans-serif">VIP</text></svg>';
  var ICON_DIA =
    '<svg class="zn-ico" width="26" height="26" viewBox="0 0 24 24" fill="rgba(56,189,248,.25)" stroke="#38bdf8" stroke-width="1.4" stroke-linejoin="round"><path d="M6 4h12l4 5-10 11L2 9z"/><path d="M2 9h20M9 4l3 5 3-5M12 9l0 11"/></svg>';
  var ICON_UC =
    '<svg class="zn-ico" width="26" height="26" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#facc15" stroke="#b45309" stroke-width="1.2"/><text x="12" y="15.5" text-anchor="middle" font-size="8" font-weight="900" fill="#3b2a05" font-family="sans-serif">UC</text></svg>';
  var ICON_BOLT =
    '<svg width="10" height="10" viewBox="0 0 24 24" fill="#00f0a0"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>';

  var root = null, cont = null, hidden = [], sig = "", items = [];

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function rp(n) {
    return "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID");
  }

  function judul(s) {
    return String(s)
      .toLowerCase()
      .replace(/(^|[\s(])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); })
      .replace(/\bUc\b/g, "UC");
  }

  function namaGame() {
    var els = Array.from(document.querySelectorAll("div,span,h1,h2,h3,p")).filter(function (e) {
      var t = e.textContent.trim();
      return /^Top Up /i.test(t) && t.length < 60 && e.children.length <= 3;
    });
    return els.length ? els[0].textContent.trim().replace(/^Top Up\s*/i, "") : "";
  }

  function mataUang(nama) {
    return /PUBG|PLAYERUNKNOWN/i.test(nama || "") ? "UC" : "Diamond";
  }

  function isMember(n) {
    return /MEMBER|BP CARD|BOOYAH/i.test(n);
  }

  function dataGame() {
    var g = window.zuCurrentGame;
    if (!g) return null;
    if (window.zuGameData && zuGameData[g] && zuGameData[g].packs && zuGameData[g].packs.length) {
      return zuGameData[g].packs.map(function (p) { return [p[0], Number(p[1])]; });
    }
    if (window.zuOperatorItems && zuOperatorItems[g] && zuOperatorItems[g].length) {
      return zuOperatorItems[g].map(function (x) {
        return Array.isArray(x) ? [x[0], Number(x[1])] : [x.name, Number(x.price)];
      });
    }
    return null;
  }

  function cariAsli(nama) {
    var target = String(nama).toUpperCase();
    var best = null, bestLen = 1e9;
    document.querySelectorAll("div,span,b,p,strong,label,h3,h4").forEach(function (e) {
      if (e.closest && e.closest("#zu-nominal")) return;
      var t = e.textContent.trim();
      if (t.toUpperCase() === target && t.length < bestLen) {
        best = e;
        bestLen = t.length;
      }
    });
    return best;
  }

  function cariCont(packs) {
    var first = cariAsli(packs[0][0]);
    var last = cariAsli(packs[packs.length - 1][0]);
    if (!first || !last) return null;
    var c = first;
    while (c && !c.contains(last)) c = c.parentElement;
    return c;
  }

  function restoreHidden() {
    hidden.forEach(function (e) { e.style.display = ""; });
    hidden = [];
  }

  function sembunyikanAsli(c) {
    var names = items.map(function (x) { return String(x[0]).toUpperCase(); });
    var labelRe = /^(SPECIAL ITEMS|DIAMONDS|UC)$/i;
    var guardRe = /PILIH NOMINAL|PILIH PRODUK/i;
    var first = null;
    Array.from(c.children).forEach(function (ch) {
      if (ch.id === "zu-nominal") return;
      var raw = ch.textContent;
      if (guardRe.test(raw)) return;
      var up = raw.toUpperCase();
      var hit = labelRe.test(raw.trim()) || names.some(function (n) { return up.indexOf(n) !== -1; });
      if (hit) {
        ch.style.display = "none";
        hidden.push(ch);
        if (!first) first = ch;
      }
    });
    return first;
  }

  function kartu(p, i, ico, mem, cur) {
    var t = judul(p[0]);
    if (!mem) {
      t = cur === "UC" ? t.replace(/\bDiamonds?\b/i, "UC") : t.replace(/\bDiamond\b/i, "Diamonds");
    }
    return (
      '<button type="button" class="zn-card" data-i="' + i + '">' +
        '<div class="zn-name">' + esc(t) + '</div>' +
        '<div class="zn-row">' + ico + '<span class="zn-price">' + rp(p[1]) + '</span></div>' +
        '<div class="zn-foot"><span class="zn-ship">' + ICON_BOLT + ' Pengiriman INSTAN</span></div>' +
      '</button>'
    );
  }

  function htmlFor(nama) {
    var cur = mataUang(nama);
    var mem = [], cu = [];
    items.forEach(function (p, i) { (isMember(p[0]) ? mem : cu).push(i); });

    var out = "";
    if (mem.length) {
      out +=
        '<div class="zn-label">Special Items</div><div class="zn-grid">' +
        mem.map(function (i) { return kartu(items[i], i, ICON_VIP, true, cur); }).join("") +
        "</div>";
    }
    if (cu.length) {
      out +=
        '<div class="zn-label">' + (cur === "UC" ? "UC" : "Diamonds") + '</div><div class="zn-grid">' +
        cu.map(function (i) {
          return kartu(items[i], i, cur === "UC" ? ICON_UC : ICON_DIA, false, cur);
        }).join("") +
        "</div>";
    }
    return out;
  }

  function pilih(i) {
    var p = items[i];
    if (!p) return;
    var el = cariAsli(p[0]);
    if (el) el.click();
  }

  function hapusRoot() {
    restoreHidden();
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null;
    cont = null;
    sig = "";
  }

  function tick() {
    try {
      var packs = dataGame();
      if (!packs) {
        hapusRoot();
        return;
      }

      var nama = namaGame();
      var key = window.zuCurrentGame + "|" + nama + "|" + JSON.stringify(packs);
      var c = cont && document.body.contains(cont) ? cont : cariCont(packs);
      if (!c) return;

      var rootAman = root && root.parentNode === c && document.body.contains(root);

      if (key !== sig || !rootAman) {
        sig = key;
        cont = c;
        restoreHidden();
        items = packs;

        var first = sembunyikanAsli(c);
        if (!root) {
          root = document.createElement("div");
          root.id = "zu-nominal";
          root.addEventListener("click", function (e) {
            var btn = e.target.closest ? e.target.closest(".zn-card") : null;
            if (!btn || !root.contains(btn)) return;
            pilih(Number(btn.getAttribute("data-i")));
          });
        }
        if (root.parentNode) root.parentNode.removeChild(root);
        root.innerHTML = htmlFor(nama);
        if (first) c.insertBefore(root, first);
        else c.appendChild(root);
      }

      if (root && root.parentNode) {
        root.querySelectorAll(".zn-card").forEach(function (b) {
          var p = items[Number(b.getAttribute("data-i"))];
          b.classList.toggle("zn-on", !!p && window.zuCurrentPack === p[0]);
        });
      }
    } catch (e) {}
  }

  setInterval(tick, 400);
})();
