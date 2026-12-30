(function () {
  if (window.__zuSembunyi4) return;
  window.__zuSembunyi4 = true;

  // Nama yang disembunyikan dari Semua Game (operator, dan item voucher)
  var SEMBUNYI = ["TELKOMSEL", "INDOSAT", "XL", "THREE", "TRI", "AXIS", "BYU", "SMARTFREN", "UNIPIN", "STEAM", "GARENASHELL"];
  var tersembunyi = [];

  function kunci(s) {
    return String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  }

  function leafs() {
    return Array.from(document.querySelectorAll("div,span,p,b,strong,h1,h2,h3,h4")).filter(function (e) {
      return e.children.length === 0;
    });
  }

  function cariJudul(teks) {
    return leafs().find(function (e) {
      return e.textContent.toUpperCase().replace(/\s+/g, " ").indexOf(teks) !== -1;
    });
  }

  // Kartu = anak langsung dari grid kartu
  function kartuDari(el) {
    var c = el;
    for (var i = 0; i < 10 && c.parentElement; i++) {
      if (window.getComputedStyle(c.parentElement).display === "grid") return c;
      c = c.parentElement;
    }
    return null;
  }

  function tick() {
    tersembunyi.forEach(function (k) { k.style.display = ""; });
    tersembunyi = [];

    var judulSemua = cariJudul("SEMUA GAME");
    if (!judulSemua) return;
    var judulPulsa = cariJudul("PULSA & KUOTA");
    var sudahDipakai = {};

    leafs().forEach(function (e) {
      if (SEMBUNYI.indexOf(kunci(e.textContent)) === -1) return;
      // Hanya di area Semua Game (di bawah judulnya, di atas bagian Pulsa)
      if (!(judulSemua.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING)) return;
      if (judulPulsa && !(judulPulsa.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_PRECEDING)) return;

      var kartu = kartuDari(e);
      if (!kartu || sudahDipakai[kunci(e.textContent)]) return;
      sudahDipakai[kunci(e.textContent)] = true;
      kartu.style.display = "none";
      tersembunyi.push(kartu);
    });
  }

  setInterval(function () {
    try { tick(); } catch (e) {}
  }, 500);
})();
