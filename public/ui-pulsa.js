(function () {
  var OPS = ["telkomsel", "indosat", "by-u", "xl", "axis", "tri", "smartfren"];
  var NAMA = { "telkomsel": "Telkomsel", "indosat": "Indosat", "by-u": "by.U", "xl": "XL", "axis": "AXIS", "tri": "Tri", "smartfren": "Smartfren" };

  var css = document.createElement("style");
  css.textContent =
    ".pl-wrap{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:80;overflow:auto;padding:16px}" +
    ".pl-card{max-width:720px;margin:20px auto;background:#fff;border-radius:16px;padding:16px;color:#0b1210}" +
    ".pl-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}" +
    ".pl-btns{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}" +
    ".pl-btns button{padding:16px;border:0;border-radius:12px;background:#00cc77;color:#03200f;font-weight:800;font-size:16px;cursor:pointer}" +
    ".pl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}" +
    ".pl-item{background:#fff;border:1px solid #e1e9e4;border-radius:12px;padding:12px;text-align:left}" +
    ".pl-item b{display:block;font-size:14px}.pl-item span{font-size:13px;color:#00a862;font-weight:800}";
  document.head.appendChild(css);

  var box = document.createElement("div");
  box.className = "pl-wrap";
  box.hidden = true;
  box.innerHTML =
    '<div class="pl-card">' +
    '<div class="pl-top"><b id="plJudul" style="font-size:18px"></b>' +
    '<button id="plTutup" style="border:0;background:#eef3f0;border-radius:8px;padding:6px 10px;cursor:pointer">Tutup</button></div>' +
    '<div id="plPilih" class="pl-btns"><button data-t="pulsa">Pulsa</button><button data-t="kuota">Kuota</button></div>' +
    '<div id="plGrid" class="pl-grid"></div></div>';
  document.body.appendChild(box);

  var op = "";

  async function tampilProduk(tipe) {
    var grid = document.getElementById("plGrid");
    document.getElementById("plPilih").hidden = true;
    document.getElementById("plJudul").textContent = (tipe === "pulsa" ? "Pulsa " : "Kuota ") + NAMA[op];
    grid.innerHTML = '<div style="color:#6b7a72">Memuat...</div>';
    try {
      var r = await fetch("https://zuplay-backend.zuplay-id.workers.dev/api/catalog/pulsa?op=" + op + "&type=" + tipe);
      var j = await r.json();
      grid.innerHTML = (j.success && j.data.length)
        ? j.data.map(function (p) {
            return '<div class="pl-item"><b>' + p.name + "</b><span>Rp " + Number(p.sell_price).toLocaleString("id-ID") + "</span></div>";
          }).join("")
        : '<div style="color:#6b7a72">Belum ada produk.</div>';
    } catch (e) { grid.innerHTML = '<div style="color:#b42318">Tidak dapat memuat produk.</div>'; }
  }

  function bukaMenu(o) {
    op = o;
    document.getElementById("plJudul").textContent = NAMA[o];
    document.getElementById("plPilih").hidden = false;
    document.getElementById("plGrid").innerHTML = "";
    box.hidden = false;
  }

  document.getElementById("plPilih").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-t]");
    if (b) tampilProduk(b.getAttribute("data-t"));
  });
  document.getElementById("plTutup").addEventListener("click", function () { box.hidden = true; });

  // Kartu operator yang sudah ada di website: klik → tampilkan menu Pulsa / Kuota
  document.addEventListener("click", function (e) {
    var el = e.target.closest("a, div, button");
    if (!el || box.contains(el)) return;
    var teks = (el.textContent || "").trim().toLowerCase();
    OPS.forEach(function (o) {
      if (teks.indexOf(NAMA[o].toLowerCase()) !== -1 && teks.length < 60) { e.preventDefault(); e.stopPropagation(); bukaMenu(o); }
    });
  }, true);
})();
