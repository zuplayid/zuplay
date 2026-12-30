(function () {
  if (window.__zuSembunyiPulsa) return;
  window.__zuSembunyiPulsa = true;

  var OPERATOR = ["TELKOMSEL", "INDOSAT", "XL", "TRI", "THREE", "AXIS", "BYU", "SMARTFREN"];

  function cariJudul(teks) {
    return Array.from(document.querySelectorAll("h1,h2,h3,h4,div,span,p")).find(function (e) {
      return e.children.length === 0 && e.textContent.trim().toUpperCase().indexOf(teks) === 0;
    });
  }

  function tick() {
    var semua = cariJudul("SEMUA GAME");
    var pulsa = cariJudul("PULSA & KUOTA");
    if (!semua) return;

    Array.from(document.querySelectorAll("div,span,p,b,strong")).forEach(function (el) {
      if (el.children.length !== 0) return;
      if (OPERATOR.indexOf(el.textContent.trim().toUpperCase()) === -1) return;

      // Hanya di area Semua Game (di antara judul Semua Game dan Pulsa & Kuota)
      if (!(semua.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)) return;
      if (pulsa && !(pulsa.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING)) return;

      // Naik ke kartu (anak langsung dari grid)
      var kartu = el;
      while (kartu.parentElement && kartu.parentElement.children.length < 3) {
        kartu = kartu.parentElement;
      }
      kartu.style.display = "none";
    });
  }

  setInterval(function () {
    try { tick(); } catch (e) {}
  }, 500);
})();
