(function () {
  if (window.__zuPesan) return;
  window.__zuPesan = true;

  var css = document.createElement("style");
  css.textContent =
    "#zu-pesan-box{position:fixed;left:0;right:0;bottom:0;z-index:50;background:#000;padding:8px 12px 12px;box-sizing:border-box;display:none}" +
    "#zu-pesan-box .zp-inner{border:1px dashed #3a4a42;border-radius:14px;padding:12px 14px;background:transparent;color:#e8f5ee}" +
    "#zu-pesan-box .zp-top{display:flex;align-items:center;gap:10px}" +
    "#zu-pesan-box .zp-ico{width:40px;height:40px;border-radius:10px;background:#0d2318;display:flex;align-items:center;justify-content:center;flex:0 0 auto}" +
    "#zu-pesan-box .zp-txt{flex:1;min-width:0}" +
    "#zu-pesan-box .zp-game{font-size:15px;font-weight:700;line-height:1.2}" +
    "#zu-pesan-box .zp-item{font-size:12px;color:#9bb8a8;margin-top:2px;line-height:1.3;word-break:break-word}" +
    "#zu-pesan-box .zp-harga{font-size:14px;font-weight:800;color:#00f0a0;white-space:nowrap;align-self:flex-start}" +
    "#zu-pesan-box .zp-bot{display:flex;align-items:center;gap:8px;margin-top:10px}" +
    "#zu-pesan-box .zp-btn{flex:1;padding:12px;border:0;border-radius:10px;background:#facc15;color:#000;font-size:15px;font-weight:800;cursor:pointer}" +
    "#zu-pesan-box .zp-btn:active{transform:scale(.97)}" +
    "#zu-pesan-box .zp-chat{width:56px;height:56px;flex:0 0 auto;border-radius:50%;background:#fff;border:3px solid #facc15;display:flex;align-items:center;justify-content:center;font-size:26px;text-decoration:none;box-shadow:0 6px 16px rgba(0,0,0,.4)}" +
    "#zu-pesan-modal{display:none;position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.75);align-items:center;justify-content:center;padding:20px;box-sizing:border-box}" +
    "#zu-pesan-modal .zm-card{width:100%;max-width:420px;background:#2e2b3d;border-radius:18px;padding:24px 18px;color:#fff;box-sizing:border-box}" +
    "#zu-pesan-modal h3{margin:0 0 6px;text-align:center;font-size:22px}" +
    "#zu-pesan-modal .zm-sub{margin:0 0 16px;text-align:center;font-size:14px;color:#cfcbe0}" +
    "#zu-pesan-modal .zm-rows{background:#1f1d2b;border-radius:14px;padding:6px 16px;margin-bottom:16px}" +
    "#zu-pesan-modal .zm-row{display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px solid #2e2b3d;font-size:15px}" +
    "#zu-pesan-modal .zm-row:last-child{border-bottom:0}" +
    "#zu-pesan-modal .zm-row span:last-child{text-align:right;font-weight:700}" +
    "#zu-pesan-modal .zm-ok{width:100%;padding:14px;border:0;border-radius:12px;background:#facc15;color:#000;font-size:16px;font-weight:800;cursor:pointer;margin-bottom:10px}" +
    "#zu-pesan-modal .zm-no{width:100%;padding:14px;border:0;border-radius:12px;background:#000;color:#fff;font-size:16px;font-weight:800;cursor:pointer}";
  document.head.appendChild(css);

  var DIAMOND_SVG =
    '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#38bdf8" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">' +
    '<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M9 3l3 6 3-6M12 9v12"/></svg>';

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
    return typeof zuCurrentPrice !== "undefined" ? zuCurrentPrice : 0;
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
    modal.querySelector('[data-k="item"]').textContent = itemTerpilih();
    modal.querySelector('[data-k="product"]').textContent = namaGame() || "-";
    modal.querySelector('[data-k="payment"]').textContent = metode();
  }

  function buatBox() {
    box = document.createElement("div");
    box.id = "zu-pesan-box";
    box.innerHTML =
      '<div class="zp-inner">' +
        '<div class="zp-top">' +
          '<div class="zp-ico">' + DIAMOND_SVG + '</div>' +
          '<div class="zp-txt"><div class="zp-game"></div><div class="zp-item"></div></div>' +
          '<div class="zp-harga"></div>' +
        '</div>' +
        '<div class="zp-bot">' +
          '<button class="zp-btn" type="button">Pesan Sekarang!</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(box);

    chat = document.createElement("a");
    chat.className = "zp-chat";
    chat.target = "_blank";
    chat.setAttribute("aria-label", "Chat WhatsApp");
    chat.textContent = "🎧";
    box.querySelector(".zp-bot").appendChild(chat);

    box.querySelector(".zp-btn").addEventListener("click", function () {
      if (!idUser()) { alert("Isi ID / User terlebih dahulu."); return; }
      if (!itemTerpilih()) { alert("Pilih nominal terlebih dahulu."); return; }
      isiModal();
      modal.style.display = "flex";
    });
  }

  function updateBox() {
    var item = itemTerpilih();
    var harga = hargaTerpilih();
    box.querySelector(".zp-game").textContent = namaGame() || "-";
    box.querySelector(".zp-harga").textContent = item && harga ? rp(harga) : "";
    box.querySelector(".zp-item").textContent = item || "Belum ada item produk yang dipilih.";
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
      document.body.style.paddingBottom = "130px";
      if (wa) {
        wa.style.display = "none";
        chat.href = wa.href;
      }
      updateBox();
    } catch (e) {}
  }

  setInterval(tick, 700);
})();
