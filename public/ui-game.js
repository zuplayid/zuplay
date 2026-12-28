(function () {
  var BE = "https://zuplay-backend.zuplay-id.workers.dev";

  var css = document.createElement("style");
  css.textContent =
    ".gm-card{background:#fff;border:1px solid #d9e3dd;border-radius:12px;padding:14px;margin:0 0 16px;color:#0b1210}" +
    ".gm-card h4{margin:0 0 10px;font-size:15px}" +
    ".gm-sub{font-size:13px;font-weight:700;margin:12px 0 6px;color:#0b1210}" +
    ".gm-row{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px}" +
    ".gm-row input,.gm-row select{flex:1;min-width:140px;padding:9px;border:1px solid #d9e3dd;border-radius:8px;background:#fff}" +
    ".gm-btn{padding:9px 14px;border:0;border-radius:10px;font-weight:700;cursor:pointer;transition:transform .15s}" +
    ".gm-btn:active{transform:scale(.93)}" +
    ".gm-tambah{background:#00cc77;color:#03200f}" +
    ".gm-off{background:#eef3f0;color:#b42318}" +
    ".gm-on{background:#00cc77;color:#03200f}" +
    ".gm-up{background:#eef3f0;color:#0b1210;cursor:pointer}" +
    ".gm-list{max-height:320px;overflow:auto}" +
    ".gm-item{display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #eef3f0;font-size:14px;flex-wrap:wrap}" +
    ".gm-item img{width:36px;height:36px;border-radius:8px;object-fit:cover;background:#eef3f0}" +
    ".gm-item .nm{flex:1;min-width:100px}" +
    ".gm-item .off{color:#9aa39f;text-decoration:line-through}" +
    ".gm-msg{font-size:13px;margin-top:6px;color:#6b7a72}";
  document.head.appendChild(css);

  function token() {
    if (!window.ADMIN_TOKEN) {
      window.ADMIN_TOKEN = prompt("Masukkan token admin (hanya disimpan sementara di halaman ini):") || "";
    }
    return window.ADMIN_TOKEN;
  }

  function cari(t) {
    return Array.from(document.querySelectorAll("div,span,b,p,h1,h2,h3,h4,label")).find(function (el) {
      return el.children.length === 0 && el.textContent.trim() === t;
    });
  }

  function msg(t) { var m = document.getElementById("gm-msg"); if (m) m.textContent = t; }

  function kirim(path, data) {
    return fetch(BE + path, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Admin-Token": token() },
      body: JSON.stringify(data)
    }).then(function (r) { return r.json(); });
  }

  function perkecil(file, cb) {
    var img = new Image();
    var url = URL.createObjectURL(file);
    img.onload = function () {
      var max = 256, w = img.width, h = img.height;
      if (w > max || h > max) {
        var s = Math.min(max / w, max / h);
        w = Math.round(w * s); h = Math.round(h * s);
      }
      var c = document.createElement("canvas");
      c.width = w; c.height = h;
      c.getContext("2d").drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      cb(c.toDataURL("image/png"));
    };
    img.src = url;
  }

  function perkecilBanner(file, cb) {
    var img = new Image();
    var url = URL.createObjectURL(file);
    img.onload = function () {
      var w = img.width, h = img.height;
      var maxW = 1000;
      if (w > maxW) { h = Math.round(h * maxW / w); w = maxW; }
      var c = document.createElement("canvas");
      c.width = w; c.height = h;
      c.getContext("2d").drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      var q = 0.85;
      var data = c.toDataURL("image/jpeg", q);
      while (data.length > 390000 && q > 0.4) {
        q -= 0.1;
        data = c.toDataURL("image/jpeg", q);
      }
      if (data.length > 390000) { msg("Gambar masih terlalu besar. Pilih gambar lain."); return; }
      cb(data);
    };
    img.src = url;
  }

  function simpanGambar(path, slug, data, nama) {
    msg("Menyimpan " + nama.toLowerCase() + "...");
    kirim(path, { slug: slug, image: data }).then(function (j) {
      msg(j.success ? nama + " diperbarui." : (j.message || "Gagal."));
      if (j.success) muatDaftar();
    });
  }

  function muatDaftar() {
    fetch(BE + "/api/admin/games", { headers: { "X-Admin-Token": token() } })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j.success) { msg(j.message || "Gagal memuat."); return; }
        var list = document.getElementById("gm-list");
        var pilih = document.getElementById("gm-pilih");
        if (pilih) {
          pilih.innerHTML = '<option value="">-- Pilih game --</option>' + j.data.map(function (g) {
            return '<option value="' + g.slug + '">' + g.name + "</option>";
          }).join("");
        }
        list.innerHTML = j.data.map(function (g) {
          var ikon = g.icon_url ? '<img src="' + g.icon_url + '" alt="">' : '<img alt="">';
          var aktif = Number(g.is_active) === 1;
          return '<div class="gm-item" data-slug="' + g.slug + '">' + ikon +
            '<div class="nm"><span class="' + (aktif ? "" : "off") + '">' + g.name + "</span></div>" +
            '<label class="gm-btn gm-up">Logo<input type="file" accept="image/png,image/jpeg,image/webp" style="display:none" class="gm-logo"></label>' +
            '<label class="gm-btn gm-up">Banner<input type="file" accept="image/png,image/jpeg,image/webp" style="display:none" class="gm-banner"></label>' +
            '<button class="gm-btn ' + (aktif ? "gm-off" : "gm-on") + '" data-aksi="' + (aktif ? "0" : "1") + '">' + (aktif ? "Nonaktifkan" : "Aktifkan") + "</button></div>";
        }).join("");
      })
      .catch(function () { msg("Gagal terhubung ke server."); });
  }

  function pasang() {
    if (document.getElementById("gm-card")) return;
    var anchor = cari("Judul banner utama") || cari("Teks footer") || cari("Pengumuman");
    if (!anchor) return;
    var baris = anchor.closest("div");
    if (!baris || !baris.parentElement) return;

    var card = document.createElement("div");
    card.id = "gm-card";
    card.className = "gm-card";
    card.innerHTML =
      "<h4>🎮 Kelola game</h4>" +
      '<div class="gm-sub">Tambah game baru</div>' +
      '<div class="gm-row"><input id="gm-nama" placeholder="Nama game baru (contoh: GENSHIN IMPACT)"><button class="gm-btn gm-tambah" id="gm-tambah">Tambah game</button></div>' +
      '<div class="gm-sub">Tambah produk ke game</div>' +
      '<div class="gm-row"><select id="gm-pilih"><option value="">-- Pilih game --</option></select></div>' +
      '<div class="gm-row"><input id="gm-prod" placeholder="Nama produk (contoh: 50 DIAMOND)"><input id="gm-label" placeholder="Label (contoh: Diamond)"><input id="gm-modal" type="number" inputmode="numeric" placeholder="Harga modal (Rp)"></div>' +
      '<div class="gm-row"><button class="gm-btn gm-tambah" id="gm-tambahprod">Tambah produk</button></div>' +
      '<div class="gm-sub">Daftar game</div>' +
      '<div class="gm-list" id="gm-list"></div>' +
      '<div class="gm-msg" id="gm-msg"></div>';
    baris.parentElement.insertBefore(card, baris);

    document.getElementById("gm-tambah").addEventListener("click", function () {
      var nama = document.getElementById("gm-nama").value.trim();
      if (!nama) { msg("Isi nama game dulu."); return; }
      msg("Menyimpan...");
      kirim("/api/admin/game", { name: nama }).then(function (j) {
        msg(j.success ? "Game ditambahkan." : (j.message || "Gagal."));
        if (j.success) { document.getElementById("gm-nama").value = ""; muatDaftar(); }
      });
    });

    document.getElementById("gm-tambahprod").addEventListener("click", function () {
      var slug = document.getElementById("gm-pilih").value;
      var nama = document.getElementById("gm-prod").value.trim();
      var label = document.getElementById("gm-label").value.trim();
      var modal = Number(document.getElementById("gm-modal").value);
      if (!slug) { msg("Pilih game dulu."); return; }
      if (!nama) { msg("Isi nama produk."); return; }
      if (!modal || modal <= 0) { msg("Isi harga modal."); return; }
      msg("Menyimpan produk...");
      kirim("/api/admin/product/add", { game_slug: slug, name: nama, label: label, modal: modal }).then(function (j) {
        if (j.success) {
          msg("Produk ditambahkan. Harga jual: Rp " + Number(j.data.sell_price).toLocaleString("id-ID"));
          document.getElementById("gm-prod").value = "";
          document.getElementById("gm-modal").value = "";
        } else {
          msg(j.message || "Gagal.");
        }
      });
    });

    card.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-aksi]");
      if (!btn) return;
      var item = btn.closest(".gm-item");
      var slug = item.getAttribute("data-slug");
      var aktif = btn.getAttribute("data-aksi") === "1" ? 1 : 0;
      msg("Menyimpan...");
      kirim("/api/admin/game/status", { slug: slug, is_active: aktif }).then(function (j) {
        msg(j.success ? "Status diperbarui." : (j.message || "Gagal."));
        if (j.success) muatDaftar();
      });
    });

    card.addEventListener("change", function (e) {
      var isLogo = e.target.classList.contains("gm-logo");
      var isBanner = e.target.classList.contains("gm-banner");
      if (!isLogo && !isBanner) return;
      var f = e.target.files[0];
      if (!f) return;
      var slug = e.target.closest(".gm-item").getAttribute("data-slug");
      if (isLogo) {
        perkecil(f, function (data) {
          simpanGambar("/api/admin/game/icon", slug, data, "Logo");
        });
      } else {
        perkecilBanner(f, function (data) {
          simpanGambar("/api/admin/game/banner", slug, data, "Banner");
        });
      }
      e.target.value = "";
    });

    muatDaftar();
  }

  var timer = null;
  new MutationObserver(function () {
    clearTimeout(timer);
    timer = setTimeout(function () { try { pasang(); } catch (e) {} }, 400);
  }).observe(document.body, { childList: true, subtree: true });
})();

(function () {
  var login = document.getElementById('login');
  var btn = document.getElementById('masuk');
  var token = document.getElementById('token');
  if (!login || !btn) return;

  var st = document.createElement('style');
  st.textContent = '#zu-welcome{position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:#050c09;opacity:0;pointer-events:none;transition:opacity .4s}#zu-welcome.on{opacity:1}#zu-welcome img{width:200px;transform:scale(.5);opacity:0;transition:transform .8s cubic-bezier(.2,1.4,.4,1),opacity .6s}#zu-welcome.on img{transform:scale(1);opacity:1}#zu-welcome p{color:#e8f5ee;font:600 18px system-ui,sans-serif;margin:0;opacity:0;transition:opacity .6s .4s}#zu-welcome.on p{opacity:1}#zu-welcome .bar{width:160px;height:4px;background:#15382a;border-radius:4px;overflow:hidden}#zu-welcome .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#00f0a0,#00cc77);transition:width 1.6s ease}#zu-welcome.on .bar i{width:100%}';
  document.head.appendChild(st);

  var ov = document.createElement('div');
  ov.id = 'zu-welcome';
  ov.innerHTML = '<img src="/logo.png" alt="ZuPlay"><p>Selamat datang, Zull</p><div class="bar"><i></i></div>';
  document.body.appendChild(ov);

  function sudahMasuk() {
    return login.hidden || getComputedStyle(login).display === 'none';
  }

  function mulai() {
    var n = 0;
    var t = setInterval(function () {
      n++;
      if (sudahMasuk()) {
        clearInterval(t);
        ov.classList.add('on');
        setTimeout(function () { ov.classList.remove('on'); }, 2600);
      }
      if (n > 40) clearInterval(t);
    }, 200);
  }

  btn.addEventListener('click', mulai);
  if (token) token.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') btn.click();
  });
})();

(function () {
  var sambut = document.getElementById('sambut');
  if (!sambut) return;

  function sapaBaru() {
    var j = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', hourCycle: 'h23' }).format(new Date()));
    var nama = 'Zull';
    var kata, ikon;
    if (j >= 4 && j < 11) { kata = 'Selamat pagi'; ikon = '☀️'; }
    else if (j >= 11 && j < 15) { kata = 'Selamat siang'; ikon = '🌤️'; }
    else if (j >= 15 && j < 18) { kata = 'Selamat sore'; ikon = '🌇'; }
    else { kata = 'Selamat malam'; ikon = '🌙'; }
    var h = sambut.querySelector('h2');
    if (h) h.textContent = ikon + ' ' + kata + ', ' + nama + '! Semangat hari ini 🚀';
  }

  var css = document.createElement('style');
  css.textContent = '#sambut h2{animation:zuMasuk .8s ease both}@keyframes zuMasuk{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}';
  document.head.appendChild(css);

  sapaBaru();
  setTimeout(sapaBaru, 60000);
})();

(function () {
  function lum(c) {
    var m = c.match(/[\d.]+/g);
    if (!m || m.length < 3) return 0;
    return 0.2126 * m[0] / 255 + 0.7152 * m[1] / 255 + 0.0722 * m[2] / 255;
  }
  function gelap() {
    var main = document.getElementById('main') || document.body;
    main.querySelectorAll('*').forEach(function (el) {
      var t = el.tagName;
      if (t === 'BUTTON' || t === 'INPUT' || t === 'SELECT' || t === 'TEXTAREA') return;
      var bg = getComputedStyle(el).backgroundColor;
      if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent' && lum(bg) > 0.75) {
        el.style.setProperty('background', '#0a1f16', 'important');
        el.style.setProperty('border-color', '#15382a', 'important');
        el.style.setProperty('color', '#e8f5ee', 'important');
      }
    });
    main.querySelectorAll('input,select,textarea').forEach(function (el) {
      el.style.setProperty('background', '#081a12', 'important');
      el.style.setProperty('color', '#e8f5ee', 'important');
      el.style.setProperty('border-color', '#1d4a37', 'important');
    });
  }
  gelap();
  setTimeout(gelap, 800);
  var main = document.getElementById('main');
  if (main) new MutationObserver(gelap).observe(main, { childList: true, subtree: true });
})();

(function () {
  var css = document.createElement('style');
  css.id = 'zu-rapi';
  css.textContent = [
    'button{background:#0f2e21;color:#e8f5ee;border:1px solid #1d4a37;border-radius:10px;padding:8px 14px;font-weight:600;cursor:pointer;transition:all .2s}',
    'button:hover{background:#15382a;border-color:#2ee59d;color:#fff}',
    'button.tombol,button[class*="simpan"],button[id*="simpan"]{background:linear-gradient(135deg,#00cc77,#00f0a0);color:#03200f;border:none}',
    'button.tombol:hover{filter:brightness(1.08)}',
    'a{color:#2ee59d}',
    'svg{color:#2ee59d;fill:currentColor}',
    'nav a{color:#c8d6cf}',
    'nav a.on{background:linear-gradient(90deg,#00f0a0,#00cc77);color:#03200f;font-weight:800}',
    'label,small,.abu{color:#8fb3a3}',
    'h1,h2,h3,h4{color:#e8f5ee}',
    'input,select,textarea{background:#081a12;color:#e8f5ee;border:1px solid #1d4a37;border-radius:8px;padding:8px 10px}',
    'input:focus,select:focus,textarea:focus{outline:none;border-color:#2ee59d;box-shadow:0 0 0 3px rgba(46,229,157,.15)}'
  ].join('');
  var lama = document.getElementById('zu-rapi');
  if (lama) lama.remove();
  document.head.appendChild(css);
})();
