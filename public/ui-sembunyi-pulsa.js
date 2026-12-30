(function () {
  if (window.__zuSembunyi6) return;
  window.__zuSembunyi6 = true;

  // Operator: hanya boleh tampil di bagian Pulsa & Kuota/Data
  var OPERATOR = ["TELKOMSEL", "INDOSAT", "XL", "THREE", "TRI", "AXIS", "BYU", "SMARTFREN"];
  // Voucher: hanya boleh tampil di bagian Voucher, tidak di Semua Game
  var VOUCHER = ["UNIPIN", "STEAM", "GARENASHELL"];

  var tersembunyi = [];

  function kunci(s) {
    return String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  }

  function leafs() {
    return Array.from(document.querySelectorAll("div,span,p,b,strong,h1,h2,h3,h4")).filter(function (e) {
      return e.children.length === 0;
    });
  }

  function judulSemua() {
    return leafs().find(function (e) { return kunci(e.textContent).indexOf("SEMUAGAME") === 0; });
  }

  function judulPulsa() {
    return leafs().find(function (e) {
      var k = kunci(e.textContent);
      return k.indexOf("PULSAKUOTA") === 0 && k.indexOf("DATA") !== -1;
    });
  }

  function judulVoucher() {
    return leafs().find(function (e) { return kunci(e.textContent) === "VOUCHER"; });
  }

  // Grid kartu pertama yang muncul setelah judul Pulsa & Kuota
  function gridPulsa(jp) {
    var semua = Array.from(document.querySelectorAll("div"));
    for (var i = 0; i < semua.length; i++) {
      var d = semua[i];
      if (!(jp.compareDocumentPosition(d) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
      if (d.contains(jp)) continue;
      if (window.getComputedStyle(d).display === "grid" && d.children.length >= 2) return d;
    }
    return null;
  }

  // Kartu = anak dari kotak yang punya minimal 3 anak
  function cariKartu(el) {
    var c = el;
    for (var i = 0; i < 12 && c.parentElement; i++) {
      if (c.parentElement.children.length >= 3) return c;
      c = c.parentElement;
    }
    return null;
  }

  function tick() {
    var hide = [];

    var semua = judulSemua();
    var jp = judulPulsa();
    var jv = judulVoucher();

    if (semua) {
      var grid = jp ? gridPulsa(jp) : null;
      var batasAkhir = jv || jp;

      leafs().forEach(function (e) {
        var k = kunci(e.textContent);

        // 1. Operator: sembunyikan di semua tempat, kecuali di kartu Pulsa & Kuota
        if (OPERATOR.indexOf(k) !== -1) {
          var kartu = cariKartu(e);
          if (!kartu) return;
          var di = grid ? grid.contains(kartu) : false;
          var setelahPulsa = jp && (jp.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING);
          if (!di) {
            if (grid || setelahPulsa) hide.push(kartu);
          }
          return;
        }

        // 2. Voucher: sembunyikan hanya yang masih berada di area Semua Game
        if (VOUCHER.indexOf(k) !== -1) {
          if (!(semua.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING)) return;
          if (batasAkhir && !(batasAkhir.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_PRECEDING)) return;
          var kv = cariKartu(e);
          if (kv) hide.push(kv);
        }
      });
    }

    // Tampilkan lagi yang tidak perlu disembunyikan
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
