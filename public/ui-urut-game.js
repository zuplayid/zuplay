(function () {
  if (window.__zuUrutGame2) return;
  window.__zuUrutGame2 = true;

  // Urutan prioritas (atas ke bawah). Setiap baris berisi kata kunci nama game.
  var PRIORITAS = [
    ["FREEFIRE", "FREE FIRE"],
    ["MOBILELEGENDS"],
    ["PUBG"],
    ["ROBLOX"],
    ["GENSHIN"],
    ["HONKAISTARRAIL", "HONKAI"],
    ["MEGUCES", "GOGO"],
    ["CALLOFDUTY"],
    ["VALORANT"]
  ];

  function norm(s) {
    return String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  }

  function rank(teks) {
    var t = norm(teks);
    for (var i = 0; i < PRIORITAS.length; i++) {
      for (var j = 0; j < PRIORITAS[i].length; j++) {
        if (t.indexOf(norm(PRIORITAS[i][j])) !== -1) return i;
      }
    }
    return 999;
  }

  function kartuDari(p) {
    return Array.from(p.children).filter(function (k) {
      return k.querySelector("img");
    });
  }

  // Cari grid dari nama ACE RACER (selalu tampil di halaman Semua Game)
  function cariGrid() {
    var label = Array.from(document.querySelectorAll("div,span,p,h1,h2,h3,h4,b,strong")).find(function (e) {
      return e.children.length === 0 && /^ACE RACER$/i.test(e.textContent.trim());
    });
    if (!label) return null;

    var c = label;
    while (c.parentElement && c.parentElement !== document.body) {
      var p = c.parentElement;
      if (p.children.length >= 3 && kartuDari(p).length >= 3) return p;
      c = p;
    }
    return null;
  }

  function urutkan() {
    var grid = cariGrid();
    if (!grid) return;

    var kartu = kartuDari(grid);
    var urut = kartu.map(function (el, i) {
      return { el: el, r: rank(el.textContent), i: i };
    }).sort(function (a, b) {
      return a.r - b.r || a.i - b.i;
    });

    var sudah = urut.every(function (u, i) { return u.el === kartu[i]; });
    if (sudah) return;

    urut.forEach(function (u) { grid.appendChild(u.el); });
  }

  setInterval(function () {
    try { urutkan(); } catch (e) {}
  }, 400);
})();
