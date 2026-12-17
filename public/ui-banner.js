(function () {
  var BE = "https://zuplay-backend.zuplay-id.workers.dev";
  var MAKS = 900000;
  var DATA = [null, null, null];

  var css = document.createElement("style");
  css.textContent =
    ".bnr-card{background:#fff;border:1px solid #d9e3dd;border-radius:12px;padding:14px;margin:0 0 16px;color:#0b1210}" +
    ".bnr-card h4{margin:0 0 10px;font-size:15px}" +
    ".bnr-slot{border:1px dashed #b8c9bf;border-radius:10px;padding:10px;margin-bottom:10px}" +
    ".bnr-slot.isi{border-style:solid}" +
    ".bnr-slot img{width:100%;max-height:120px;object-fit:cover;border-radius:8px;background:#eef3f0;display:block;margin-bottom:8px}" +
    ".bnr-slot .lbl{font-size:13px;font-weight:700;margin-bottom:6px}" +
    ".bnr-row{display:flex;gap:8px;flex-wrap:wrap}" +
    ".bnr-row button{padding:9px 14px;border:0;border-radius:10px;font-weight:700;cursor:pointer;transition:transform .15s}" +
    ".bnr-row button:active{transform:scale(.93)}" +
    ".bnr-pilih{background:#00cc77;color:#03200f}" +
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

  function msg(t) { var m = document.getElementById("bnr-msg"); if (m) m.textContent = t; }

  function kirim(slot, gambar, pesan) {
    msg("Menyimpan...");
    fetch(BE + "/api/admin/banner", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Admin-Token": token() },
      body: JSON.stringify({ slot: slot, image: gambar })
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (j.success) { DATA[slot - 1] = gambar || null; gambar2Tampil(); msg(pesan); }
      else msg(j.message || "Gagal menyimpan.");
    }).catch(function () { msg("Gagal terhubung ke server."); });
  }

  function gambar2Tampil() {
    for (var i = 0; i < 3; i++) {
      var box = document.getElementById("bnr-slot-" + (i + 1));
      if (!box) continue;
      var ada = !!DATA[i];
      box.classList.toggle("isi", ada);
      box.querySelector("img").style.display = ada ? "block" : "none";
      box.querySelector(".lbl").textContent = "Banner " + (i + 1) + (ada ? "" : " (kosong)");
      box.querySelector(".bnr-hapus").style.display = ada ? "inline-block" : "none";
      box.querySelector(".bnr-pilih").textContent = ada ? "Ganti" : "Tambah banner";
      if (ada) box.querySelector("img").src = DATA[i];
    }
  }

  function pasang() {
    if (document.getElementById("bnr-card")) return;
    var anchor = cari("Judul banner utama");
    if (!anchor) return;
    var baris = anchor.closest("div");
    if (!baris || !baris.parentElement) return;

    var card = document.createElement("div");
    card.id = "bnr-card";
    card.className = "bnr-card";
    var isi = "<h4>🖼️ Gambar banner utama (maks. 3)</h4>";
    for (var i = 1; i <= 3; i++) {
      isi += '<div class="bnr-slot" id="bnr-slot-' + i + '"><div class="lbl"></div>' +
        '<img alt="Pratinjau banner ' + i + '" src="">' +
        '<input type="file" accept="image/jpeg,image/png,image/webp" style="display:none" class="bnr-file" data-slot="' + i + '">' +
        '<div class="bnr-row"><button class="bnr-pilih" data-slot="' + i + '"></button>' +
        '<button class="bnr-hapus" data-slot="' + i + '">Hapus</button></div></div>';
    }
    isi += '<div class="bnr-msg" id="bnr-msg"></div>';
    card.innerHTML = isi;
    baris.parentElement.insertBefore(card, baris);

    fetch(BE + "/api/banner").then(function (r) { return r.json(); }).then(function (j) {
      if (!j.success) return;
      var daftar = j.data.images || [];
      DATA = [daftar[0] || null, daftar[1] || null, daftar[2] || null];
      gambar2Tampil();
    });

    card.addEventListener("click", function (e) {
      var pilih = e.target.closest(".bnr-pilih");
      var hapus = e.target.closest(".bnr-hapus");
      if (pilih) {
        var s = pilih.getAttribute("data-slot");
        card.querySelector('.bnr-file[data-slot="' + s + '"]').click();
      }
      if (hapus) {
        var sh = Number(hapus.getAttribute("data-slot"));
        kirim(sh, "", "Banner " + sh + " dihapus.");
      }
    });

    card.addEventListener("change", function (e) {
      if (!e.target.classList.contains("bnr-file")) return;
      var f = e.target.files[0];
      if (!f) return;
      var s = Number(e.target.getAttribute("data-slot"));
      perkecil(f, 0.82, function (data) {
        if (data.length > MAKS) {
          perkecil(f, 0.6, function (data2) {
            if (data2.length > MAKS) { msg("Gambar masih terlalu besar. Pilih gambar lain."); return; }
            kirim(s, data2, "Banner " + s + " tersimpan.");
          });
          return;
        }
        kirim(s, data, "Banner " + s + " tersimpan.");
      });
      e.target.value = "";
    });

    gambar2Tampil();
  }

  var timer = null;
  new MutationObserver(function () {
    clearTimeout(timer);
    timer = setTimeout(function () { try { pasang(); } catch (e) {} }, 400);
  }).observe(document.body, { childList: true, subtree: true });
})();
