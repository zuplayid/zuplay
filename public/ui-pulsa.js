(function () {
  var OPS = {"telkomsel":"Telkomsel","indosat":"Indosat","by.u":"by.U","xl":"XL","axis":"AXIS","tri":"Tri","smartfren":"Smartfren"};
  var BE = "https://zuplay-backend.zuplay-id.workers.dev";

  var css = document.createElement("style");
  css.textContent =
    ".plx-tabs{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 14px}" +
    ".plx-tabs button{padding:14px;border:1px solid #1d4a34;border-radius:12px;background:#0d2318;color:#e8f5ee;font-weight:800;font-size:16px;cursor:pointer}" +
    ".plx-tabs button.on{background:#00cc77;color:#03200f;border-color:#00cc77}" +
    ".plx-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:16px}" +
    ".plx-card{background:#0d2318;border:1px solid #1d4a34;border-radius:12px;padding:14px;color:#e8f5ee}" +
    ".plx-card b{display:block;font-size:14px;margin-bottom:6px}" +
    ".plx-card span{display:block;font-size:15px;font-weight:800;color:#00f0a0}" +
    ".plx-msg{color:#8fb8a2;font-size:13px;padding:10px;grid-column:1/-1}" +
    "@media(max-width:600px){.plx-grid{grid-template-columns:1fr}}";
  document.head.appendChild(css);

  function rp(n) { return "Rp " + Number(n).toLocaleString("id-ID"); }

  function cariOp() {
    var els = Array.from(document.querySelectorAll("div,span,b,p,h1,h2,h3,h4")).filter(function (el) {
      return el.children.length <= 2 && /^top up /i.test(el.textContent.trim());
    });
    for (var i = 0; i < els.length; i++) {
      var sisa = els[i].textContent.trim().replace(/^top up /i, "").toLowerCase();
      for (var k in OPS) { if (sisa.indexOf(k) === 0) return k; }
    }
    return null;
  }

  function cariTeks(t) {
    return Array.from(document.querySelectorAll("div,span,b,p,h1,h2,h3,h4")).find(function (el) {
      return el.children.length === 0 && el.textContent.trim() === t;
    });
  }

  async function muat(list, op, tipe) {
    list.innerHTML = '<div class="plx-msg">Memuat...</div>';
    try {
      var r = await fetch(BE + "/api/catalog/pulsa?op=" + op + "&type=" + tipe);
      var j = await r.json();
      if (!j.success || !j.data.length) { list.innerHTML = '<div class="plx-msg">Belum ada produk.</div>'; return; }
      list.innerHTML = j.data.map(function (p) {
        return '<div class="plx-card"><b>' + p.name + "</b><span>" + rp(p.sell_price) + "</span></div>";
      }).join("");
    } catch (e) { list.innerHTML = '<div class="plx-msg">Tidak dapat memuat produk.</div>'; }
  }

  function pasang() {
    var op = cariOp();
    if (!op) return;
    if (document.getElementById("plx-tabs")) return;
    var judul = cariTeks("Pilih Diamond");
    if (!judul) return;
    var header = judul.parentElement && judul.parentElement.parentElement;
    if (!header) return;
    var grid = header.nextElementSibling;
    if (!grid) return;

    grid.style.display = "none";

    var tabs = document.createElement("div");
    tabs.id = "plx-tabs";
    tabs.className = "plx-tabs";
    tabs.innerHTML = '<button data-t="pulsa" class="on">📱 Pulsa</button><button data-t="kuota">📶 Kuota</button>';

    var list = document.createElement("div");
    list.className = "plx-grid";

    header.after(tabs);
    tabs.after(list);

    tabs.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-t]");
      if (!b) return;
      tabs.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); });
      muat(list, op, b.getAttribute("data-t"));
    });

    muat(list, op, "pulsa");
  }

  var timer = null;
  var obs = new MutationObserver(function () {
    clearTimeout(timer);
    timer = setTimeout(function () { try { pasang(); } catch (e) {} }, 400);
  });
  obs.observe(document.body, { childList: true, subtree: true });
})();
