(function () {
  if (window.__zuSembunyi5) return;
  window.__zuSembunyi5 = true;

  // Nama yang disembunyikan dari Semua Game (sudah tampil di Voucher / Pulsa & Kuota)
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

  function judulSemua() {
    return leafs().find(function (e) {
      return kunci(e.textContent).indexOf("SEMUAGAME") === 0;
    });
  }

  // Judul bagian yang membatasi area Semua Game: Voucher, Pulsa & Kuota
  function judulBatas() {
    return leafs().filter(function (e) {
      var k = kunci(e.textContent);
      return k === "VOUCHER" || (k.indexOf("PULSAKUOTA") === 0 && k.indexOf("DATA") !== -1);
    });
  }

  // Kartu = anak dari grid kartu (naik sampai induknya punya minimal 3 anak)
  function cariKartu(el) {
    var c = el;
    for (var i = 0; i < 12 && c.parentElement; i++) {
      if (c.parentElement.children.length >= 3) return c;
      c = c.parentElement;
    }
    return null;
  }

  function tick() {
    tersembunyi.forEach(function (k) { k.style.display = ""; });
    tersembunyi = [];

    var semua = judulSemua();
    if (!semua) return;
    var batas = judulBatas();

    leafs().forEach(function (e) {
      if (SEMBUNYI.indexOf(kunci(e.textContent)) === -1) return;

      // Harus di bawah judul Semua Game
      if (!(semua.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING)) return;

      // Tidak boleh sudah melewati judul Voucher atau Pulsa & Kuota
      var sudahLewat = batas.some(function (b) {
        return (semua.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) &&
               (b.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING);
      });
      if (sudahLewat) return;

      var kartu = cariKartu(e);
      if (!kartu || kartu.style.display === "none") return;
      kartu.style.display = "none";
      tersembunyi.push(kartu);
    });
  }

  setInterval(function () {
    try { tick(); } catch (e) {}
  }, 500);
})();
