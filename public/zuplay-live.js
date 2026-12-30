(function () {
  if (window.__zuSembunyiPulsa2) return;
  window.__zuSembunyiPulsa2 = true;

  var OPERATOR = ["TELKOMSEL", "INDOSAT", "XL", "TRI", "THREE", "AXIS", "BYU", "SMARTFREN"];

  function cariLeaf(teks) {
    return Array.from(document.querySelectorAll("h1,h2,h3,h4,div,span,p,b,strong")).find(function (e) {
      return e.children.length === 0 && e.textContent.toUpperCase().indexOf(teks) !== -1;
    });
  }

  // Naik ke kotak kartu: anak langsung dari grid (atau fallback berdasarkan lebar)
  function kotakKartu(el) {
    var c = el;
    for (var i = 0; i < 12 && c.parentElement; i++) {
      var p = c.parentElement;
      if (window.getComputedStyle(p).display === "grid") return c;
      c = p;
    }
    c = el;
    for (var j = 0; j < 12 && c.parentElement; j++) {
      var w = c.getBoundingClientRect().width;
      if (w >= 120 && w <= 420 && c.parentElement.children.length >= 2) return c;
      c = c.parentElement;
    }
    return null;
  }

  function tick() {
    var judulSemua = cariLeaf("SEMUA GAME");
    var judulPulsa = cariLeaf("PULSA & KUOTA");
    if (!judulSemua) return;

    Array.from(document.querySelectorAll("div,span,p,b,strong,h3,h4")).forEach(function (el) {
      if (el.children.length !== 0) return;
      if (OPERATOR.indexOf(el.textContent.trim().toUpperCase()) === -1) return;

      // Hanya yang berada di bawah judul Semua Game
      if (!(judulSemua.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)) return;
      // Dan di atas judul Pulsa & Kuota (bagian pulsa tidak disentuh)
      if (judulPulsa && !(judulPulsa.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING)) return;

      var kotak = kotakKartu(el);
      if (kotak && kotak.style.display !== "none") kotak.style.display = "none";
    });
  }

  setInterval(function () {
    try { tick(); } catch (e) {}
  }, 500);
})();
