(function () {
  // ===== DAFTAR BERITA =====
  // Tambah berita dengan menyalin satu baris, lalu ganti isinya.
  // kat: kategori (Turnamen / Event / Karakter Baru)
  // img: alamat gambar (boleh dikosongkan, nanti tampil warna hijau)
  // link: alamat tujuan saat diketuk (boleh dikosongkan)
  // tgl: tanggal dengan format 2026-12-21
  var NEWS = [
    { kat: "Event", judul: "Selamat datang di ZuPlay, top up lebih mudah!", img: "", link: "", tgl: "2026-12-21" },
    // { kat: "Event", judul: "Contoh judul berita", img: "", link: "", tgl: "2026-12-21" },
  ];
  // =========================

  if (!NEWS.length) return;
  if (document.getElementById("zu-berita")) return;

  var css = document.createElement("style");
  css.textContent =
    "#zu-berita{margin:18px 0 22px}" +
    "#zu-berita .zb-head{font-size:13px;color:#8fb8a2;margin:0 0 10px;letter-spacing:.04em}" +
    "#zu-berita .zb-rel{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 2px 10px;scrollbar-width:none}" +
    "#zu-berita .zb-rel::-webkit-scrollbar{display:none}" +
    "#zu-berita .zb-card{flex:0 0 46%;max-width:170px;scroll-snap-align:start;border-radius:14px;overflow:hidden;background:#0d2318;border:1px solid #1d4a34;cursor:pointer;transition:transform .2s}" +
    "#zu-berita .zb-card:active{transform:scale(.96)}" +
    "#zu-berita .zb-img{height:120px;background:linear-gradient(135deg,#0b2a1f,#00cc77);background-size:cover;background-position:center;position:relative}" +
    "#zu-berita .zb-kat{position:absolute;left:8px;top:8px;font-size:11px;font-weight:800;background:#00cc77;color:#03200f;padding:3px 8px;border-radius:999px}" +
    "#zu-berita .zb-txt{padding:10px 12px 12px}" +
    "#zu-berita .zb-judul{font-size:14px;font-weight:700;color:#e8f5ee;line-height:1.3;margin:0 0 6px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}" +
    "#zu-berita .zb-tgl{font-size:11px;color:#6b8a7a}";
  document.head.appendChild(css);

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var box = document.createElement("div");
  box.id = "zu-berita";
  var html = '<div class="zb-head">📢 Berita & Event</div><div class="zb-rel">';
  NEWS.forEach(function (n, i) {
    var tgl = n.tgl ? new Date(n.tgl).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "";
    var bg = n.img ? ' style="background-image:url(\'' + esc(n.img) + '\')"' : "";
    html += '<div class="zb-card" data-i="' + i + '"><div class="zb-img"' + bg + '><span class="zb-kat">' + esc(n.kat) + '</span></div>' +
      '<div class="zb-txt"><p class="zb-judul">' + esc(n.judul) + '</p><div class="zb-tgl">' + esc(tgl) + '</div></div></div>';
  });
  html += "</div>";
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
  }

  pasang();
  var timer = null;
  new MutationObserver(function () {
    clearTimeout(timer);
    timer = setTimeout(pasang, 300);
  }).observe(document.body, { childList: true, subtree: true });
})();
