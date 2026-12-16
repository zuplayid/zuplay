(function () {
  var OPS = {"telkomsel":"Telkomsel","indosat":"Indosat","by.u":"by.U","xl":"XL","axis":"AXIS","tri":"Tri","smartfren":"Smartfren"};
  var BE = "https://zuplay-backend.zuplay-id.workers.dev";

  var css = document.createElement("style");
  css.textContent =
    ".plx-tabs{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 16px}" +
    ".plx-tabs button{padding:14px;border:1px solid #1d4a34;border-radius:12px;background:#0d2318;color:#e8f5ee;font-weight:800;font-size:16px;cursor:pointer}" +
    ".plx-tabs button.on{background:#00cc77;color:#03200f;border-color:#00cc77}" +
    ".plx-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}" +
    ".plx-card{background:#0d2318;border:1px solid #1d4a34;border-radius:12px;padding:14px;color:#e8f5ee;cursor:pointer}" +
    ".plx-card.sel{border-color:#00f0a0;box-shadow:0 0 0 1px #00f0a0 inset}" +
    ".plx-card b{display:block;font-size:14px;margin-bottom:4px}" +
    ".plx-card small{display:block;color:#00f0a0;font-size:12px;font-weight:700}" +
    ".plx-card span{display:block;margin-top:8px;font-size:15px;font-weight:800}" +
    ".plx-msg{color:#8fb8a2;font-size:13px;padding:10px;grid-column:1/-1}" +
    "@media(max-width:600px){.plx-grid{grid-template-columns:1fr}}";
  document.head.appendChild(css);

  var st = { op: "", tipe: "pulsa" }, grid = null, tabs = null;

  function rp(n) { return "Rp " + Number(n).toLocaleString("id-ID"); }

  function cariTeks(teks) {
    return Array.from(document.querySelectorAll("div,span,b,p,h1,h2,h3,h4,label,small")).find(function (el) {
      return el.children.length === 0 && el.textContent.trim() === teks;
    });
  }

  function cariAwal(teks) {
    return Array.from(document.querySelectorAll("div,span,b,p,small,label")).find(function (el) {
      return el.children.length <= 3 && el.textContent.trim().indexOf(teks) === 0;
    });
  }

  async function muat() {
    if (!grid) return;
    grid.innerHTML = '<div class="plx-msg">Memuat...</div>';
    try {
      var r = await fetch(BE + "/api/catalog/pulsa?op=" + st.op + "&type=" + st.tipe);
      var j = await r.json();
      if (!j.success || !j.data.length) { grid.innerHTML = '<div class="plx-msg">Belum ada produk.</div>'; return; }
      grid.innerHTML = j.data.map(function (p) {
        return '<div class="plx-card" data-code="' + p.code + '"><b>' + p.name + "</b><small>" +
          (st.tipe === "pulsa" ? "Pulsa" : "Kuota") + " · " + OPS[st.op] + "</small><span>" + rp(p.sell_price) + "</span></div>";
      }).join("");
    } catch (e) { grid.innerHTML = '<div class="plx-msg">Tidak dapat memuat produk.</div>'; }
  }

  function setTab(t) {
    st.tipe = t;
    tabs.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-t") === t); });
    muat();
  }

  function ubahLabel() {
    Array.from(document.querySelectorAll("label,span,div,p,b,small")).forEach(function (el) {
      if (el.children.length) return;
      var t = el.textContent.trim();
      if (t === "User ID") el.textContent = "Nomor";
      if (t === "Server ID") el.textContent = "Kode voucher";
    });
    Array.from(document.querySelectorAll("input")).forEach(function (inp) {
      var ph = inp.placeholder || "";
      if (/server\s*id/i.test(ph)) inp.placeholder = "Masukkan kode voucher";
      else if (/user\s*id/i.test(ph) || /^id$/i.test(ph.trim())) inp.placeholder = "Masukkan nomor";
    });
  }

  function pasang(op) {
    var judul = cariTeks("Pilih Diamond");
    var ikuti = cariAwal("Ikuti langkahnya");
    if (!judul || !ikuti) return false;

    document.querySelectorAll(".plx-tabs,.plx-grid").forEach(function (x) { x.remove(); });

    var header = judul.parentElement.parentElement;
    var card = header.parentElement;
    Array.from(card.children).forEach(function (c) { if (c !== header) c.style.display = "none"; });

    grid = document.createElement("div");
    grid.className = "plx-grid";
    grid.addEventListener("click", function (e) {
      var c = e.target.closest(".plx-card");
      if (!c) return;
      grid.querySelectorAll(".plx-card").forEach(function (x) { x.classList.toggle("sel", x === c); });
    });
    card.appendChild(grid);

    tabs = document.createElement("div");
    tabs.className = "plx-tabs";
    tabs.innerHTML = '<button data-t="pulsa" class="on">📱 Pulsa</button><button data-t="kuota">📶 Data</button>';
    tabs.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-t]");
      if (b) setTab(b.getAttribute("data-t"));
    });

    var row = ikuti;
    while (row && row.textContent.indexOf("Kembali") === -1) row = row.parentElement;
    if (!row) row = ikuti;
    row.parentElement.insertBefore(tabs, row);

    st.op = op;
    st.tipe = "pulsa";
    muat();
    ubahLabel();
    return true;
  }

  document.addEventListener("click", function (e) {
    if (e.target.closest(".plx-grid,.plx-tabs")) return;
    var el = e.target.closest("a, div, button");
    if (!el) return;
    var teks = (el.textContent || "").trim().toLowerCase();
    if (teks.length > 20) return;
    var op = Object.keys(OPS).find(function (k) { return teks.indexOf(k) !== -1; });
    if (!op) return;
    var n = 0;
    var iv = setInterval(function () {
      if (pasang(op) || ++n > 25) clearInterval(iv);
    }, 300);
  }, true);
})();
