(function () {
  var OPS = ["telkomsel", "indosat", "by-u", "xl", "axis", "tri", "smartfren"];
  var NAMA = { "telkomsel": "Telkomsel", "indosat": "Indosat", "by-u": "by.U", "xl": "XL", "axis": "AXIS", "tri": "Tri", "smartfren": "Smartfren" };
  var BE = "https://zuplay-backend.zuplay-id.workers.dev";

  var css = document.createElement("style");
  css.textContent =
    ".pu-bar{display:flex;gap:6px;margin:6px 0 2px}" +
    ".pu-bar button{flex:1;padding:7px 4px;border:1px solid #00cc77;background:#fff;color:#0b1210;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer}" +
    ".pu-bar button.on{background:#00cc77;color:#03200f}" +
    ".pu-panel{margin:8px 0 16px;padding:10px;border-radius:12px;background:rgba(255,255,255,.95);color:#0b1210}" +
    ".pu-item{display:flex;justify-content:space-between;align-items:center;padding:8px 4px;border-bottom:1px solid #e1e9e4;font-size:13px}" +
    ".pu-item b{color:#0b1210}.pu-price{color:#00a862;font-weight:800;white-space:nowrap}" +
    ".pu-msg{color:#6b7a72;font-size:13px;padding:8px}";
  document.head.appendChild(css);

  var panel = document.createElement("div");
  panel.className = "pu-panel";
  panel.hidden = true;
  document.body.appendChild(panel);

  var aktif = null;

  async function muat(op, tipe) {
    panel.innerHTML = '<div class="pu-msg">Memuat...</div>';
    try {
      var r = await fetch(BE + "/api/catalog/pulsa?op=" + op + "&type=" + tipe);
      var j = await r.json();
      if (!j.success || !j.data.length) { panel.innerHTML = '<div class="pu-msg">Belum ada produk.</div>'; return; }
      panel.innerHTML = j.data.map(function (p) {
        return '<div class="pu-item"><b>' + p.name + "</b><span class='pu-price'>Rp " + Number(p.sell_price).toLocaleString("id-ID") + "</span></div>";
      }).join("");
    } catch (e) { panel.innerHTML = '<div class="pu-msg">Tidak dapat memuat produk.</div>'; }
  }

  // Pasang tombol Pulsa | Kuota di bawah setiap kartu operator
  function pasangTombol() {
    OPS.forEach(function (op) {
      var nama = NAMA[op].toLowerCase();
      var kartu = Array.prototype.find.call(document.querySelectorAll("a, div, button"), function (el) {
        var t = (el.textContent || "").trim().toLowerCase();
        return t.length < 40 && t.indexOf(nama) !== -1 && el.children.length < 4 && !el.querySelector(".pu-bar") &&
          t.indexOf("diamond") === -1 && t.indexOf("gb") === -1 && t.indexOf("pulsa 5") === -1;
      });
      if (!kartu || kartu.querySelector(".pu-bar")) return;
      var bar = document.createElement("div");
      bar.className = "pu-bar";
      bar.innerHTML = '<button data-t="pulsa">Pulsa</button><button data-t="kuota">Kuota</button>';
      bar.addEventListener("click", function (e) {
        var b = e.target.closest("button[data-t]");
        if (!b) return;
        e.preventDefault(); e.stopPropagation();
        bar.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); });
        aktif = op;
        panel.hidden = false;
        kartu.after(panel);
        muat(op, b.getAttribute("data-t"));
      });
      kartu.appendChild(bar);
    });
  }

  setTimeout(pasangTombol, 1500);
  setTimeout(pasangTombol, 4000);
})();
