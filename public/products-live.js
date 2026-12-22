(function () {
  var BE = "https://zuplay-backend.zuplay-id.workers.dev";
  if (document.getElementById("zu-semua-produk")) return;

  var css = document.createElement("style");
  css.textContent =
    "#zu-semua-produk{margin:18px 0 22px}" +
    "#zu-semua-produk .zp-head{font-size:15px;font-weight:700;color:#e8f5ee;margin:0 0 10px;display:flex;align-items:center;gap:8px}" +
    "#zu-semua-produk .zp-cari{width:100%;padding:10px 12px;border-radius:10px;border:1px solid #1d4a34;background:#081a12;color:#e8f5ee;font-size:14px;margin-bottom:10px;box-sizing:border-box}" +
    "#zu-semua-produk .zp-list{display:grid;grid-template-columns:1fr 1fr;gap:8px;max-height:360px;overflow-y:auto;padding-right:2px}" +
    "#zu-semua-produk .zp-item{background:#0d2318;border:1px solid #1d4a34;border-radius:10px;padding:10px;cursor:pointer;transition:transform .15s}" +
    "#zu-semua-produk .zp-item:active{transform:scale(.96)}" +
    "#zu-semua-produk .zp-game{font-size:10px;color:#6b8a7a;margin-bottom:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    "#zu-semua-produk .zp-nama{font-size:13px;font-weight:700;color:#e8f5ee;line-height:1.3;margin-bottom:4px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}" +
    "#zu-semua-produk .zp-harga{font-size:13px;font-weight:800;color:#00f0a0}" +
    "#zu-semua-produk .zp-habis{opacity:.5;filter:grayscale(1);cursor:not-allowed}" +
    "#zu-semua-produk .zp-msg{grid-column:1/-1;font-size:13px;color:#8fb8a2;padding:8px}" +
    "@media(max-width:360px){#zu-semua-produk .zp-list{grid-template-columns:1fr}}";
  document.head.appendChild(css);

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function rp(n) { return "Rp " + Number(n || 0).toLocaleString("id-ID"); }

  var box = document.createElement("div");
  box.id = "zu-semua-produk";
  box.innerHTML =
    '<div class="zp-head">🛒 Semua Produk</div>' +
    '<input class="zp-cari" id="zp-cari" placeholder="Cari produk atau game...">' +
    '<div class="zp-list" id="zp-list"><div class="zp-msg">Memuat produk...</div></div>';

  var semua = [];

  function tampil(filter) {
    var list = document.getElementById("zp-list");
    var f = (filter || "").toLowerCase().trim();
    var hasil = semua.filter(function (p) {
      return !f || (p.nama + " " + p.game).toLowerCase().indexOf(f) !== -1;
    });
    if (!hasil.length) { list.innerHTML = '<div class="zp-msg">Produk tidak ditemukan.</div>'; return; }
    list.innerHTML = hasil.slice(0, 200).map(function (p, i) {
      return '<div class="zp-item' + (p.habis ? " zp-habis" : "") + '" data-i="' + semua.indexOf(p) + '">' +
        '<div class="zp-game">' + esc(p.game) + "</div>" +
        '<div class="zp-nama">' + esc(p.nama) + "</div>" +
        '<div class="zp-harga">' + rp(p.harga) + "</div></div>";
    }).join("");
  }

  async function ambilSemua() {
    try {
      var g = await fetch(BE + "/api/catalog/games").then(function (r) { return r.json(); });
      var games = (g.data || []).filter(function (x) { return x.is_active !== 0; });

      // Patokan: produk Mobile Legends. Kalau backend mengembalikan daftar yang sama untuk slug lain, daftar itu dibuang.
      var ref = null, refKey = "";
      try {
        var mlRes = await fetch(BE + "/api/catalog/products?game=mobile-legends").then(function (r) { return r.json(); });
        ref = (mlRes.data || []);
        refKey = ref.map(function (p) { return p.code; }).join(",");
      } catch (e) {}

      var hasil = await Promise.all(games.map(function (x) {
        return fetch(BE + "/api/catalog/products?game=" + encodeURIComponent(x.slug))
          .then(function (r) { return r.json(); })
          .then(function (p) {
            var data = p.data || [];
            var key = data.map(function (q) { return q.code; }).join(",");
            if (x.slug !== "mobile-legends" && key === refKey) return [];
            return data.map(function (q) {
              return { game: x.name, slug: x.slug, nama: q.name, code: q.code, harga: q.sell_price, habis: !!q.habis };
            });
          })
          .catch(function () { return []; });
      }));

      var sudahAda = {};
      semua = [].concat.apply([], hasil).filter(function (p) {
        if (sudahAda[p.code + p.slug]) return false;
        sudahAda[p.code + p.slug] = true;
        return true;
      });
      tampil("");
    } catch (e) {
      document.getElementById("zp-list").innerHTML = '<div class="zp-msg">Tidak dapat memuat produk.</div>';
    }
  }

  function bukaGame(nama) {
    var cari = Array.from(document.querySelectorAll("div,span,p,h3,h4,b")).find(function (el) {
      return el.children.length === 0 && el.textContent.trim().toUpperCase() === nama.toUpperCase();
    });
    if (!cari) return;
    var tujuan = cari.closest("button,a,[onclick]") || cari;
    tujuan.click();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  box.addEventListener("input", function (e) {
    if (e.target && e.target.id === "zp-cari") tampil(e.target.value);
  });
  box.addEventListener("click", function (e) {
    var it = e.target.closest(".zp-item");
    if (!it || it.classList.contains("zp-habis")) return;
    var p = semua[Number(it.getAttribute("data-i"))];
    if (p) bukaGame(p.game);
  });

  function pasang() {
    if (document.getElementById("zu-semua-produk")) return;
    var judul = Array.from(document.querySelectorAll("h1,h2,h3,h4,div,span,p")).filter(function (el) {
      return /semua game/i.test(el.textContent) && el.textContent.trim().length < 30;
    }).sort(function (a, b) { return a.textContent.length - b.textContent.length; })[0];
    if (!judul || !judul.parentNode) return;
    judul.parentNode.insertBefore(box, judul);
    ambilSemua();
  }

  pasang();
  var timer = null;
  new MutationObserver(function () {
    clearTimeout(timer);
    timer = setTimeout(pasang, 300);
  }).observe(document.body, { childList: true, subtree: true });
})();
