(function () {
  var BE = "https://zuplay-backend.zuplay-id.workers.dev";
  var MAKS = 900000;

  var css = document.createElement("style");
  css.textContent =
    ".bnr-card{background:#fff;border:1px solid #d9e3dd;border-radius:12px;padding:14px;margin:0 0 16px;color:#0b1210}" +
    ".bnr-card h4{margin:0 0 8px;font-size:15px}" +
    ".bnr-prev{width:100%;max-height:180px;object-fit:cover;border-radius:10px;background:#eef3f0;display:block;margin-bottom:10px}" +
    ".bnr-row{display:flex;gap:8px;flex-wrap:wrap}" +
    ".bnr-row button{padding:10px 14px;border:0;border-radius:10px;font-weight:700;cursor:pointer;transition:transform .15s}" +
    ".bnr-row button:active{transform:scale(.93)}" +
    ".bnr-simpan{background:#00cc77;color:#03200f}" +
    ".bnr-hapus{background:#eef3f0;color:#b42318}" +
    ".bnr-msg{font-size:13px;margin-top:8px;color:#6b7a72}";
  document.head.appendChild(css);

  function cari(t) {
    return Array.from(document.querySelectorAll("div,span,b,p,label,small,h1,h2,h3,h4")).find(function (el) {
      return el.children.length === 0 && el.textContent.trim() === t;
    });
  }

  function token() {
    if (!window.ADMIN_TOKEN) {
      window.ADMIN_TOKEN = prompt("Masukkan token admin (hanya disimpan sementara di halaman ini):") || "";
    }
    return window.ADMIN_TOKEN;
  }

  function perkecil(file, kualitas, cb) {
    var img = new Image();
    var url = URL.createObjectURL(file);
    img.onload = function () {
      var w = img.width, h = img.height, max = 1200;
      if (w > max) { h = Math.round(h * max / w); w = max; }
      var c = document.createElement("canvas");
      c.width = w; c.height = h;
      c.getContext("2d").drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      cb(c.toDataURL("image/jpeg", kualitas));
    };
    img.src = url;
  }

  function kirim(gambar, pesan) {
    var msg = document.getElementById("bnr-msg");
    msg.textContent = "Menyimpan...";
    fetch(BE + "/api/admin/banner", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Admin-Token": token() },
      body: JSON.stringify({ image: gambar })
    }).then(function (r) { return r.json(); }).then(function (j) {
      msg.textContent = j.success ? pesan : (j.message || "Gagal menyimpan.");
    }).catch(function () { msg.textContent = "Gagal terhubung ke server."; });
  }

  function pasang() {
    if (document.getElementById("bnr-card")) return;
    var anchor = cari("Judul banner utama");
    if (!anchor) return;
    var baris = anchor.closest("div");
    if (!baris || !baris.parentElement) return;

    var pending = null;
    var card = document.createElement("div");
    card.id = "bnr-card";
    card.className = "bnr-card";
    card.innerHTML =
      "<h4>🖼️ Gambar banner utama</h4>" +
      '<img id="bnr-prev" class="bnr-prev" alt="Pratinjau banner" src="">' +
      '<input id="bnr-file" type="file" accept="image/jpeg,image/png,image/webp">' +
      '<div class="bnr-row" style="margin-top:10px">' +
      '<button class="bnr-simpan" id="bnr-save">Simpan gambar</button>' +
      '<button class="bnr-hapus" id="bnr-del">Hapus gambar</button></div>' +
      '<div class="bnr-msg" id="bnr-msg"></div>';
    baris.parentElement.insertBefore(card, baris);

    var prev = document.getElementById("bnr-prev");
    fetch(BE + "/api/banner").then(function (r) { return r.json(); }).then(function (j) {
      if (j.success && j.data.image) prev.src = j.data.image;
      else prev.style.display = "none";
    });

    document.getElementById("bnr-file").addEventListener("change", function (e) {
      var f = e.target.files[0];
      if (!f) return;
      perkecil(f, 0.82, function (data) {
        if (data.length > MAKS) {
          perkecil(f, 0.6, function (data2) {
            if (data2.length > MAKS) { document.getElementById("bnr-msg").textContent = "Gambar masih terlalu besar. Pilih gambar lain."; return; }
            pending = data2; prev.src = data2; prev.style.display = "block";
            document.getElementById("bnr-msg").textContent = "Klik Simpan gambar untuk memasang.";
          });
          return;
        }
        pending = data; prev.src = data; prev.style.display = "block";
        document.getElementById("bnr-msg").textContent = "Klik Simpan gambar untuk memasang.";
      });
    });

    document.getElementById("bnr-save").addEventListener("click", function () {
      if (!pending) { document.getElementById("bnr-msg").textContent = "Pilih gambar dulu."; return; }
      kirim(pending, "Gambar banner tersimpan.");
    });

    document.getElementById("bnr-del").addEventListener("click", function () {
      pending = null;
      prev.style.display = "none";
      kirim("", "Gambar banner dihapus.");
    });
  }

  var timer = null;
  new MutationObserver(function () {
    clearTimeout(timer);
    timer = setTimeout(function () { try { pasang(); } catch (e) {} }, 400);
  }).observe(document.body, { childList: true, subtree: true });
})();
