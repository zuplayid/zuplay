(function () {
  if (window.__zuPesan) return;
  window.__zuPesan = true;

  var css = document.createElement("style");
  css.textContent =
    "#zu-pesan-box{position:fixed;left:0;right:0;bottom:0;z-index:50;background:#000;padding:8px 12px 10px;box-sizing:border-box;display:none}" +
    "#zu-pesan-box .zp-card{border:1px dashed #3a4a42;border-radius:14px;padding:12px 14px;color:#e8f5ee;background:#000}" +
    "#zu-pesan-box .zp-empty{display:none;text-align:center;font-size:14px;color:#e8f5ee;padding:10px 0}" +
    "#zu-pesan-box .zp-top{display:flex;align-items:center;gap:12px}" +
    "#zu-pesan-box .zp-ico{width:40px;height:40px;flex:0 0 auto;display:flex;align-items:center;justify-content:center}" +
    "#zu-pesan-box .zp-txt{flex:1;min-width:0}" +
    "#zu-pesan-box .zp-game{font-size:14px;font-weight:700;line-height:1.2}" +
    "#zu-pesan-box .zp-item{font-size:12px;color:#9bb8a8;margin-top:3px;line-height:1.3}" +
    "#zu-pesan-box .zp-side{display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex:0 0 auto}" +
    "#zu-pesan-box .zp-harga{font-size:14px;font-weight:800;color:#00f0a0;white-space:nowrap}" +
    "#zu-pesan-box .zp-tog{background:none;border:0;color:#e8f5ee;padding:2px;cursor:pointer;line-height:0}" +
    "#zu-pesan-box .zp-tog svg{transition:transform .2s ease}" +
    "#zu-pesan-box .zp-card.open .zp-tog svg{transform:rotate(180deg)}" +
    "#zu-pesan-box .zp-detail{display:none;margin-top:10px;padding-top:10px;border-top:1px solid #2a3a33}" +
    "#zu-pesan-box .zp-card.open .zp-detail{display:block}" +
    "#zu-pesan-box .zp-r{display:flex;justify-content:space-between;gap:10px;font-size:13px;padding:5px 0;color:#c9d8cf}" +
    "#zu-pesan-box .zp-tot{font-size:14px;font-weight:800;color:#facc15;border-top:1px solid #2a3a33;margin-top:4px;padding-top:8px}" +
    "#zu-pesan-box .zp-bot{display:flex;align-items:center;gap:10px;margin-top:10px}" +
    "#zu-pesan-box .zp-btn{flex:1;height:44px;border:0;border-radius:10px;background:#00cc77;color:#03200f;font-size:15px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}" +
    "#zu-pesan-box .zp-btn:active{transform:scale(.97)}" +
    "#zu-pesan-box .zp-chat{width:48px;height:48px;flex:0 0 auto;border-radius:50%;background:#fff;border:3px solid #00cc77;overflow:hidden;display:flex;align-items:center;justify-content:center;text-decoration:none;box-shadow:0 4px 12px rgba(0,0,0,.4)}" +
    "#zu-pesan-box .zp-chat img{width:100%;height:100%;object-fit:cover;border-radius:50%;display:block}" +
    "#zu-pesan-modal{display:none;position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.75);align-items:center;justify-content:center;padding:20px;box-sizing:border-box}" +
    "#zu-pesan-modal .zm-card{width:100%;max-width:420px;background:#2e2b3d;border-radius:18px;padding:24px 18px;color:#fff;box-sizing:border-box}" +
    "#zu-pesan-modal h3{margin:0 0 6px;text-align:center;font-size:22px}" +
    "#zu-pesan-modal .zm-sub{margin:0 0 16px;text-align:center;font-size:14px;color:#cfcbe0}" +
    "#zu-pesan-modal .zm-rows{background:#1f1d2b;border-radius:14px;padding:6px 16px;margin-bottom:16px}" +
    "#zu-pesan-modal .zm-row{display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px solid #2e2b3d;font-size:15px}" +
    "#zu-pesan-modal .zm-row:last-child{border-bottom:0}" +
    "#zu-pesan-modal .zm-row span:last-child{text-align:right;font-weight:700}" +
    "#zu-pesan-modal .zm-ok{width:100%;padding:14px;border:0;border-radius:12px;background:#00cc77;color:#03200f;font-size:16px;font-weight:800;cursor:pointer;margin-bottom:10px}" +
    "#zu-pesan-modal .zm-no{width:100%;padding:14px;border:0;border-radius:12px;background:#000;color:#fff;font-size:16px;font-weight:800;cursor:pointer}";
  document.head.appendChild(css);

  var ICON_GEM =
    '<svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="#38bdf8" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">' +
    '<path d="M6 4h12l4 5-10 11L2 9z"/><path d="M2 9h20M9 4l3 5 3-5M12 9l0 11"/></svg>';
  var ICON_BAG =
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">' +
    '<rect x="4" y="7" width="16" height="13" rx="2"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/></svg>';
  var ICON_CHEV =
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  var CS_IMG = '<img src="/cs-admin.png" alt="CS">';

  function rp(n) { return "Rp " + Number(n || 0).toLocaleString("id-ID"); }

  function leafs() {
    return Array.from(document.querySelectorAll("div,span,b,p,h1,h2,h3,h4")).filter(function (el) {
      return el.children.length === 0;
    });
  }

  function cariTeks(t) {
    return leafs().find(function (el) { return el.textContent.trim() === t; });
  }

  function namaGame() {
    var kandidat = Array.from(document.querySelectorAll("div,span,h1,h2,h3,p")).filter(function (el) {
      var t = el.textContent.trim();
      return /^Top Up /i.test(t) && t.length < 60 && el.children.length <= 3;
    });
    for (var i = 0; i < kandidat.length; i++) {
      var nama = kandidat[i].textContent.trim().replace(/^Top Up\s*/i, "");
      if (nama && nama.length < 40) return nama;
    }
    return "";
  }

  function idUser() {
    var el = document.getElementById("purchaseUserId");
    return el ? el.value.trim() : "";
  }

  function serverId() {
    var el = document.getElementById("purchaseServer");
    return el ? el.value.trim() : "";
  }

  function username() {
    var el = document.querySelector(".zu-name");
    return el ? el.textContent.replace(/^Username:\s*/i, "").trim() : "-";
  }

  function itemTerpilih() {
    return typeof zuCurrentPack !== "undefined" && zuCurrentPack ? zuCurrentPack : "";
  }

  function hargaTerpilih() {
    if (!window.zuPilihUser) return 0;
    var h = typeof zuCurrentPrice !== "undefined" ? Number(zuCurrentPrice) : 0;
    return h > 0 ? h : 0;
  }

  function jumlahTerpilih() {
    return window.zuJumlah && window.zuJumlah > 0 ? window.zuJumlah : 1;
  }

  function metode() {
    return String(typeof zuCurrentMethod !== "undefined" ? zuCurrentMethod : "qris").toUpperCase();
  }

  function halamanGameAktif() {
    var u = document.getElementById("purchaseUserId");
    return !!(u && u.offsetParent !== null);
  }

  function waAsli() {
    return document.querySelector("a[aria-label='Chat WhatsApp']:not(.zp-chat)");
  }

  function cekLengkap() {
    var hasil = [];

    if (!idUser()) {
      hasil.push({
        pesan: "Silahkan isi data akun terlebih dahulu.",
        el: document.getElementById("purchaseUserId"),
        cari: "Masukkan Data Akun"
      });
    }
    if (!window.zuPilihUser || !itemTerpilih() || hargaTerpilih() <= 0) {
      hasil.push({ pesan: "Silahkan pilih nominal terlebih dahulu.", el: null, cari: "Pilih Nominal" });
    }
    if (window.zuLangkahAktif && !window.zuMetodeDipilih) {
      hasil.push({
        pesan: "Silahkan pilih metode pembayaran terlebih dahulu.",
        el: document.querySelector(".zl-qris"),
        cari: "Metode Pembayaran"
      });
    }
    var kontak = document.getElementById("zuKontak");
    if (window.zuLangkahAktif && (!kontak || kontak.value.replace(/\D/g, "").length < 8)) {
      hasil.push({
        pesan: "Silahkan isi nomor WhatsApp terlebih dahulu.",
        el: kontak,
        cari: "Detail Kontak"
      });
    }
    return hasil;
  }

  function tujuiBagian(m) {
    if (m.el) {
      m.el.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(function () { try { m.el.focus(); } catch (e) {} }, 400);
      return;
    }
    var h = cariTeks(m.cari);
    if (h) h.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  var modal = null;
  var box = null;
  var chat = null;

  function buatModal() {
    modal = document.createElement("div");
    modal.id = "zu-pesan-modal";
    modal.innerHTML =
      '<div class="zm-card">' +
        '<h3>Buat Pesanan</h3>' +
        '<p class="zm-sub">Pastikan data akun Kamu dan produk yang Kamu pilih valid dan sesuai.</p>' +
        '<div class="zm-rows">' +
          '<div class="zm-row"><span>Username</span><span data-k="user"></span></div>' +
          '<div class="zm-row"><span>ID</span><span data-k="id"></span></div>' +
          '<div class="zm-row"><span>Item</span><span data-k="item"></span></div>' +
          '<div class="zm-row"><span>Product</span><span data-k="product"></span></div>' +
          '<div class="zm-row"><span>Payment</span><span data-k="payment"></span></div>' +
        '</div>' +
        '<button class="zm-ok" type="button">Pesan Sekarang!</button>' +
        '<button class="zm-no" type="button">Batalkan</button>' +
      '</div>';
    document.body.appendChild(modal);

    modal.querySelector(".zm-no").addEventListener("click", function () {
      modal.style.display = "none";
    });
    modal.addEventListener("click", function (e) {
      if (e.target === modal) modal.style.display = "none";
    });
    modal.querySelector(".zm-ok").addEventListener("click", function () {
      modal.style.display = "none";
      var pay = document.getElementById("pay");
      if (pay) pay.click();
    });
  }

  function isiModal() {
    var srv = serverId();
    modal.querySelector('[data-k="user"]').textContent = username();
    modal.querySelector('[data-k="id"]').textContent = idUser() + (srv ? " (" + srv + ")" : "");
    modal.querySelector('[data-k="item"]').textContent = itemTerpilih() + " x" + jumlahTerpilih();
    modal.querySelector('[data-k="product"]').textContent = namaGame() || "-";
    modal.querySelector('[data-k="payment"]').textContent = metode();
  }

  function buatBox() {
    box = document.createElement("div");
    box.id = "zu-pesan-box";
    box.innerHTML =
      '<div class="zp-card">' +
        '<div class="zp-empty">Belum ada item produk yang dipilih.</div>' +
        '<div class="zp-top">' +
          '<div class="zp-ico">' + ICON_GEM + '</div>' +
          '<div class="zp-txt"><div class="zp-game"></div><div class="zp-item"></div></div>' +
          '<div class="zp-side">' +
            '<div class="zp-harga"></div>' +
            '<button class="zp-tog" type="button" aria-label="Rincian">' + ICON_CHEV + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="zp-detail">' +
          '<div class="zp-r"><span>Harga satuan</span><span data-d="harga">-</span></div>' +
          '<div class="zp-r"><span>Jumlah Pembelian</span><span data-d="jumlah">-</span></div>' +
          '<div class="zp-r zp-tot"><span>Total Pembayaran</span><span data-d="total">-</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="zp-bot">' +
        '<button class="zp-btn" type="button">' + ICON_BAG + '<span>Pesan Sekarang!</span></button>' +
      '</div>';
    document.body.appendChild(box);

    chat = document.createElement("a");
    chat.className = "zp-chat";
    chat.target = "_blank";
    chat.setAttribute("aria-label", "Chat WhatsApp");
    chat.innerHTML = CS_IMG;
    box.querySelector(".zp-bot").appendChild(chat);

    box.querySelector(".zp-tog").addEventListener("click", function () {
      box.querySelector(".zp-card").classList.toggle("open");
      ukurBawah();
    });

    box.querySelector(".zp-btn").addEventListener("click", function () {
      var kurang = cekLengkap();
      if (kurang.length) {
        var m = kurang[0];
        if (window.zuToast) window.zuToast(m.pesan);
        else alert(m.pesan);
        tujuiBagian(m);
        return;
      }
      isiModal();
      modal.style.display = "flex";
    });
  }

  function updateBox() {
    var item = itemTerpilih();
    var harga = hargaTerpilih();
    var jumlah = jumlahTerpilih();
    var ada = !!item && harga > 0;

    var card = box.querySelector(".zp-card");
    var top = box.querySelector(".zp-top");
    var empty = box.querySelector(".zp-empty");
    var detail = box.querySelector(".zp-detail");

    if (!ada) {
      top.style.display = "none";
      detail.style.display = "none";
      empty.style.display = "block";
      card.classList.remove("open");
      return;
    }

    top.style.display = "flex";
    empty.style.display = "none";
    detail.style.display = "";

    box.querySelector(".zp-game").textContent = namaGame() || "-";
    box.querySelector(".zp-item").textContent = item;
    box.querySelector(".zp-harga").textContent = rp(harga * jumlah);
    box.querySelector('[data-d="harga"]').textContent = rp(harga);
    box.querySelector('[data-d="jumlah"]').textContent = String(jumlah);
    box.querySelector('[data-d="total"]').textContent = rp(harga * jumlah);
  }

  function ukurBawah() {
    if (box && box.style.display !== "none") {
      document.body.style.paddingBottom = (box.offsetHeight + 8) + "px";
    }
  }

  function ringkasan() {
    var h = cariTeks("Ringkasan Pesanan");
    var pay = document.getElementById("pay");
    if (!h || !pay) return null;
    var el = h;
    while (el && !el.contains(pay)) el = el.parentElement;
    return el;
  }

  function tick() {
    try {
      var wa = waAsli();
      var card = ringkasan();

      if (!halamanGameAktif()) {
        if (box) box.style.display = "none";
        document.body.style.paddingBottom = "";
        if (wa) wa.style.display = "";
        if (card) card.style.display = "";
        return;
      }

      if (card) card.style.display = "none";
      if (!modal) buatModal();
      if (!box) buatBox();

      box.style.display = "block";
      if (wa) {
        wa.style.display = "none";
        chat.href = wa.href;
      }
      updateBox();
      ukurBawah();
    } catch (e) {}
  }

  setInterval(tick, 700);
})();
