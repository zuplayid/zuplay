(function () {
  var BE = "https://zuplay-backend.zuplay-id.workers.dev";
  var MAP = { "Telkomsel": "telkomsel", "Indosat": "indosat", "by.U": "by.u", "XL": "xl", "AXIS": "axis", "Tri": "tri", "Smartfren": "smartfren" };
  var OPSI_HARI = [0, 1, 3, 5, 7, 14, 15, 28, 30];
  var tab = "kuota";
  var filterHari = {};
  window.zuOperatorItems = window.zuOperatorItems || {};

  function isKuota(name) { return /GB|HARI/i.test(String(name)); }
  function hariOf(name) { var m = String(name).match(/(\d+)\s*HARI/i); return m ? Number(m[1]) : 0; }
  function currentGame() { return typeof zuCurrentGame !== "undefined" ? zuCurrentGame : ""; }

  async function ambil(op) {
    var out = [];
    var tipe = ["pulsa", "kuota"];
    for (var i = 0; i < tipe.length; i++) {
      try {
        var r = await fetch(BE + "/api/catalog/pulsa?op=" + op + "&type=" + tipe[i]);
        var j = await r.json();
        if (j.success && j.data) {
          j.data.forEach(function (p) {
            if (!p.habis) out.push({ code: p.code, name: p.name, price: Number(p.sell_price) });
          });
        }
      } catch (e) {}
    }
    return out;
  }

  function applyFilter(nama) {
    var all = window.zuOperatorItems[nama];
    if (!all || !zuOperatorData[nama]) return;
    var list;
    if (tab === "pulsa") {
      list = all.filter(function (x) { return !isKuota(x.name); });
    } else {
      var h = filterHari[nama] || 0;
      list = all.filter(function (x) {
        return isKuota(x.name) && (!h || hariOf(x.name) === h);
      });
    }
    var packs = list.map(function (x) { return [x.name, x.price]; });
    zuOperatorData[nama].packs = packs;
    if (typeof zuGameData !== "undefined" && zuGameData[nama]) zuGameData[nama].packs = packs;
  }

  async function isi() {
    if (typeof zuOperatorData === "undefined") return;
    for (var nama in MAP) {
      var items = await ambil(MAP[nama]);
      if (!items.length || !zuOperatorData[nama]) continue;
      window.zuOperatorItems[nama] = items;
      applyFilter(nama);
    }
    ensureUI();
  }

  function tabButtons() {
    return Array.from(document.querySelectorAll("button")).filter(function (b) {
      var t = b.textContent.trim();
      return t.length < 20 && /(Pulsa|Kuota)$/.test(t);
    });
  }

  function ensureUI() {
    var btns = tabButtons();
    var kuotaBtn = btns.filter(function (b) { return /Kuota$/.test(b.textContent.trim()); })[0];
    var pulsaBtn = btns.filter(function (b) { return /Pulsa$/.test(b.textContent.trim()); })[0];
    if (!kuotaBtn || !pulsaBtn) return;

    [kuotaBtn, pulsaBtn].forEach(function (b) {
      if (b.dataset.zuTab) return;
      b.dataset.zuTab = "1";
      b.addEventListener("click", function () {
        tab = b === kuotaBtn ? "kuota" : "pulsa";
        setTimeout(function () {
          var g = currentGame();
          if (g && window.zuOperatorItems[g]) {
            applyFilter(g);
            window.renderPurchase(g);
          }
          ensureUI();
        }, 50);
      });
    });

    var anchor = kuotaBtn.parentElement;
    var box = document.getElementById("zu-hari");
    if (!box) {
      box = document.createElement("div");
      box.id = "zu-hari";
      box.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;margin:10px 0";
      OPSI_HARI.forEach(function (h) {
        var c = document.createElement("button");
        c.type = "button";
        c.dataset.hari = String(h);
        c.textContent = h === 0 ? "Semua" : h + " HARI";
        c.style.cssText = "padding:8px 14px;border-radius:999px;border:1px solid #2a5a42;background:#0d2318;color:#c9e8d6;font-size:13px;font-weight:700;cursor:pointer";
        c.addEventListener("click", function () {
          var g = currentGame();
          if (!g) return;
          filterHari[g] = h;
          applyFilter(g);
          window.renderPurchase(g);
          ensureUI();
        });
        box.appendChild(c);
      });
    }
    if (box.previousElementSibling !== anchor) {
      anchor.insertAdjacentElement("afterend", box);
    }

    var g2 = currentGame();
    var show = tab === "kuota" && g2 && window.zuOperatorItems[g2];
    box.style.display = show ? "flex" : "none";

    var active = filterHari[g2] || 0;
    box.querySelectorAll("button").forEach(function (c) {
      var on = Number(c.dataset.hari) === active;
      c.style.background = on ? "#00cc77" : "#0d2318";
      c.style.color = on ? "#03200f" : "#c9e8d6";
      c.style.borderColor = on ? "transparent" : "#2a5a42";
    });
  }

  window.zuOperatorReady = isi();
  setInterval(ensureUI, 700);
})();
