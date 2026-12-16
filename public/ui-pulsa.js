(function () {
  var OPS = ["telkomsel", "indosat", "by-u", "xl", "axis", "tri", "smartfren"];
  var NAMA = { "telkomsel": "Telkomsel", "indosat": "Indosat", "by-u": "by.U", "xl": "XL", "axis": "AXIS", "tri": "Tri", "smartfren": "Smartfren" };

  var css = document.createElement("style");
  css.textContent =
    ".pl-tab{display:flex;gap:8px;margin:12px 0}" +
    ".pl-tab button{flex:1;padding:10px;border:1px solid var(--garis);background:#fff;border-radius:10px;font-weight:700;cursor:pointer}" +
    ".pl-tab button.on{background:var(--hijau);color:#03200f;border-color:var(--hijau)}" +
    ".pl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}" +
    ".pl-item{background:#fff;border:1px solid var(--garis);border-radius:12px;padding:12px;cursor:pointer;text-align:left}" +
    ".pl-item b{display:block;font-size:14px}.pl-item span{font-size:13px;color:#00a862;font-weight:800}";
  document.head.appendChild(css);

  var st = { op: "", tipe: "pulsa" };
  var box = document.createElement("div");
  box.id = "pulsaBox";
  box.hidden = true;
  box.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:80;overflow:auto;padding:16px";
  box.innerHTML =
    '<div style="max-width:720px;margin:20px auto;background:#fff;border-radius:16px;padding:16px;color:#0b1210">' +
    '<div style="display:flex;justify-content:space-between;align-items:center"><b id="plJudul" style="font-size:18px"></b>' +
    '<button id="plTutup" style="border:0;background:#eef3f0;border-radius:8px;padding:6px 10px;cursor:pointer">Tutup</button></div>' +
    '<div class="pl-tab"><button data-t="pulsa" class="on">Pulsa</button><button data-t="kuota">Kuota</button></div>' +
    '<div class="pl-grid" id="plGrid"></div></div>';
  document.body.appendChild(box);

  async function muat() {
    var grid = document.getElementById("plGrid");
    grid.innerHTML = '<div style="color:#6b7a72">Memuat...</div>';
    try {
      var r = await fetch(BACKEND + "/api/catalog/pulsa?op=" + st.op + "&type=" + st.tipe);
      var j = await r.json();
      if (!j.success || !j.data.length) { grid.innerHTML = '<div style="color:#6b7a72">Belum ada produk.</div>'; return; }
      grid.innerHTML = j.data.map(function (p) {
        return '<div class="pl-item" data-code="' + p.code + '" data-name="' + p.name.replace(/"/g, "&quot;") + '"><b>' + p.name + "</b><span>Rp " + Number(p.sell_price).toLocaleString("id-ID") + "</span></div>";
      }).join("");
    } catch (e) { grid.innerHTML = '<div style="color:#b42318">Tidak dapat memuat produk.</div>'; }
  }

  function buka(op) {
    st.op = op; st.tipe = "pulsa";
    document.getElementById("plJudul").textContent = "Pulsa " + NAMA[op];
    box.querySelectorAll(".pl-tab button").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-t") === "pulsa"); });
    box.hidden = false;
    muat();
  }

  box.querySelector(".pl-tab").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-t]");
    if (!b) return;
    st.tipe = b.getAttribute("data-t");
    box.querySelectorAll(".pl-tab button").forEach(function (x) { x.classList.toggle("on", x === b); });
    muat();
  });
  document.getElementById("plTutup").addEventListener("click", function () { box.hidden = true; });

  // Sambungkan kartu operator yang sudah ada di halaman
  document.addEventListener("click", function (e) {
    var kartu = e.target.closest("a, div, button");
    if (!kartu) return;
    var teks = (kartu.textContent || "").trim().toLowerCase();
    OPS.forEach(function (op) {
      var nama = NAMA[op].toLowerCase();
      if (teks === nama) { e.preventDefault(); e.stopPropagation(); buka(op); }
    });
  }, true);
})();
