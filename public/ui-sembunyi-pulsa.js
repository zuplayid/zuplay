(function () {
  if (window.__zuSembunyi3) return;
  window.__zuSembunyi3 = true;

  var ALIAS = { "BY.U": "BYU", "TRI": "THREE" };
  var tersembunyi = [];

  function norm(s) {
    return String(s || "").toUpperCase().replace(/\s+/g, " ").trim();
  }

  function leafs() {
    return Array.from(document.querySelectorAll("div,span,p,b,strong,h1,h2,h3,h4")).filter(function (e) {
      return e.children.length === 0;
    });
  }

  function cariJudul(teks) {
    return leafs().find(function (e) {
      return norm(e.textContent).indexOf(teks) !== -1;
    });
  }

  // Nama operator diambil dari bagian Pulsa & Kuota/Data (data asli di halaman)
  function namaPulsa(judulPulsa) {
    var hasil = {};
    var mulai = false;
    leafs().forEach(function (e) {
      if (e === judulPulsa) { mulai = true; return; }
      if (!mulai) return;
      var t = norm(e.textContent);
      if (!t || t.length > 20) return;
      var kunci = ALIAS[t] || t.replace(/[^A-Z0-9]/g, "");
      hasil[kunci] = true;
    });
    return hasil;
  }

  // Kartu = anak langsung dari kotak grid. Kalau tidak ketemu grid, dilewati (tidak disembunyikan).
  function kartuDari(el) {
    var c = el;
    for (var i = 0; i < 10 && c.parentElement; i++) {
      if (window.getComputedStyle(c.parentElement).display === "grid") return c;
      c = c.parentElement;
    }
    return null;
  }

  function tick() {
    // 1. Kembalikan semua kartu yang tadi disembunyikan
    tersembunyi.forEach(function (k) { k.style.display = ""; });
    tersembunyi = [];

    var judulSemua = cariJudul("SEMUA GAME");
    var judulPulsa = cariJudul("PULSA & KUOTA");
    if (!judulSemua || !judulPulsa) return;

    var operator = namaPulsa(judulPulsa);

    // 2. Sembunyikan hanya kartu Semua Game yang namanya sama dengan operator Pulsa
    leafs().forEach(function (e) {
      var t = norm(e.textContent);
      var kunci = ALIAS[t] || t.replace(/[^A-Z0-9]/g, "");
      if (!operator[kunci]) return;
      if (!(judulSemua.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING)) return;
      if (!(judulPulsa.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_PRECEDING)) return;

      var kartu = kartuDari(e);
      if (kartu) {
        kartu.style.display = "none";
        tersembunyi.push(kartu);
      }
    });
  }

  setInterval(function () {
    try { tick(); } catch (e) {}
  }, 500);
})();
