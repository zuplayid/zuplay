(function () {
  var OPS = ["telkomsel", "indosat", "by.u", "xl", "axis", "tri", "smartfren"];
  var BE = "https://zuplay-backend.zuplay-id.workers.dev";

  var css = document.createElement("style");
  css.textContent =
    ".plx-tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0}" +
    ".plx-tabs button{padding:12px;border:0;border-radius:10px;background:#1a2a20;color:#e8f5ee;font-weight:700;font-size:15px;cursor:pointer}" +
    ".plx-tabs button.on{background:#00cc77;color:#03200f}" +
    ".plx-item{display:flex;justify-content:space-between;align-items:center;padding:12px;margin-bottom:8px;border-radius:10px;background:#0d2318;color:#e8f5ee;font-size:14px}" +
    ".plx-price{color:#00f0a0;font-weight:800;white-space:nowrap;margin-left:8px}" +
    ".plx-msg{color:#8fb8a2;font-size:13px;padding:8px}";
  document.head.appendChild(css);

  function rp(n) { return "Rp " + Number(n).toLocaleString("id-ID"); }

  async function muat(box, op, tipe) {
    box.innerHTML = '<div class="plx-msg">Memuat...</div>';
    try {
      var r = await fetch(BE + "/api/catalog/pulsa?op=" + op + "&type=" + tipe);
      var j = await r.json();
      if (!j.success || !j.data.length) { box.innerHTML = '<div class="plx-msg">Belum ada produk.</div>'; return; }
      box.innerHTML = j.data.map(function (p) {
        return '<div class="plx-item"><span>' + p.name + '</span><span class="plx-price">' + rp(p.sell_price) + "</span></div>";
      }).join("");
    } catch (e) { box.innerHTML = '<div class="plx-msg">Tidak dapat memuat produk.</div>'; }
  }

  function pasang(card, op) {
    if (card.dataset.plxDone) return;
    card.dataset.plxDone = "1";
    var head = card.children[0];
    Array.from(card.children).forEach(function (c, i) { if (i > 0) c.remove(); });

    var wrap = document.createElement("div");
    wrap.innerHTML = '<div class="plx-tabs"><button data-t="pulsa" class="on">📱 Pulsa</button><button data-t="kuota">📶 Data</button></div><div class="plx-list"></div>';
    card.appendChild(wrap);

    var list = wrap.querySelector(".plx-list");
    wrap.querySelector(".plx-tabs").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-t]");
      if (!b) return;
      wrap.querySelectorAll(".plx-tabs button").forEach(function (x) { x.classList.toggle("on", x === b); });
      muat(list, op, b.getAttribute("data-t"));
    });
    muat(list, op, "pulsa");
  }

  function cariJudul() {
    return Array.from(document.querySelectorAll("div, span, b, p, h1, h2, h3")).find(function (el) {
      return el.children.length === 0 && el.textContent.trim() === "Pilih Diamond";
    });
  }

  document.addEventListener("click", function (e) {
    var el = e.target.closest("a, div, button");
    if (!el) return;
    var teks = (el.textContent || "").trim().toLowerCase();
    if (teks.length > 15) return;
    var op = OPS.find(function (o) { return teks.indexOf(o) !== -1; });
    if (!op) return;
    var tries = 0;
    var iv = setInterval(function () {
      var judul = cariJudul();
      if (judul) {
        clearInterval(iv);
        var header = judul.parentElement.parentElement;
        var card = header.parentElement;
        if (card) pasang(card, op);
      }
      if (++tries > 30) clearInterval(iv);
    }, 200);
  }, true);
})();
