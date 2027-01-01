(function () {
  var st = { offset: 0, limit: 30, total: 0, siap: false };

  var css = document.createElement("style");
  css.textContent =
    ".pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px}" +
    ".prod{background:#fff;border:1px solid var(--garis);border-radius:12px;padding:12px}" +
    ".prod.mati{opacity:.6}.prod h4{margin:0 0 2px;font-size:14px}" +
    ".prod .meta{font-size:12px;color:var(--abu)}" +
    ".prod .baris2{display:flex;gap:8px;align-items:flex-end;margin-top:10px;flex-wrap:wrap}" +
    ".prod input.hrg{width:120px;padding:9px;border:1px solid var(--garis);border-radius:8px;font-size:14px}" +
    ".prod input.mrgIn{width:100px;padding:9px;border:1px solid var(--garis);border-radius:8px;font-size:14px}" +
    ".kecil{padding:8px 12px;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;border:1px solid var(--garis);background:#fff;color:var(--hitam)}" +
    ".kecil.hijau{background:var(--hijau);border-color:var(--hijau);color:#03200f}" +
    ".kecil:disabled{opacity:.5}.lbl{font-size:11px;color:var(--abu)}.angka{font-weight:800}" +
    ".mrg{display:grid;grid-template-columns:1fr 1fr auto;gap:8px;align-items:end}" +
    ".mrg input,.pfil input,.pfil select{width:100%;padding:10px;border:1px solid var(--garis);border-radius:10px;font-size:14px;background:#fff}" +
    ".pfil{display:grid;grid-template-columns:2fr 1fr 1fr auto auto;gap:8px;align-items:end}" +
    "@media(max-width:700px){.mrg{grid-template-columns:1fr 1fr}.mrg button{grid-column:1/-1}.pfil{grid-template-columns:1fr 1fr}.pfil .penuh{grid-column:1/-1}}";
  document.head.appendChild(css);

  var sec = document.createElement("section");
  sec.id = "page-produk";
  sec.hidden = true;
  sec.innerHTML =
    '<div class="kartu" style="margin-bottom:14px"><div class="judul"><b>Margin otomatis</b></div>' +
    '<p class="abu" style="margin:0 0 10px">Dipakai untuk semua produk yang harganya belum diatur manual. Harga jual = modal + margin (atau minimal untung), dibulatkan ke atas ke Rp100. Margin per game di bawah ini menggantikan margin ini untuk game tersebut.</p>' +
    '<div class="mrg"><div><span class="lbl">Margin (%)</span><input id="mPersen" type="number" min="0" max="100" step="0.5"></div>' +
    '<div><span class="lbl">Minimal untung (Rp)</span><input id="mMin" type="number" min="0" step="50"></div>' +
    '<button class="tombol" id="mSimpan">Simpan &amp; terapkan</button></div></div>' +
    '<div class="kartu" style="margin-bottom:14px"><div class="pfil">' +
    '<div class="penuh"><span class="lbl">Cari produk</span><input id="pQ" type="search" placeholder="Nama atau kode produk"></div>' +
    '<div><span class="lbl">Game</span><select id="pGame"><option value="">Semua game</option></select></div>' +
    '<div><span class="lbl">Status</span><select id="pStatus"><option value="">Semua</option><option value="aktif">Aktif</option><option value="nonaktif">Nonaktif</option><option value="manual">Harga manual</option></select></div>' +
    '<button class="tombol" id="pCari">Cari</button><button class="tombol garis" id="pGameBtn">Kelola game</button></div></div>' +
    '<div class="kartu" id="gamePanel" style="margin-bottom:14px" hidden></div>' +
    '<p class="abu" id="pInfo"></p><div class="pgrid" id="pDaftar"></div>' +
    '<button class="tombol garis" id="pLagi" style="width:100%;margin-top:10px" hidden>Muat lebih banyak</button>';
  document.querySelector(".content").appendChild(sec);

  async function post(path, data) {
    var r = await fetch(BACKEND + path, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Admin-Token": token },
      body: JSON.stringify(data)
    });
    if (r.status === 401) { keluar("Token salah atau sudah berubah."); throw new Error("401"); }
    return r.json().catch(function () { return { success: false, message: "Respons tidak valid." }; });
  }

  function kartu(p) {
    var modal = p.buy_price, jual = p.sell_price;
    var ada = jual != null && modal != null;
    return '<div class="prod ' + (p.is_active ? "" : "mati") + '" data-code="' + esc(p.code) + '" data-modal="' + (modal == null ? "" : modal) + '">' +
      "<h4>" + esc(p.name) + "</h4>" +
      '<div class="meta">' + esc(p.game) + " · " + esc(p.code) + " " +
      (p.is_manual ? '<span class="badge biru">Manual</span> ' : "") +
      (p.is_active ? "" : '<span class="badge abu">Nonaktif</span>') + "</div>" +
      '<div class="baris2"><div><span class="lbl">Modal</span><div class="angka">' + (modal == null ? "-" : rp(modal)) + "</div></div>" +
      '<div><span class="lbl">Harga jual</span><br><input type="number" class="hrg" value="' + (jual == null ? "" : jual) + '" min="' + (modal || 0) + '" step="100"' + (ada ? "" : " disabled") + "></div>" +
      '<div><span class="lbl">Untung</span><div class="angka un" style="color:#00a862">' + (ada ? rp(jual - modal) : "-") + "</div></div></div>" +
      '<div class="baris2"><button class="kecil hijau" data-act="simpan"' + (ada ? "" : " disabled") + ">Simpan harga</button>" +
      (p.is_manual ? '<button class="kecil" data-act="auto">Pakai otomatis</button>' : "") +
      '<button class="kecil" data-act="toggle" data-aktif="' + (p.is_active ? 1 : 0) + '">' + (p.is_active ? "Nonaktifkan" : "Aktifkan") + "</button></div></div>";
  }

  async function muat(reset, jumlah) {
    if (reset) { st.offset = 0; $("pDaftar").innerHTML = ""; }
    var p = { limit: jumlah || st.limit, offset: st.offset };
    if ($("pQ").value.trim()) p.q = $("pQ").value.trim();
    if ($("pGame").value) p.game = $("pGame").value;
    if ($("pStatus").value) p.status = $("pStatus").value;
    var j = await api("/api/admin/products", p);
    if (!j.success) { $("pInfo").textContent = j.message || "Gagal memuat produk."; return; }
    st.total = j.total;
    st.offset += j.data.length;
    $("pDaftar").insertAdjacentHTML("beforeend", j.data.map(kartu).join(""));
    $("pInfo").textContent = st.total + " produk ditemukan";
    $("pLagi").hidden = st.offset >= st.total;
    if (reset && !j.data.length) $("pDaftar").innerHTML = '<div class="kosong">Tidak ada produk yang cocok.</div>';
  }

  function segarkan() {
    return muat(true, Math.min(Math.max(st.offset, st.limit), 100));
  }

  async function muatMargin() {
    var j = await api("/api/admin/margin");
    if (j.success) { $("mPersen").value = j.data.persen; $("mMin").value = j.data.min; }
  }

  async function muatGame() {
    var j = await api("/api/admin/games");
    if (!j.success) return;
    var sel = $("pGame"), cur = sel.value;
    sel.innerHTML = '<option value="">Semua game</option>' + j.data.map(function (g) {
      return '<option value="' + esc(g.slug) + '">' + esc(g.name) + " (" + g.produk + ")</option>";
    }).join("");
    sel.value = cur;
    $("gamePanel").innerHTML =
      '<div class="judul"><b>Kelola game</b><span class="abu">Kosong = pakai margin otomatis. Game nonaktif tidak tampil di website</span></div><div class="pgrid">' +
      j.data.map(function (g) {
        var mv = g.margin_persen == null ? "" : g.margin_persen;
        return '<div class="prod ' + (g.is_active ? "" : "mati") + '"><h4>' + esc(g.name) + '</h4><div class="meta">' + g.produk + ' produk</div>' +
          '<div class="baris2"><div><span class="lbl">Margin (%)</span><br><input type="number" class="mrgIn" data-minput="' + esc(g.slug) + '" value="' + mv + '" min="0" max="100" step="0.5" placeholder="otomatis"></div>' +
          '<button class="kecil hijau" data-msave="' + esc(g.slug) + '">Simpan margin</button></div>' +
          '<div class="baris2"><button class="kecil ' + (g.is_active ? "" : "hijau") + '" data-slug="' + esc(g.slug) + '" data-aktif="' + (g.is_active ? 1 : 0) + '">' +
          (g.is_active ? "Nonaktifkan" : "Aktifkan") + "</button></div></div>";
      }).join("") + "</div>";
  }

  async function muatAwal() {
    await Promise.all([muatMargin(), muatGame()]);
    await muat(true);
    st.siap = true;
  }

  $("pDaftar").addEventListener("click", async function (e) {
    var b = e.target.closest("button[data-act]");
    if (!b) return;
    var kar = b.closest(".prod"), kode = kar.getAttribute("data-code"), act = b.getAttribute("data-act");
    b.disabled = true;
    try {
      var j;
      if (act === "simpan") {
        var v = Number(kar.querySelector(".hrg").value);
        j = await post("/api/admin/price", { code: kode, sell_price: v });
        toast(j.success ? "Harga tersimpan: " + rp(v) : (j.message || "Gagal menyimpan."));
      } else if (act === "auto") {
        j = await post("/api/admin/price/reset", { code: kode });
        toast(j.success ? "Harga kembali otomatis." : (j.message || "Gagal."));
      } else {
        j = await post("/api/admin/product/toggle", { code: kode, active: b.getAttribute("data-aktif") === "1" ? 0 : 1 });
        toast(j.success ? "Status produk diperbarui." : (j.message || "Gagal."));
      }
      if (j.success) await segarkan(); else b.disabled = false;
    } catch (err) { b.disabled = false; }
  });

  $("pDaftar").addEventListener("input", function (e) {
    if (!e.target.classList.contains("hrg")) return;
    var kar = e.target.closest(".prod"), modal = Number(kar.getAttribute("data-modal")), v = Number(e.target.value);
    var el = kar.querySelector(".un");
    el.textContent = rp(v - modal);
    el.style.color = v - modal < 0 ? "#b42318" : "#00a862";
  });

  $("gamePanel").addEventListener("click", async function (e) {
    var m = e.target.closest("button[data-msave]");
    if (m) {
      var slug = m.getAttribute("data-msave");
      var inp = $("gamePanel").querySelector('input[data-minput="' + slug + '"]');
      var nilai = inp.value.trim() === "" ? null : Number(inp.value);
      m.disabled = true;
      try {
        var jm = await post("/api/admin/game/margin", { slug: slug, margin_persen: nilai });
        toast(jm.success ? (nilai == null ? "Margin game kembali otomatis." : "Margin game disimpan: " + nilai + "%") : (jm.message || "Gagal."));
        if (jm.success) { await muatGame(); await segarkan(); }
      } catch (err) {}
      m.disabled = false;
      return;
    }

    var b = e.target.closest("button[data-slug]");
    if (!b) return;
    b.disabled = true;
    try {
      var j = await post("/api/admin/game/toggle", { slug: b.getAttribute("data-slug"), active: b.getAttribute("data-aktif") === "1" ? 0 : 1 });
      toast(j.success ? "Status game diperbarui." : (j.message || "Gagal."));
      await muatGame();
      if (j.success) await segarkan();
    } catch (err) { b.disabled = false; }
  });

  $("mSimpan").addEventListener("click", async function () {
    if (!confirm("Harga semua produk yang belum diatur manual akan berubah. Lanjutkan?")) return;
    var b = this;
    b.disabled = true;
    b.textContent = "Menerapkan...";
    try {
      var j = await post("/api/admin/margin", { persen: Number($("mPersen").value), min: Number($("mMin").value) });
      toast(j.success ? "Margin disimpan dan harga diperbarui." : (j.message || "Gagal."));
      if (j.success) await segarkan();
    } catch (err) {}
    b.disabled = false;
    b.textContent = "Simpan & terapkan";
  });

  $("pCari").addEventListener("click", function () { muat(true).catch(function () {}); });
  $("pQ").addEventListener("keydown", function (e) { if (e.key === "Enter") muat(true).catch(function () {}); });
  $("pLagi").addEventListener("click", function () { muat(false).catch(function () {}); });
  $("pGameBtn").addEventListener("click", function () { $("gamePanel").hidden = !$("gamePanel").hidden; });

  /* Menu: pindahkan "Produk & Harga" dari Segera ke Utama */
  var lama = Array.prototype.find.call(document.querySelectorAll("nav a.soon"), function (a) {
    return a.textContent.indexOf("Produk") > -1;
  });
  var baru = document.createElement("a");
  baru.setAttribute("data-page", "produk");
  baru.textContent = "🏷️ Produk & Harga";
  baru.addEventListener("click", function () { ke("produk"); });
  var anchor = document.querySelector('nav a[data-page="pesanan"]');
  if (anchor) anchor.after(baru);
  if (lama) lama.remove();

  /* Sambungkan ke navigasi halaman */
  var keAsli = window.ke;
  window.ke = function (nama) {
    var produk = nama === "produk";
    sec.hidden = !produk;
    if (produk) {
      $("page-dashboard").hidden = true;
      $("page-pesanan").hidden = true;
      $("judul").textContent = "Produk & Harga";
      document.querySelectorAll("nav a[data-page]").forEach(function (a) {
        a.classList.toggle("on", a.getAttribute("data-page") === "produk");
      });
      $("side").classList.remove("buka");
      $("over").hidden = true;
      halaman = "produk";
      if (!st.siap) muatAwal().catch(function () {});
    } else {
      keAsli(nama);
    }
  };
})();
