(function () {
  if (window.__zuUrutGame) return;
  window.__zuUrutGame = true;

  // Daftar prioritas: game di atas tampil lebih dulu (urut dari atas ke bawah).
  // Ubah atau tambah nama game di sini sesuai keinginan.
  var PRIORITAS = [
    "Free Fire",
    "Mobile Legends",
    "PUBG Mobile",
    "Genshin Impact",
    "Honor of Kings",
    "Call of Duty Mobile",
    "Valorant",
    "Roblox",
    "Arena of Valor",
    "Ace Racer",
    "AFK Journey"
  ];

  function norm(s) {
    return String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  }

  var daftar = PRIORITAS.map(norm);

  function rankOf(el) {
    var t = norm(el.textContent);
    for (var i = 0; i < daftar.length; i++) {
      if (t.indexOf(daftar[i]) !== -1) return i;
    }
    return 999;
  }

  // Cari kotak grid game: dari judul "Semua Game", naik ke induk yang berisi kartu dengan gambar
  function cariGrid() {
    var judul = Array.from(document.querySelectorAll("h1,h2,h3,h4,div,span,p")).find(function (e) {
      return e.children.length === 0 && /^Semua Game$/i.test(e.textContent.trim());
    });
    if (!judul) return null;

    var img = Array.from(document.querySelectorAll("img")).find(function (i) {
      return judul.compareDocumentPosition(i) & Node.DOCUMENT_POSITION_FOLLOWING;
    });
    if (!img) return null;

    var c = img;
    while (c.parentElement) {
      var p = c.parentElement;
      var kartu = Array.from(p.children).filter(function (k) { return k.querySelector("img"); });
      if (p.children.length >= 3 && kartu.length >= 3) return p;
      c = p;
    }
    return null;
  }

  function urutkan() {
    var grid = cariGrid();
    if (!grid) return;

    var kartu = Array.from(grid.children).filter(function (k) { return k.querySelector("img"); });
    if (kartu.length < 2) return;

    var urut = kartu.map(function (el, i) {
      return { el: el, rank: rankOf(el), idx: i };
    }).sort(function (a, b) {
      return a.rank - b.rank || a.idx - b.idx;
    });

    var sudahUrut = urut.every(function (u, i) { return u.el === kartu[i]; });
    if (sudahUrut) return;

    urut.forEach(function (u) { grid.appendChild(u.el); });
  }

  setInterval(function () {
    try { urutkan(); } catch (e) {}
  }, 500);
})();
