(function () {
  if (window.__zuSembunyi7) return;
  window.__zuSembunyi7 = true;

  // Operator dan voucher: hanya boleh tampil di bagian Voucher, Pulsa & Kuota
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

  function cariJudul(fn) {
    return leafs().find(fn);
  }

  function kartuDari(el) {
    var c = el;
    for (var i = 0; i < 12 && c.parentElement; i++) {
      if (c.parentElement.children.length >= 3) return c;
      c = c.parentElement;
    }
    return null;
  }

  function tick() {
    var hide = [];

    var jSemua = cariJudul(function (e) { return kunci(e.textContent).indexOf("SEMUAGAME") === 0; });
    var jVoucher = cariJudul(function (e) { return kunci(e.textContent) === "VOUCHER"; });
    var jPulsa = cariJudul(function (e) {
      var k = kunci(e.textContent);
      return k.indexOf("PULSAKUOTA") === 0 && k.indexOf("DATA") !== -1;
    });

    // Batas bawah area Semua Game: judul Voucher kalau ada, kalau tidak judul Pulsa
    var batas = jVoucher || jPulsa;

    if (jSemua && batas) {
      leafs().forEach(function (e) {
        if (SEMBUNYI.indexOf(kunci(e.textContent)) === -1) return;
        // Harus di bawah judul Semua Game dan di atas batas
        if (!(jSemua.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING)) return;
        if (!(batas.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_PRECEDING)) return;
        var kartu = kartuDari(e);
        if (kartu) hide.push(kartu);
      });
    }

    tersembunyi.forEach(function (k) {
      if (hide.indexOf(k) === -1) k.style.display = "";
    });
    hide.forEach(function (k) {
      if (k.style.display !== "none") k.style.display = "none";
    });
    tersembunyi = hide;
  }

  setInterval(function () {
    try { tick(); } catch (e) {}
  }, 500);
})();
