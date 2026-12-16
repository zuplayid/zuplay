(function () {
  var OPS = {"telkomsel":"Telkomsel","indosat":"Indosat","by.u":"by.U","xl":"XL","axis":"AXIS","tri":"Tri","smartfren":"Smartfren"};
  var BE = "https://zuplay-backend.zuplay-id.workers.dev";

  var css = document.createElement("style");
  css.textContent =
    ".plx-tabs{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 14px}" +
    ".plx-tabs button{padding:14px;border:1px solid #1d4a34;border-radius:12px;background:#0d2318;color:#e8f5ee;font-weight:800;font-size:16px;cursor:pointer;transition:transform .15s,background .2s}" +
    ".plx-tabs button:active{transform:scale(.96)}" +
    ".plx-tabs button.on{background:#00cc77;color:#03200f;border-color:#00cc77}" +
    ".plx-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:16px}" +
    ".plx-card{background:#0d2318;border:1px solid #1d4a34;border-radius:12px;padding:14px;color:#e8f5ee;cursor:pointer;transition:transform .15s,background .2s,border-color .2s,box-shadow .2s;user-select:none}" +
    ".plx-card:active{transform:scale(.96)}" +
    ".plx-card b{display:block;font-size:14px;margin-bottom:6px}" +
    ".plx-card span{display:block;font-size:15px;font-weight:800;color:#00f0a0}" +
    ".plx-card.sel{background:#00cc77;border-color:#00f0a0;box-shadow:0 0 14px rgba(0,240,160,.5);transform:scale(1.03)}" +
    ".plx-card.sel b,.plx-card.sel span{color:#03200f}" +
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
        return '<div class="plx-card" data-code="' + p.code + '"><b>' + p.name + "</b><span>" + rp(p.sell_price) + "</span></div>";
      }).join("");
    } catch (e) { list.innerHTML = '<div class="plx-msg">Tidak dapat memuat produk.</div>'; }
  }

  function ubahFormOrder(form) {
    Array.from(form.querySelectorAll("*")).forEach(function (el) {
      if (el.children.length) return;
      var t = el.textContent.trim();
      if (t === "2") el.style.display = "none";
      if (/^masuk+an/i.test(t) && /(id|user|server)/i.test(t)) el.textContent = "Masukkan Form Order";
      if (t === "User ID") el.textContent = "Nomor";
      if (t === "Server ID") el.textContent = "Kode voucher";
    });
    Array.from(form.querySelectorAll("input")).forEach(function (inp) {
      var ph = (inp.placeholder || "").toLowerCase();
      if (/server|zone/.test(ph)) inp.placeholder = "Kode voucher (jika ada)";
      else if (/user|id|nomor/.test(ph)) inp.placeholder = "Masukkan nomor";
    });
  }

  function pasang() {
    if (document.getElementById("plx-tabs")) return;
    var op = cariOp();
    if (!op) return;
    var judul = cariTeks("Pilih Diamond");
    if (!judul) return;

    var step1 = judul;
    for (var d = 0; d < 8 && step1; d++) {
      var nx = step1.nextElementSibling;
      if (step1.parentElement && step1.parentElement.children.length >= 2 && nx &&
          /(id|nomor|server|masuk)/i.test(nx.textContent)) break;
      step1 = step1.parentElement;
    }
    if (!step1 || !step1.nextElementSibling) return;
    var step2 = step1.nextElementSibling;

    step1.style.display = "none";
    step1.parentElement.insertBefore(step2, step1);
    ubahFormOrder(step2);

    var tabs = document.createElement("div");
    tabs.id = "plx-tabs";
    tabs.className = "plx-tabs";
    tabs.innerHTML = '<button data-t="pulsa" class="on">📱 Pulsa</button><button data-t="kuota">📶 Kuota</button>';

    var list = document.createElement("div");
    list.className = "plx-grid";

    step2.after(tabs);
    tabs.after(list);

    // Sembunyikan langkah 3 (metode pembayaran) dan 4 (ringkasan) yang ada di bawah daftar
    var sesudah = list.nextElementSibling;
    while (sesudah) {
      sesudah.style.display = "none";
      sesudah = sesudah.nextElementSibling;
    }

    tabs.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-t]");
      if (!b) return;
      tabs.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); });
      window.zuPulsaPilih = null;
      muat(list, op, b.getAttribute("data-t"));
    });

    list.addEventListener("click", function (e) {
      var c = e.target.closest(".plx-card");
      if (!c) return;
      list.querySelectorAll(".plx-card").forEach(function (x) { x.classList.toggle("sel", x === c); });
      window.zuPulsaPilih = c.getAttribute("data-code");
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
