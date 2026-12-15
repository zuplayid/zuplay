(function () {
  var sec = document.createElement("section");
  sec.id = "page-bayar";
  sec.hidden = true;
  sec.innerHTML =
    '<div class="kartu"><div class="judul"><b>Riwayat pembayaran</b>' +
    '<div class="mini" id="byFilter"><button data-s="" class="on">Semua</button><button data-s="pending">Menunggu</button><button data-s="paid">Lunas</button><button data-s="failed">Gagal</button></div></div>' +
    '<div class="judul"><input id="byCari" type="search" placeholder="Cari nomor pesanan atau referensi" style="flex:1;padding:10px;border:1px solid var(--garis);border-radius:10px"><button class="tombol" id="byCariBtn">Cari</button></div>' +
    '<p class="abu" id="byInfo"></p><div id="byDaftar"></div></div>';
  document.querySelector(".content").appendChild(sec);

  var status = "";

  async function muat() {
    var p = { limit: 50 };
    if (status) p.status = status;
    if ($("byCari").value.trim()) p.q = $("byCari").value.trim();
    var j = await api("/api/admin/payments", p);
    if (!j.success) { $("byInfo").textContent = j.message || "Gagal memuat."; return; }
    $("byInfo").textContent = j.data.length + " pembayaran ditampilkan";
    if (!j.data.length) { $("byDaftar").innerHTML = '<div class="kosong">Tidak ada pembayaran yang cocok.</div>'; return; }
    $("byDaftar").innerHTML = '<div class="wrap"><table><thead><tr><th>Pesanan</th><th>Metode</th><th>Jumlah</th><th>Status</th><th>Dibayar</th></tr></thead><tbody>' +
      j.data.map(function (p) {
        var st = p.status === "paid" ? ["Lunas", "hijau"] : p.status === "pending" ? ["Menunggu", "amber"] : [p.status, "merah"];
        return "<tr><td><b>" + esc(p.order_number) + "</b><br><span class='abu'>" + esc(waktu(p.created_at)) + "</span></td><td>" + esc(p.payment_method) + "</td><td>" + rp(p.amount) +
          "</td><td><span class='badge " + st[1] + "'>" + esc(st[0]) + "</span></td><td>" + esc(p.paid_at ? waktu(p.paid_at) : "-") + "</td></tr>";
      }).join("") + "</tbody></table></div>";
  }

  $("byFilter").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-s]");
    if (!b) return;
    status = b.getAttribute("data-s");
    document.querySelectorAll("#byFilter button").forEach(function (x) { x.classList.toggle("on", x === b); });
    muat().catch(function () {});
  });
  $("byCariBtn").addEventListener("click", function () { muat().catch(function () {}); });
  $("byCari").addEventListener("keydown", function (e) { if (e.key === "Enter") muat().catch(function () {}); });

  var lama = Array.prototype.find.call(document.querySelectorAll("nav a.soon"), function (a) {
    return a.textContent.indexOf("Pembayaran") > -1;
  });
  var baru = document.createElement("a");
  baru.setAttribute("data-page", "bayar");
  baru.textContent = "💳 Pembayaran";
  baru.addEventListener("click", function () { ke("bayar"); });
  var anchor = document.querySelector('nav a[data-page="situs"]');
  if (anchor) anchor.after(baru);
  if (lama) lama.remove();

  var keAsli = window.ke;
  window.ke = function (nama) {
    if (nama === "bayar") {
      ["page-dashboard", "page-pesanan", "page-produk", "page-promo", "page-situs"].forEach(function (id) {
        var el = document.getElementById(id); if (el) el.hidden = true;
      });
      $("page-bayar").hidden = false;
      $("judul").textContent = "Pembayaran";
      document.querySelectorAll("nav a[data-page]").forEach(function (a) {
        a.classList.toggle("on", a.getAttribute("data-page") === "bayar");
      });
      $("side").classList.remove("buka");
      $("over").hidden = true;
      muat().catch(function () {});
      return;
    }
    $("page-bayar").hidden = true;
    keAsli(nama);
  };
})();
