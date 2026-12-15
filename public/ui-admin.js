(function () {
  var sec = document.createElement("section");
  sec.id = "page-admin";
  sec.hidden = true;
  sec.innerHTML =
    '<div class="kartu" style="margin-bottom:14px"><div class="judul"><b>Akun admin</b></div>' +
    '<p class="abu" style="margin:0 0 8px">Saat ini hanya ada satu admin (Zull). Token admin disimpan aman di Cloudflare, dan tidak ditampilkan di halaman ini.</p>' +
    '<p class="abu" style="margin:0">Untuk mengganti token: buka Cloudflare → zuplay-backend → Settings → Variables and secrets → ADMIN_API_TOKEN → Edit, isi token baru, lalu Deploy. Setelah itu login ulang dengan token baru.</p></div>' +
    '<div class="kartu"><div class="judul"><b>Riwayat aktivitas</b><button class="tombol garis" id="lgSegar">Segarkan</button></div>' +
    '<div id="lgDaftar"></div></div>';
  document.querySelector(".content").appendChild(sec);

  var AKSI = { ubah_harga: "Ubah harga", ubah_margin: "Ubah margin", ubah_produk: "Ubah produk", ubah_voucher: "Ubah voucher", ubah_status_pesanan: "Ubah status pesanan", ubah_pengaturan: "Ubah pengaturan situs" };

  async function muat() {
    var j = await api("/api/admin/logs");
    if (!j.success) { $("lgDaftar").innerHTML = '<div class="kosong">' + esc(j.message || "Gagal memuat.") + "</div>"; return; }
    if (!j.data.length) { $("lgDaftar").innerHTML = '<div class="kosong">Belum ada aktivitas tercatat.</div>'; return; }
    $("lgDaftar").innerHTML = '<div class="wrap"><table><thead><tr><th>Waktu</th><th>Aktivitas</th><th>Keterangan</th></tr></thead><tbody>' +
      j.data.map(function (l) {
        return "<tr><td>" + esc(waktu(l.created_at)) + "</td><td>" + esc(AKSI[l.action] || l.action) + "</td><td>" + esc(l.details || l.resource_id || "-") + "</td></tr>";
      }).join("") + "</tbody></table></div>";
  }

  $("lgSegar").addEventListener("click", function () { muat().catch(function () {}); });

  var anchor = document.querySelector('nav a[data-page="cs"]');
  var menu = document.createElement("a");
  menu.setAttribute("data-page", "admin");
  menu.textContent = "🛡️ Manajemen Admin";
  menu.addEventListener("click", function () { ke("admin"); });
  if (anchor) anchor.after(menu);

  var keAsli = window.ke;
  window.ke = function (nama) {
    if (nama === "admin") {
      ["page-dashboard", "page-pesanan", "page-produk", "page-promo", "page-situs", "page-bayar", "page-keuangan", "page-pelanggan", "page-cs"].forEach(function (id) {
        var el = document.getElementById(id); if (el) el.hidden = true;
      });
      $("page-admin").hidden = false;
      $("judul").textContent = "Manajemen Admin";
      document.querySelectorAll("nav a[data-page]").forEach(function (a) {
        a.classList.toggle("on", a.getAttribute("data-page") === "admin");
      });
      $("side").classList.remove("buka");
      $("over").hidden = true;
      muat().catch(function () {});
      return;
    }
    $("page-admin").hidden = true;
    keAsli(nama);
  };
})();
