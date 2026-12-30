(function () {
  if (window.__zuSembunyi8) return;
  window.__zuSembunyi8 = true;

  var SEMBUNYI = ["TELKOMSEL", "INDOSAT", "XL", "THREE", "TRI", "AXIS", "BYU", "SMARTFREN", "UNIPIN", "STEAM", "GARENASHELL"];
  var tersembunyi = [];

  function kunci(s) {
    return String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  }

  function posisi(el) {
    return el.getBoundingClientRect().top + window.scrollY;
  }

  function leafs() {
    return Array.from(document.querySelectorAll("div,span,p,b,strong,h1,h2,h3,h4")).filter(function (e) {
      return e.children.length === 0;
    });
  }

  function cariJudul(fn) {
    return leafs().find(fn);
  }

  // Naik dari teks sampai ke kotak kartu (kotak yang lebarnya wajar dan cukup tinggi)
  function kotakKartu(el) {
    var c = el;
    for (var i = 0; i < 12 && c.parentElement; i++) {
      var r = c.getBoundingClientRect();
      if (r.width >= 100 && r.width <= 420 && r.height >= 90) return c;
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

    if (jSemua) {
      var batas = jVoucher || jPulsa;
      var posAtas = posisi(jSemua);
      var posBawah = batas ? posisi(batas) : Infinity;

      leafs().forEach(function (e) {
        if (SEMBUNYI.indexOf(kunci(e.textContent)) === -1) return;
        var p = posisi(e);
        // Hanya yang letaknya di antara judul Semua Game dan judul Voucher/Pulsa
        if (p <= posAtas || p >= posBawah) return;
        var kartu = kotakKartu(e);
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
