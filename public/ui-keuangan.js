(function () {
  var sec = document.createElement("section");
  sec.id = "page-keuangan";
  sec.hidden = true;
  sec.innerHTML =
    '<div class="kartu"><div class="judul"><b>Laporan keuangan</b>' +
    '<div class="mini" id="kuPeriode"><button data-p="day" class="on">Harian</button><button data-p="week">Mingguan</button><button data-p="month">Bulanan</button></div></div>' +
    '<p class="abu">Hanya pesanan berhasil. Untung bersih = omzet − modal − biaya bayar.</p>' +
    '<div class="grid" id="kuRingkas"></div>' +
    '<div class="wrap" id="kuTabel"></div></div>';
  document.querySelector(".content").appendChild(sec);

  var periode = "day";

  async function muat() {
    var j = await api("/api/admin/finance", { periode: periode, jumlah: periode === "month" ? 365 : periode === "week" ? 180 : 60 });
    if (!j.success) { $("kuTabel").innerHTML = '<div class="kosong">' + esc(j.message || "Gagal memuat.") + "</div>"; return; }
    var d = j.data.rincian, tot = { omzet: 0, modal: 0, biaya: 0, untung: 0, pesanan: 0 };
    d.forEach(function (r) { tot.omzet += r.omzet; tot.modal += r.modal; tot.biaya += r.biaya_bayar; tot.untung += r.untung_bersih; tot.pesanan += r.pesanan; });
    $("kuRingkas").innerHTML =
      '<div class="stat"><span>Omzet</span><strong>' + rp(tot.omzet) + '</strong></div>' +
      '<div class="stat"><span>Modal</span><strong>' + rp(tot.modal) + '</strong></div>' +
      '<div class="stat hijau"><span>Untung bersih</span><strong>' + rp(tot.untung) + '</strong></div>' +
      '<div class="stat"><span>Pesanan berhasil</span><strong>' + tot.pesanan + '</strong></div>' +
      '<div class="stat"><span>Refund (jumlah)</span><strong>' + j.data.refund_jumlah + '</strong></div>';
    if (!d.length) { $("kuTabel").innerHTML = '<div class="kosong">Belum ada penjualan berhasil di periode ini.</div>'; return; }
    $("kuTabel").innerHTML = "<table><thead><tr><th>Periode</th><th>Pesanan</th><th>Omzet</th><th>Modal</th><th>Biaya bayar</th><th>Untung bersih</th></tr></thead><tbody>" +
      d.map(function (r) {
        return "<tr><td><b>" + esc(r.periode) + "</b></td><td>" + r.pesanan + "</td><td>" + rp(r.omzet) + "</td><td>" + rp(r.modal) +
          "</td><td>" + rp(r.biaya_bayar) + "</td><td><b style='color:#00a862'>" + rp(r.untung_bersih) + "</b></td></tr>";
      }).join("") + "</tbody></table>";
  }

  $("kuPeriode").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-p]");
    if (!b) return;
    periode = b.getAttribute("data-p");
    document.querySelectorAll("#kuPeriode button").forEach(function (x) { x.classList.toggle("on", x === b); });
    muat().catch(function () {});
  });

  var lama = Array.prototype.find.call(document.querySelectorAll("nav a.soon"), function (a) {
    return a.textContent.indexOf("Laporan") > -1;
  });
  var baru = document.createElement("a");
  baru.setAttribute("data-page", "keuangan");
  baru.textContent = "📈 Keuangan";
  baru.addEventListener("click", function () { ke("keuangan"); });
  var anchor = document.querySelector('nav a[data-page="bayar"]');
  if (anchor) anchor.after(baru);
  if (lama) lama.remove();

  var keAsli = window.ke;
  window.ke = function (nama) {
    if (nama === "keuangan") {
      ["page-dashboard", "page-pesanan", "page-produk", "page-promo", "page-situs", "page-bayar"].forEach(function (id) {
        var el = document.getElementById(id); if (el) el.hidden = true;
      });
      $("page-keuangan").hidden = false;
      $("judul").textContent = "Keuangan";
      document.querySelectorAll("nav a[data-page]").forEach(function (a) {
        a.classList.toggle("on", a.getAttribute("data-page") === "keuangan");
      });
      $("side").classList.remove("buka");
      $("over").hidden = true;
      muat().catch(function () {});
      return;
    }
    $("page-keuangan").hidden = true;
    keAsli(nama);
  };
})();
