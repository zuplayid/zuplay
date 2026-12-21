(function () {
  // ===== DAFTAR BERITA =====
  // Tambah berita dengan menyalin satu baris, lalu ganti isinya.
  // kat: Turnamen / Event / Karakter Baru
  // img: alamat gambar (boleh kosong, nanti tampil warna hijau)
  // link: alamat tujuan saat diketuk (boleh kosong)
  // tgl: format 2026-12-21
  var NEWS = [
    { kat: "Event", judul: "Selamat datang di ZuPlay, top up lebih mudah!", img: "", link: "", tgl: "2026-12-21" },
  ];
  // =========================

  if (!NEWS.length) return;
  if (document.getElementById("zu-berita")) return;

  var css = document.createElement("style");
  css.textContent =
    "#zu-berita{margin:18px 0 22px}" +
    "#zu-berita .zb-head{font-size:15px;font-weight:700;color:#e8f5ee;margin:0 0 12px;display:flex;align-items:center;gap:8px}" +
    "#zu-berita .zb-rel{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;padding:2px 0 6px;scrollbar-width:none}" +
    "#zu-berita .zb-rel::-webkit-scrollbar{display:none}" +
    "#zu-berita .zb-card{flex:0 0 calc(50% - 5px);scroll-snap-align:start;border-radius:12px;overflow:hidden;background:#0d2318;border:1px solid #1d4a34;cursor:pointer;transition:transform .2s}" +
    "#zu-berita .zb-card:active{transform:scale(.96)}" +
    "#zu-berita .zb-img{aspect-ratio:16/10;background:linear-gradient(135deg,#0b2a1f,#00cc77);background-size:cover;background-position:center;position:relative}" +
    "#zu-berita .zb-kat{position:absolute;left:6px;top:6px;font-size:10px;font-weight:800;background:#00cc77;color:#03200f;padding:2px 7px;border-radius:999px}" +
    "#zu-berita .zb-txt{padding:8px 10px 10px}" +
    "#zu-berita .zb-judul{font-size:13px;font-weight:700;color:#e8f5ee;line-height:1.3;margin:0 0 4px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}" +
    "#zu-berita .zb-tgl{font-size:10px;color:#6b8a7a}" +
    "#zu-berita .zb-dots{display:flex;justify-content:center;gap:6px;margin-top:6px}" +
    "#zu-berita .zb-dots i{width:6px;height:6px;border-radius:50%;background:#1d4a34;transition:background .3s}" +
    "#zu-berita .zb-dots i.on{background:#00cc77}";
  document.head.appendChild(css);

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var box = document.createElement("div");
  box.id = "zu-berita";
  var html = '<div class="zb-head">📢 Berita & Event</div><div class="zb-rel" id="zb-rel">';
  NEWS.forEach(function (n, i) {
    var tgl = n.tgl ? new Date(n.tgl).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "";
    var bg = n.img ? ' style="background-image:url(\'' + esc(n.img) + '\')"' : "";
    html += '<div class="zb-card" data-i="' + i + '"><div class="zb-img"' + bg + '><span class="zb-kat">' + esc(n.kat) + '</span></div>' +
      '<div class="zb-txt"><p class="zb-judul">' + esc(n.judul) + '</p><div class="zb-tgl">' + esc(tgl) + '</div></div></div>';
  });
  html += '</div><div class="zb-dots">' + NEWS.map(function (_, i) { return '<i data-d="' + i + '"' + (i === 0 ? ' class="on"' : "") + "></i>"; }).join("") + "</div>";
  box.innerHTML = html;

  box.addEventListener("click", function (e) {
    var c = e.target.closest(".zb-card");
    if (!c) return;
    var l = NEWS[Number(c.getAttribute("data-i"))].link;
    if (l) window.open(l, "_blank");
  });

  function cariPopuler() {
    var kandidat = Array.from(document.querySelectorAll("h1,h2,h3,h4,div,span,p")).filter(function (el) {
      return /populer sekarang/i.test(el.textContent) && el.textContent.trim().length < 40;
    });
    kandidat.sort(function (a, b) { return a.textContent.length - b.textContent.length; });
    return kandidat[0] || null;
  }

  function pasang() {
    if (document.getElementById("zu-berita")) return;
    var t = cariPopuler();
    if (!t || !t.parentNode) return;
    t.parentNode.insertBefore(box, t);
    mulaiGeser();
  }

  function mulaiGeser() {
    var rel = document.getElementById("zb-rel");
    var cards = rel.querySelectorAll(".zb-card");
    var dots = box.querySelectorAll(".zb-dots i");
    var idx = 0, jeda = null, berhenti = false;

    function tampil(i) {
      idx = i;
      rel.scrollTo({ left: cards[i].offsetLeft - rel.offsetLeft, behavior: "smooth" });
      dots.forEach(function (d, k) { d.classList.toggle("on", k === i); });
    }

    function auto() {
      if (berhenti || cards.length < 2) return;
      tampil((idx + 1) % cards.length);
    }

    function tahanSebentar() {
      berhenti = true;
      clearTimeout(jeda);
      jeda = setTimeout(function () { berhenti = false; }, 6000);
    }

    rel.addEventListener("touchstart", tahanSebentar, { passive: true });
    rel.addEventListener("pointerdown", tahanSebentar);
    rel.addEventListener("scroll", function () {
      var dekat = Math.round(rel.scrollLeft / (cards[0].offsetWidth + 10));
      if (dekat >= 0 && dekat < cards.length) {
        idx = dekat;
        dots.forEach(function (d, k) { d.classList.toggle("on", k === dekat); });
      }
    }, { passive: true });

    dots.forEach(function (d, k) {
      d.addEventListener("click", function () { tahanSebentar(); tampil(k); });
    });

    setInterval(auto, 4000);
  }

  pasang();
  var timer = null;
  new MutationObserver(function () {
    clearTimeout(timer);
    timer = setTimeout(pasang, 300);
  }).observe(document.body, { childList: true, subtree: true });
})();
