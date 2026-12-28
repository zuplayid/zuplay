(function () {
  var OPS = {"telkomsel":"Telkomsel","indosat":"Indosat","by.u":"by.U","xl":"XL","axis":"AXIS","tri":"Tri","smartfren":"Smartfren"};
  var BE = "https://zuplay-backend.zuplay-id.workers.dev";

  var hariSel = 0;
  var ctx = { list: null, op: null, tipe: "pulsa" };
  var cache = {};

  var css = document.createElement("style");
  css.textContent =
    ".plx-tabs{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 14px}" +
    ".plx-tabs button{padding:14px;border:1px solid #1d4a34;border-radius:12px;background:#0d2318;color:#e8f5ee;font-weight:800;font-size:16px;cursor:pointer;transition:transform .2s cubic-bezier(.34,1.56,.64,1),background .25s,border-color .25s}" +
    ".plx-tabs button:active{transform:scale(.92)}" +
    ".plx-tabs button.on{background:#00cc77;color:#03200f;border-color:#00cc77}" +
    ".plx-hari{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}" +
    ".plx-hari button{padding:8px 14px;border-radius:999px;border:1px solid #2a5a42;background:#0d2318;color:#c9e8d6;font-size:13px;font-weight:700;cursor:pointer;transition:transform .2s cubic-bezier(.34,1.56,.64,1),background .25s}" +
    ".plx-hari button:active{transform:scale(.92)}" +
    ".plx-hari button.on{background:#00cc77;color:#03200f;border-color:transparent}" +
    ".plx-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:16px}" +
    ".plx-card{background:#0d2318;border:1px solid #1d4a34;border-radius:12px;padding:14px;color:#e8f5ee;cursor:pointer;user-select:none;transition:transform .18s cubic-bezier(.34,1.56,.64,1),background .3s,border-color .3s,box-shadow .3s}" +
    ".plx-card:active{transform:scale(.9)}" +
    ".plx-card b{display:block;font-size:14px;margin-bottom:6px}" +
    ".plx-card span{display:block;font-size:15px;font-weight:800;color:#00f0a0;transition:color .3s}" +
    ".plx-card.sel{background:#00cc77;border-color:#00f0a0;box-shadow:0 0 18px rgba(0,240,160,.6);transform:scale(1.04)}" +
    ".plx-card.sel b,.plx-card.sel span{color:#03200f}" +
    ".plx-card.habis{background:#2a2f2d;border-color:#4a524e;opacity:.6;cursor:not-allowed;filter:grayscale(1)}" +
    ".plx-card.habis span{color:#9aa39f}" +
    ".plx-badge{display:inline-block;margin-top:6px;font-size:11px;font-weight:800;color:#fff;background:#6b7270;border-radius:6px;padding:2px 8px}" +
    "@keyframes plxPop{0%{transform:scale(.85);opacity:.5}60%{transform:scale(1.08);opacity:1}100%{transform:scale(1.04)}}" +
    ".plx-card.sel{animation:plxPop .35s ease-out}" +
    ".plx-msg{color:#8fb8a2;font-size:13px;padding:10px;grid-column:1/-1}" +
    "@media(max-width:600px){.plx-grid{grid-template-columns:1fr}}";
  document.head.appendChild(css);

  function rp(n) { return "Rp " + Number(n).toLocaleString("id-ID"); }

  function hariOf(name) {
    var m = String(name).match(/(\d+)\s*HARI/i);
    return m ? Number(m[1]) : 0;
  }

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

  async function ambil(op, tipe) {
    var key = op + "|" + tipe;
    if (cache[key]) return cache[key];
    var r = await fetch(BE + "/api/catalog/pulsa?op=" + op + "&type=" + tipe);
    var j = await r.json();
    if (!j.success || !j.data) return null;
    cache[key] = j.data;
    return j.data;
  }

  function tampil(list, op, tipe) {
    var data = cache[op + "|" + tipe] || [];
    var hasil = data.filter(function (p) {
      if (tipe !== "kuota" || !hariSel) return true;
      return hariOf(p.name) === hariSel;
    });

    if (!hasil.length) {
      var pesan = (tipe === "kuota" && hariSel) ? "Belum ada paket " + hariSel + " HARI." : "Belum ada produk.";
      list.innerHTML = '<div class="plx-msg">' + pesan + "</div>";
      return;
    }

    list.innerHTML = hasil.map(function (p) {
      var habis = !!p.habis;
      return '<div class="plx-card' + (habis ? " habis" : "") + '" data-code="' + p.code + '" data-habis="' + (habis ? "1" : "0") + '"><b>' + p.name + "</b><span>" + rp(p.sell_price) + "</span>" +
        (habis ? '<div class="plx-badge">Habis</div>' : "") + "</div>";
    }).join("");
  }

  async function muat(list, op, tipe) {
    list.innerHTML = '<div class="plx-msg">Memuat...</div>';
    try {
      var data = await ambil(op, tipe);
      if (!data) { list.innerHTML = '<div class="plx-msg">Belum ada produk.</div>'; return; }
      tampil(list, op, tipe);
    } catch (e) {
      list.innerHTML = '<div class="plx-msg">Tidak dapat memuat produk.</div>';
    }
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
      if (/server|zone/.test(ph)) {
        inp.placeholder = "Kode voucher (jika ada)";
      } else if (/user|id|nomor/.test(ph)) {
        inp.placeholder = "Masukkan nomor";
        inp.type = "tel";
        inp.setAttribute("inputmode", "numeric");
        inp.setAttribute("pattern", "[0-9]*");
      }
    });
  }

  function sembunyikanNomor(mulai) {
    var el = mulai;
    while (el) {
      Array.from(el.querySelectorAll("*")).forEach(function (x) {
        if (x.children.length) return;
        var t = x.textContent.trim();
        if (t.length < 30 && /^(user id|server id|nomor tujuan|id tujuan|nomor)$/i.test(t)) {
          var baris = x.parentElement;
          if (baris && baris.parentElement && baris.parentElement !== el) baris = baris.parentElement;
          if (baris) baris.style.display = "none";
        }
      });
      el = el.nextElementSibling;
    }
  }

  function cariBagianBayar() {
    return cariTeks("Metode Pembayaran") || cariTeks("Ringkasan Pesanan") || cariTeks("Ringkasan Pembayaran");
  }

  function pasang() {
    var op = cariOp();

    if (!op) {
      if (document.getElementById("plx-tabs")) { location.reload(); }
      return;
    }

    if (document.getElementById("plx-tabs")) return;
    var judul = cariTeks("Pilih Produk");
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

    var hari = document.createElement("div");
    hari.id = "plx-hari";
    hari.className = "plx-hari";
    hari.style.display = "none";
    [0, 1, 3, 5, 7, 14, 15, 28, 30].forEach(function (h) {
      var c = document.createElement("button");
      c.type = "button";
      c.setAttribute("data-h", String(h));
      c.textContent = h === 0 ? "Semua" : h + " HARI";
      if (h === 0) c.className = "on";
      hari.appendChild(c);
    });

    var list = document.createElement("div");
    list.className = "plx-grid";

    step2.after(tabs);
    tabs.after(hari);
    hari.after(list);

    ctx.list = list;
    ctx.op = op;
    ctx.tipe = "pulsa";

    var sesudah = list.nextElementSibling;
    if (sesudah) sembunyikanNomor(sesudah);

    tabs.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-t]");
      if (!b) return;
      tabs.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); });
      window.zuPulsaPilih = null;
      ctx.tipe = b.getAttribute("data-t");
      hari.style.display = ctx.tipe === "kuota" ? "flex" : "none";
      muat(list, op, ctx.tipe);
    });

    hari.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-h]");
      if (!b) return;
      hariSel = Number(b.getAttribute("data-h"));
      hari.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); });
      tampil(list, op, ctx.tipe);
    });

    list.addEventListener("click", function (e) {
      var c = e.target.closest(".plx-card");
      if (!c) return;
      if (c.getAttribute("data-habis") === "1") return;
      list.querySelectorAll(".plx-card").forEach(function (x) { x.classList.remove("sel"); void x.offsetWidth; });
      c.classList.add("sel");
      window.zuPulsaPilih = c.getAttribute("data-code");
      setTimeout(function () {
        var tujuan = cariBagianBayar() || sesudah || list;
        tujuan.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 400);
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
