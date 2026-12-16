(function () {
  var OPS = ["telkomsel", "indosat", "by-u", "xl", "axis", "tri", "smartfren"];
  var NAMA = { "telkomsel": "Telkomsel", "indosat": "Indosat", "by-u": "by.U", "xl": "XL", "axis": "AXIS", "tri": "Tri", "smartfren": "Smartfren" };
  var BE = "https://zuplay-backend.zuplay-id.workers.dev";

  var css = document.createElement("style");
  css.textContent =
    ".pu-wrap{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:80;overflow:auto;padding:12px}" +
    ".pu-card{max-width:560px;margin:10px auto;background:#f2f6f4;border-radius:16px;overflow:hidden;color:#0b1210}" +
    ".pu-head{background:#0d6b3f;color:#fff;padding:14px 16px;display:flex;justify-content:space-between;align-items:center}" +
    ".pu-head b{font-size:18px}" +
    ".pu-head button{border:0;background:rgba(255,255,255,.2);color:#fff;border-radius:8px;padding:6px 10px;cursor:pointer}" +
    ".pu-tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px}" +
    ".pu-tabs button{padding:12px;border:0;border-radius:10px;background:#fff;font-weight:700;font-size:15px;cursor:pointer;color:#0b1210}" +
    ".pu-tabs button.on{background:#0d6b3f;color:#fff}" +
    ".pu-list{padding:0 12px 16px}" +
    ".pu-item{background:#fff;border-radius:12px;padding:12px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center}" +
    ".pu-item small{display:block;color:#6b7a72;font-size:12px}" +
    ".pu-item strong{font-size:15px}" +
    ".pu-price{color:#0d6b3f;font-weight:800;font-size:16px;white-space:nowrap}" +
    ".pu-msg{text-align:center;color:#6b7a72;padding:20px}";
  document.head.appendChild(css);

  var box = document.createElement("div");
  box.className = "pu-wrap";
  box.hidden = true;
  box.innerHTML =
    '<div class="pu-card">' +
    '<div class="pu-head"><b id="puJudul">Indosat</b><button id="puTutup">Tutup</button></div>' +
    '<div class="pu-tabs"><button data-t="pulsa" class="on">📱 Pulsa</button><button data-t="kuota">📶 Data</button></div>' +
    '<div class="pu-list" id="puList"></div></div>';
  document.body.appendChild(box);

  var op = "", tipe = "pulsa";

  async function muat() {
    var list = document.getElementById("puList");
    list.innerHTML = '<div class="pu-msg">Memuat...</div>';
    try {
      var r = await fetch(BE + "/api/catalog/pulsa?op=" + op + "&type=" + tipe);
      var j = await r.json();
      if (!j.success || !j.data.length) { list.innerHTML = '<div class="pu-msg">Belum ada produk.</div>'; return; }
      list.innerHTML = j.data.map(function (p) {
        return '<div class="pu-item"><div><strong>' + p.name + "</strong><small>" + NAMA[op] + " · " + (tipe === "pulsa" ? "Pulsa" : "Data") +
          "</small></div><div class='pu-price'>Rp " + Number(p.sell_price).toLocaleString("id-ID") + "</div></div>";
      }).join("");
    } catch (e) { list.innerHTML = '<div class="pu-msg">Tidak dapat memuat produk.</div>'; }
  }

  function buka(o) {
    op = o; tipe = "pulsa";
    document.getElementById("puJudul").textContent = NAMA[o];
    box.querySelectorAll(".pu-tabs button").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-t") === "pulsa"); });
    box.hidden = false;
    muat();
  }

  box.querySelector(".pu-tabs").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-t]");
    if (!b) return;
    tipe = b.getAttribute("data-t");
    box.querySelectorAll(".pu-tabs button").forEach(function (x) { x.classList.toggle("on", x === b); });
    muat();
  });
  document.getElementById("puTutup").addEventListener("click", function () { box.hidden = true; });

  // Klik kartu operator di website → buka menu Pulsa / Data
  document.addEventListener("click", function (e) {
    if (box.contains(e.target)) return;
    var el = e.target.closest("a, div, button");
    if (!el) return;
    var teks = (el.textContent || "").trim().toLowerCase();
    if (teks.length > 40) return;
    OPS.forEach(function (o) {
      if (teks.indexOf(NAMA[o].toLowerCase()) !== -1 && teks.indexOf("diamond") === -1 && teks.indexOf("pulsa") === -1 && teks.indexOf("gb") === -1) {
        e.preventDefault(); e.stopPropagation(); buka(o);
      }
    });
  }, true);
})();
