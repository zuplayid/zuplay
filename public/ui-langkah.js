(function () {
  if (window.__zuLangkah) return;
  window.__zuLangkah = true;

  var MAKS = 10;

  var css = document.createElement("style");
  css.textContent =
    ".zl-font,.zl-font *{font-family:'Plus Jakarta Sans',system-ui,-apple-system,sans-serif !important}" +
    ".zl-row{display:flex;gap:10px;align-items:stretch}" +
    ".zl-box{flex:1;display:flex;align-items:center;height:56px;padding:0 16px;background:#0d2318;border:1px solid #1d4a34;border-radius:14px;font-size:18px;font-weight:700;color:#e8f5ee}" +
    ".zl-btn{width:56px;height:56px;flex:0 0 auto;border:0;border-radius:14px;font-size:26px;font-weight:800;cursor:pointer;transition:transform .15s}" +
    ".zl-btn:active{transform:scale(.92)}" +
    ".zl-plus{background:linear-gradient(135deg,#00cc77,#00f0a0);color:#03200f}" +
    ".zl-min{background:#16382a;color:#00f0a0}" +
    ".zl-btn:disabled{background:#122a20;color:#3d5a4c;cursor:not-allowed;transform:none}" +
    ".zl-qris{display:flex;align-items:center;gap:12px;padding:14px;background:#0d2318;border:2px solid #00cc77;border-radius:16px;box-shadow:0 0 16px rgba(0,204,119,.2)}" +
    ".zl-qlogo{width:56px;height:56px;flex:0 0 auto;border-radius:12px;background:#fff;color:#0b3b26;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px}" +
    ".zl-qtxt{flex:1;min-width:0}" +
    ".zl-qtxt b{display:block;font-size:15px;color:#e8f5ee}" +
    ".zl-qtxt span{display:block;font-size:12px;color:#9bb8a8;margin-top:3px}" +
    ".zl-min-box{font-size:12px;font-weight:700;color:#00f0a0;border:1px dashed #1d4a34;border-radius:10px;padding:6px 10px;white-space:nowrap}" +
    ".zl-isi{padding:4px 0 0}" +
    ".zl-lbl{display:block;font-size:14px;color:#e8f5ee;margin-bottom:8px;font-weight:600}" +
    ".zl-wa{display:flex;border:1px solid #1d4a34;border-radius:14px;overflow:hidden;background:#081a12}" +
    ".zl-wa span{padding:12px 14px;background:#0d2318;color:#00f0a0;font-weight:800;font-size:15px;border-right:1px solid #1d4a34}" +
    ".zl-wa input{flex:1;min-width:0;padding:12px;border:0;outline:none;background:transparent;color:#e8f5ee;font-size:15px}" +
    ".zl-note{font-size:12px;color:#9bb8a8;margin-top:10px;line-height:1.4}";
  document.head.appendChild(css);

  function pasangFont() {
    if (document.getElementById("zl-font-link")) return;
    var l = document.createElement("link");
    l.id = "zl-font-link";
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;700;800&display=swap";
    document.head.appendChild(l);
  }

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
    c.classList.add("zl-font");
    return c;
  }

  function isiJumlah() {
    var d = document.createElement("div");
    d.innerHTML =
      '<div class="zl-row">' +
        '<div class="zl-box">1</div>' +
        '<button type="button" class="zl-btn zl-plus">+</button>' +
        '<button type="button" class="zl-btn zl-min">−</button>' +
      '</div>';

    var box = d.querySelector(".zl-box");
    var pl = d.querySelector(".zl-plus");
    var mn = d.querySelector(".zl-min");
    var n = 1;

    function sync() {
      box.textContent = String(n);
      mn.disabled = n <= 1;
      pl.disabled = n >= MAKS;
      window.zuJumlah = n;
    }

    pl.addEventListener("click", function () { if (n < MAKS) { n++; sync(); } });
    mn.addEventListener("click", function () { if (n > 1) { n--; sync(); } });
    sync();
    return d;
  }

  function isiMetode() {
    var d = document.createElement("div");
    d.className = "zl-qris";
    d.innerHTML =
      '<div class="zl-qlogo">QRIS</div>' +
      '<div class="zl-qtxt"><b>QRIS (All Payment Method)</b><span>Satu QR Code untuk semua pembayaran</span></div>' +
      '<div class="zl-min-box">Min. Rp 1.000</div>';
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

    pasangFont();
    [K.id, K.produk, K.bayar].forEach(function (el) { el.classList.add("zl-font"); });

    if (!K.sudahBeri) {
      gantiTeks(K.id, "Masukkan ID / User", "Masukkan Data Akun");
      setNomor(K.id, 1);
      gantiTeks(K.produk, "Pilih Produk", "Pilih Nominal");
      setNomor(K.produk, 2);
      setNomor(K.bayar, 5);
      K.sudahBeri = true;
    }

    if (!K.metode || !document.body.contains(K.metode)) {
      K.bayar.querySelectorAll("button").forEach(function (b) {
        if (/^(QRIS|DANA|GoPay)$/i.test(b.textContent.trim()) && b.parentElement) {
          b.parentElement.style.display = "none";
        }
      });
      K.metode = isiMetode();
      K.bayar.appendChild(K.metode);
    }
    try { zuCurrentMethod = "qris"; } catch (e) {}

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
