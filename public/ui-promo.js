(function () {
  var st = { siap: false };

  var css = document.createElement("style");
  css.textContent = ".pr-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}" +
    ".pr-form input,.pr-form select{width:100%;padding:10px;border:1px solid var(--garis);border-radius:10px;font-size:14px;background:#fff}" +
    ".pr-form label{font-size:12px;color:var(--abu)}";
  document.head.appendChild(css);

  var sec = document.createElement("section");
  sec.id = "page-promo";
  sec.hidden = true;
  sec.innerHTML =
    '<div class="kartu" style="margin-bottom:14px"><div class="judul"><b>Buat voucher baru</b></div>' +
    '<div class="pr-form">' +
    '<div><label>Kode (huruf/angka)</label><input id="prKode" placeholder="CONTOH10"></div>' +
    '<div><label>Nama promo</label><input id="prNama" placeholder="Diskon 10%"></div>' +
    '<div><label>Jenis</label><select id="prTipe"><option value="percent">Persen (%)</option><option value="fixed">Nominal (Rp)</option></select></div>' +
    '<div><label>Nilai diskon</label><input id="prNilai" type="number" min="1"></div>' +
    '<div><label>Minimal belanja (Rp)</label><input id="prMin" type="number" min="0" value="0"></div>' +
    '<div><label>Maks. potongan (Rp, kosongkan = tanpa batas)</label><input id="prMaks" type="number" min="0"></div>' +
    '<div><label>Batas pemakaian (kosongkan = tanpa batas)</label><input id="prKuota" type="number" min="1"></div>' +
    '<div><label>Mulai (opsional, WIB)</label><input id="prMulai" type="datetime-local"></div>' +
    '<div><label>Berakhir (opsional, WIB)</label><input id="prSampai" type="datetime-local"></div>' +
    '</div><button class="tombol" id="prSimpan" style="margin-top:12px">Buat voucher</button></div>' +
    '<div class="kartu"><div class="judul"><b>Daftar voucher</b><button class="tombol garis" id="prSegar">Segarkan</button></div><div id="prDaftar"></div></div>';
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

  // Waktu WIB dari form diubah ke format UTC supaya cocok dengan perhitungan di backend
  function utc(v) { return v ? new Date(v + ":00+07:00").toISOString() : null; }

  async function muat() {
    var j = await api("/api/admin/promos");
    if (!j.success) { $("prDaftar").innerHTML = '<div class="kosong">' + esc(j.message || "Gagal memuat.") + "</div>"; return; }
    if (!j.data.length) { $("prDaftar").innerHTML = '<div class="kosong">Belum ada voucher.</div>'; return; }
    $("prDaftar").innerHTML = '<div class="wrap"><table><thead><tr><th>Kode</th><th>Nama</th><th>Diskon</th><th>Minimal</th><th>Dipakai</th><th>Status</th><th></th></tr></thead><tbody>' +
      j.data.map(function (p) {
        var d = p.discount_type === "percent"
          ? p.discount_value + "%" + (p.max_discount_amount != null ? " (maks " + rp(p.max_discount_amount) + ")" : "")
          : rp(p.discount_value);
        var pakai = p.usage_count + (p.usage_limit != null ? " / " + p.usage_limit : "");
        return "<tr><td><b>" + esc(p.code) + "</b></td><td>" + esc(p.name) + "</td><td>" + esc(d) + "</td><td>" + rp(p.min_order_amount) +
          "</td><td>" + esc(pakai) + "</td><td><span class='badge " + (p.is_active ? "hijau" : "abu") + "'>" + (p.is_active ? "Aktif" : "Nonaktif") + "</span></td>" +
          "<td><button class='tombol garis' data-kode='" + esc(p.code) + "' data-aktif='" + (p.is_active ? 1 : 0) + "' style='padding:6px 10px;font-size:12px'>" +
          (p.is_active ? "Nonaktifkan" : "Aktifkan") + "</button></td></tr>";
      }).join("") + "</tbody></table></div>";
  }

  $("prSimpan").addEventListener("click", async function () {
    var b = this;
    b.disabled = true;
    try {
      var j = await post("/api/admin/promo/create", {
        code: $("prKode").value.trim(),
        name: $("prNama").value.trim(),
        discount_type: $("prTipe").value,
        discount_value: Number($("prNilai").value),
        min_order_amount: Number($("prMin").value || 0),
        max_discount_amount: $("prMaks").value,
        usage_limit: $("prKuota").value,
        starts_at: utc($("prMulai").value),
        ends_at: utc($("prSampai").value)
      });
      toast(j.success ? "Voucher dibuat." : (j.message || "Gagal."));
      if (j.success) {
        ["prKode", "prNama", "prNilai", "prMaks", "prKuota", "prMulai", "prSampai"].forEach(function (id) { $(id).value = ""; });
        $("prMin").value = "0";
        muat();
      }
    } catch (e) {}
    b.disabled = false;
  });

  $("prDaftar").addEventListener("click", async function (e) {
    var b = e.target.closest("button[data-kode]");
    if (!b) return;
    b.disabled = true;
    try {
      var j = await post("/api/admin/promo/toggle", { code: b.getAttribute("data-kode"), active: b.getAttribute("data-aktif") === "1" ? 0 : 1 });
      toast(j.success ? "Status voucher diperbarui." : (j.message || "Gagal."));
      await muat();
    } catch (err) { b.disabled = false; }
  });

  $("prSegar").addEventListener("click", function () { muat().catch(function () {}); });

  /* Menu: ganti "Promo & Voucher" dari Segera menjadi menu aktif */
  var lama = Array.prototype.find.call(document.querySelectorAll("nav a.soon"), function (a) {
    return a.textContent.indexOf("Promo") > -1;
  });
  var baru = document.createElement("a");
  baru.setAttribute("data-page", "promo");
  baru.textContent = "🎟️ Promo & Voucher";
  baru.addEventListener("click", function () { ke("promo"); });
  var anchor = document.querySelector('nav a[data-page="produk"]');
  if (anchor) anchor.after(baru);
  if (lama) lama.remove();

  /* Navigasi: sembunyikan semua halaman tambahan saat pindah menu */
  var keAsli = window.ke;
  window.ke = function (nama) {
    var produk = document.getElementById("page-produk");
    if (produk && nama !== "produk") produk.hidden = true;
    if (nama === "promo") {
      $("page-promo").hidden = false;
      $("page-dashboard").hidden = true;
      $("page-pesanan").hidden = true;
      $("judul").textContent = "Promo & Voucher";
      document.querySelectorAll("nav a[data-page]").forEach(function (a) {
        a.classList.toggle("on", a.getAttribute("data-page") === "promo");
      });
      $("side").classList.remove("buka");
      $("over").hidden = true;
      muat().catch(function () {});
      return;
    }
    $("page-promo").hidden = true;
    keAsli(nama);
  };
})();
