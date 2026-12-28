(function () {
  if (window.__zuLangkah) return;
  window.__zuLangkah = true;

  var css = document.createElement("style");
  css.textContent =
    ".zl-isi{padding:4px 0 0}" +
    ".zl-jml{background:#0d2318;border:1px solid #1d4a34;border-radius:12px;padding:14px;font-size:18px;font-weight:800;color:#e8f5ee}" +
    ".zl-note{font-size:12px;color:#9bb8a8;margin-top:8px;line-height:1.4}" +
    ".zl-lbl{display:block;font-size:14px;color:#e8f5ee;margin-bottom:8px;font-weight:600}" +
    ".zl-wa{display:flex;border:1px solid #1d4a34;border-radius:12px;overflow:hidden;background:#081a12}" +
    ".zl-wa span{padding:12px 14px;background:#0d2318;color:#00f0a0;font-weight:800;font-size:15px;border-right:1px solid #1d4a34}" +
    ".zl-wa input{flex:1;min-width:0;padding:12px;border:0;outline:none;background:transparent;color:#e8f5ee;font-size:15px}";
  document.head.appendChild(css);

  var K = {};

  function leafs() {
    return Array.from(document.querySelectorAll("div,span,b,p,h1,h2,h3,h4,label")).filter(function (e) {
      return e.children.length === 0;
    });
  }

  function cariLeaf(teks) {
    return leafs().find(function (e) { return e.textContent.trim() === teks; });
  }

  function kartu(judul, lawan) {
    var h = cariLeaf(judul);
    var lw = cariLeaf(lawan);
    if (!h || !lw) return null;
    var c = h;
    while (c.parentElement && c.parentElement !== document.body && !c.parentElement.contains(lw)) {
      c = c.parentElement;
    }
    return c;
  }

  function gantiTeks(root, dari, ke) {
    var el = Array.from(root.querySelectorAll("*")).find(function (e) {
      return e.children.length === 0 && e.textContent.trim() === dari;
    });
    if (el) el.textContent = ke;
  }

  function setNomor(root, n) {
    var el = Array.from(root.querySelectorAll("*")).find(function (e) {
      return e.children.length === 0 && /^\d$/.test(e.textContent.trim());
    });
    if (el) el.textContent = String(n);
  }

  function buatKartu(nomor, judul, sub, isi) {
    var c = K.bayar.cloneNode(true);
    c.removeAttribute("id");
    Array.from(c.querySelectorAll("button,input,select,textarea")).forEach(function (x) { x.remove(); });

    var anak = Array.from(c.children);
    var hdr = anak.find(function (k) { return /Metode Pembayaran/.test(k.textContent); }) || anak[0];
    anak.forEach(function (k) { if (k !== hdr) k.remove(); });

    gantiTeks(c, "Metode Pembayaran", judul);
    var s = Array.from(c.querySelectorAll("*")).find(function (e) {
      return e.children.length === 0 && /Pilih pembayaran/.test(e.textContent);
    });
    if (s) s.textContent = sub;
    setNomor(c, nomor);

    var wrap = document.createElement("div");
    wrap.className = "zl-isi";
    wrap.appendChild(isi);
    c.appendChild(wrap);
    return c;
  }

  function isiJumlah() {
    var d = document.createElement("div");
    d.innerHTML = '<div class="zl-jml">1</div><div class="zl-note">Pembelian dibatasi 1 item per transaksi.</div>';
    return d;
  }

  function isiKontak() {
    var d = document.createElement("div");
    d.innerHTML =
      '<label class="zl-lbl">No. WhatsApp</label>' +
      '<div class="zl-wa"><span>+62</span><input id="zuKontak" type="tel" inputmode="numeric" placeholder="8960xxxx"></div>' +
      '<div class="zl-note">Nomor ini akan dihubungi jika terjadi masalah. Tulis tanpa angka 0 di depan.</div>';
    return d;
  }

  function susun() {
    if (!K.id || !document.body.contains(K.id)) K.id = kartu("Masukkan ID / User", "Pilih Produk");
    if (!K.produk || !document.body.contains(K.produk)) K.produk = kartu("Pilih Produk", "Metode Pembayaran");
    if (!K.bayar || !document.body.contains(K.bayar)) K.bayar = kartu("Metode Pembayaran", "Ringkasan Pesanan");
    if (!K.id || !K.produk || !K.bayar) return;

    if (!K.sudahBeri) {
      gantiTeks(K.id, "Masukkan ID / User", "Masukkan Data Akun");
      setNomor(K.id, 1);
      gantiTeks(K.produk, "Pilih Produk", "Pilih Nominal");
      setNomor(K.produk, 2);
      setNomor(K.bayar, 5);
      K.sudahBeri = true;
    }

    if (!K.jumlah || !document.body.contains(K.jumlah)) {
      K.jumlah = buatKartu(3, "Masukkan Jumlah Pembelian", "Pilih jumlah item yang dibeli.", isiJumlah());
      K.bayar.parentElement.insertBefore(K.jumlah, K.bayar);
    }

    if (!K.promo || !document.body.contains(K.promo)) {
      K.promo = buatKartu(4, "Kode Promo", "Masukkan kode voucher jika ada.", document.createElement("div"));
      K.bayar.parentElement.insertBefore(K.promo, K.bayar);
    }

    if (!K.kontak || !document.body.contains(K.kontak)) {
      K.kontak = buatKartu(6, "Detail Kontak", "Isi nomor WhatsApp kamu.", isiKontak());
      K.bayar.parentElement.insertBefore(K.kontak, K.bayar.nextSibling);
    }

    var pb = document.getElementById("zuPromo");
    if (pb && K.promo) {
      var kotak = pb.parentElement;
      var isi = K.promo.querySelector(".zl-isi");
      if (kotak && isi && !isi.contains(kotak)) isi.appendChild(kotak);
    }
  }

  setInterval(function () {
    try { susun(); } catch (e) {}
  }, 700);
})();
