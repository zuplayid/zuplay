(function () {
  if (window.__zuLangkah) return;
  window.__zuLangkah = true;

  var MAKS = 10;
  window.zuPilihUser = false;
  window.zuMetodeDipilih = false;
  window.zuJumlah = 1;

  var css = document.createElement("style");
  css.textContent =
    ".zl-font,.zl-font *{font-family:'Plus Jakarta Sans',system-ui,-apple-system,sans-serif !important}" +
    ".zl-font button:not(.zl-btn){height:38px !important;font-size:13px !important;padding:0 12px !important;border-radius:10px !important}" +
    ".zl-row{display:flex;gap:8px;align-items:stretch}" +
    ".zl-box{flex:1;display:flex;align-items:center;height:40px;padding:0 12px;background:#0d2318;border:1px solid #1d4a34;border-radius:10px;font-size:15px;font-weight:700;color:#e8f5ee}" +
    ".zl-btn{width:40px;height:40px;flex:0 0 auto;border:0;border-radius:10px;font-size:20px;font-weight:800;cursor:pointer;transition:transform .15s;padding:0;line-height:1}" +
    ".zl-btn:active{transform:scale(.92)}" +
    ".zl-plus{background:linear-gradient(135deg,#00cc77,#00f0a0);color:#03200f}" +
    ".zl-min{background:#16382a;color:#00f0a0}" +
    ".zl-btn:disabled{background:#122a20;color:#3d5a4c;cursor:not-allowed;transform:none}" +
    ".zl-qris{position:relative;overflow:hidden;padding:12px 12px 14px;background:#0d2318;border:1px solid #1d4a34;border-radius:12px;cursor:pointer;transition:transform .15s,border-color .25s,box-shadow .25s,background .25s;-webkit-tap-highlight-color:transparent;user-select:none}" +
    ".zl-qris:active{transform:scale(.97)}" +
    ".zl-qris.zl-sel{border-color:#00cc77;background:#11301f;box-shadow:0 0 0 2px rgba(0,204,119,.35),0 0 18px rgba(0,204,119,.25)}" +
    ".zl-qris.zl-pulse{animation:zlPulse .4s ease}" +
    "@keyframes zlPulse{0%{transform:scale(1)}40%{transform:scale(.95)}100%{transform:scale(1)}}" +
    ".zl-ribbon{position:absolute;top:0;right:0;width:90px;height:90px;overflow:hidden;pointer-events:none}" +
    ".zl-ribbon span{position:absolute;display:block;width:130px;padding:4px 0;top:18px;right:-34px;background:linear-gradient(90deg,#facc15,#eab308);color:#03200f;font-size:9px;font-weight:800;letter-spacing:.5px;text-align:center;transform:rotate(45deg);box-shadow:0 2px 6px rgba(0,0,0,.3)}" +
    ".zl-qhead{font-size:13px;font-weight:700;color:#e8f5ee;margin-bottom:10px;padding-right:70px}" +
    ".zl-qlogo{font-size:22px;font-weight:900;color:#e8f5ee;letter-spacing:1px;border-left:3px solid #e8f5ee;border-right:3px solid #e8f5ee;padding:0 6px;line-height:1.1;display:inline-block}" +
    ".zl-qsub{font-size:11px;color:#9bb8a8;margin-top:8px;letter-spacing:.5px}" +
    ".zl-isi{padding:4px 0 0}" +
    ".zl-lbl{display:block;font-size:13px;color:#e8f5ee;margin-bottom:6px;font-weight:600}" +
    ".zl-wa{display:flex;border:1px solid #1d4a34;border-radius:10px;overflow:hidden;background:#081a12}" +
    ".zl-wa span{padding:8px 10px;background:#0d2318;color:#00f0a0;font-weight:800;font-size:13px;border-right:1px solid #1d4a34}" +
    ".zl-wa input{flex:1;min-width:0;padding:8px 10px;border:0;outline:none;background:transparent;color:#e8f5ee;font-size:13px}" +
    ".zl-note{font-size:11px;color:#9bb8a8;margin-top:8px;line-height:1.4}" +
    "#zu-toast{position:fixed;top:96px;left:50%;transform:translate(-50%,-14px);z-index:99999;display:flex;align-items:center;gap:12px;background:#fff;color:#1f2937;padding:14px 18px;border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.35);font-family:'Plus Jakarta Sans',system-ui,sans-serif;font-size:15px;font-weight:600;line-height:1.3;max-width:calc(100vw - 32px);box-sizing:border-box;opacity:0;pointer-events:none;transition:opacity .25s ease,transform .25s ease}" +
    "#zu-toast.zt-show{opacity:1;transform:translate(-50%,0)}" +
    "#zu-toast .zt-ico{width:32px;height:32px;flex:0 0 auto;border-radius:50%;background:#e5484d;display:flex;align-items:center;justify-content:center}" +
    "#zu-toast .zt-txt{flex:1;min-width:0}";
  document.head.appendChild(css);

  var toastEl = null;
  var toastTimer = null;
  window.zuToast = function (teks) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.id = "zu-toast";
      toastEl.innerHTML =
        '<span class="zt-ico"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></span>' +
        '<span class="zt-txt"></span>';
      document.body.appendChild(toastEl);
    }
    toastEl.querySelector(".zt-txt").textContent = teks;
    toastEl.classList.remove("zt-show");
    void toastEl.offsetWidth;
    toastEl.classList.add("zt-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("zt-show"); }, 2600);
  };

  function pasangFont() {
    if (document.getElementById("zl-font-link")) return;
    var l = document.createElement("link");
    l.id = "zl-font-link";
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;700;800&display=swap";
    document.head.appendChild(l);
  }

  var K = {};

  function idKosong() {
    var id = document.getElementById("purchaseUserId");
    return !id || !id.value.trim();
  }

  function fokusId() {
    var id = document.getElementById("purchaseUserId");
    if (!id) return;
    id.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(function () { try { id.focus(); } catch (x) {} }, 300);
  }

  function tahan(e) {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
  }

  function cariKartuProduk(t) {
    var c = t;
    while (c && c !== K.produk) {
      if (/Rp\s?[\d.]+/.test(c.textContent) && c.offsetHeight > 40) return c;
      c = c.parentElement;
    }
    return null;
  }

  document.addEventListener("click", function (e) {
    if (!K.produk || !document.body.contains(K.produk)) return;
    var t = e.target;

    if (K.produk.contains(t)) {
      if (idKosong()) {
        tahan(e);
        window.zuToast("Silahkan isi data akun terlebih dahulu.");
        fokusId();
        return;
      }
      if (cariKartuProduk(t)) {
        window.zuPilihUser = true;
        setTimeout(function () {
          if (K.jumlah && document.body.contains(K.jumlah)) {
            K.jumlah.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }, 350);
      }
      return;
    }

    if (K.metode && document.body.contains(K.metode) && K.metode.contains(t)) {
      if (idKosong()) {
        tahan(e);
        window.zuToast("Silahkan isi data akun terlebih dahulu.");
        fokusId();
        return;
      }
      if (!window.zuPilihUser) {
        tahan(e);
        window.zuToast("Silahkan pilih nominal terlebih dahulu.");
        K.produk.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      window.zuMetodeDipilih = true;
      K.metode.classList.remove("zl-pulse");
      void K.metode.offsetWidth;
      K.metode.classList.add("zl-pulse", "zl-sel");
      try { zuCurrentMethod = "qris"; } catch (x) {}
    }
  }, true);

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
      '<div class="zl-ribbon"><span>BEST PRICE</span></div>' +
      '<div class="zl-qhead">QRIS (All Payment Method 2)</div>' +
      '<div class="zl-qlogo">QRIS</div>' +
      '<div class="zl-qsub">Satu QR Code untuk semua Payment</div>';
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

  function urutkanId() {
    if (!K.id || !K.produk) return;
    if (!document.body.contains(K.id) || !document.body.contains(K.produk)) return;
    if (K.id.parentElement !== K.produk.parentElement) return;
    if (K.produk.compareDocumentPosition(K.id) & Node.DOCUMENT_POSITION_FOLLOWING) {
      K.produk.parentElement.insertBefore(K.id, K.produk);
    }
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

    urutkanId();

    if (!K.metode || !document.body.contains(K.metode)) {
      K.bayar.querySelectorAll("button").forEach(function (b) {
        if (/^(QRIS|DANA|GoPay)$/i.test(b.textContent.trim()) && b.parentElement) {
          b.parentElement.style.display = "none";
        }
      });
      K.metode = isiMetode();
      K.bayar.appendChild(K.metode);
    }
    K.metode.classList.toggle("zl-sel", !!window.zuMetodeDipilih);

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

    window.zuLangkahAktif = true;
  }

  setInterval(function () {
    try { susun(); } catch (e) {}
  }, 500);
})();
