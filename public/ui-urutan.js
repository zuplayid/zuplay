(function () {
  function leafs() {
    return Array.from(document.querySelectorAll("div,span,b,p,h1,h2,h3,h4,label"))
      .filter(function (el) { return el.children.length === 0; });
  }

  function cari(teks) {
    return leafs().find(function (el) { return el.textContent.trim() === teks; });
  }

  function cariMirip(re) {
    return leafs().find(function (el) { return re.test(el.textContent.trim()); });
  }

  function gantiNomor(wadah, dari, ke) {
    var el = leafs().find(function (x) {
      return wadah.contains(x) && x.textContent.trim() === dari;
    });
    if (el) el.textContent = ke;
  }

  function urutkan() {
    var a0 = cari("Pilih Produk");
    var b0 = cariMirip(/^Masukkan ID/i);
    if (!a0 || !b0) return;

    var A = a0;
    while (A && A.parentElement && !A.parentElement.contains(b0)) A = A.parentElement;
    if (!A || !A.parentElement) return;

    var B = b0;
    while (B && B.parentElement !== A.parentElement) B = B.parentElement;
    if (!B || A === B) return;

    if (B.compareDocumentPosition(A) & Node.DOCUMENT_POSITION_FOLLOWING) return;

    A.parentElement.insertBefore(B, A);
    gantiNomor(B, "2", "1");
    gantiNomor(A, "1", "2");
  }

  setInterval(function () { try { urutkan(); } catch (e) {} }, 800);
})();
