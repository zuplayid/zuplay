(function () {
  var sec = document.createElement("section");
  sec.id = "page-sistem";
  sec.hidden = true;
  sec.innerHTML =
    '<div class="kartu"><div class="judul"><b>Status sistem</b><button class="tombol garis" id="sysCek">Cek sekarang</button></div>' +
    '<div class="grid" id="sysKotak"></div><p class="abu" id="sysWaktu"></p></div>';
  document.querySelector(".content").appendChild(sec);

  var LABEL = { backend: "Backend", database: "Database", haybi: "Koneksi HAYBI", midtrans_kunci: "Kunci Midtrans" };

  async function muat() {
    var j = await api("/api/admin/system");
    if (!j.success) { $("sysKotak").innerHTML = '<div class="kosong">' + esc(j.message || "Gagal memuat.") + "</div>"; return; }
    $("sysKotak").innerHTML = Object.keys(LABEL).map(function (k) {
      var v = String(j.data[k] || "-");
      var ok = v === "online" || v === "terhubung" || v === "terpasang";
      return '<div class="stat ' + (ok ? "hijau" : "") + '"><span>' + esc(LABEL[k]) + "</span><strong style='font-size:14px'>" + esc(v) + "</strong></div>";
    }).join("");
    $("sysWaktu").textContent = "Dicek: " + waktu(j.waktu);
  }

  $("sysCek").addEventListener("click", function () { muat().catch(function () {}); });

  var anchor = document.querySelector('nav a[data-page="admin"]');
  var menu = document.createElement("a");
  menu.setAttribute("data-page", "sistem");
  menu.textContent = "⚙️ Sistem";
  menu.addEventListener("click", function () { ke("sistem"); });
  if (anchor) anchor.after(menu);
  var lama = Array.prototype.find.call(document.querySelectorAll("nav a.soon"), function (a) {
    return a.textContent.indexOf("Sistem") > -1;
  });
  if (lama) lama.remove();

  var keAsli = window.ke;
  window.ke = function (nama) {
    if (nama === "sistem") {
      ["page-dashboard", "page-pesanan", "page-produk", "page-promo", "page-situs", "page-bayar", "page-keuangan", "page-pelanggan", "page-cs", "page-admin"].forEach(function (id) {
        var el = document.getElementById(id); if (el) el.hidden = true;
      });
      $("page-sistem").hidden = false;
      $("judul").textContent = "Sistem";
      document.querySelectorAll("nav a[data-page]").forEach(function (a) {
        a.classList.toggle("on", a.getAttribute("data-page") === "sistem");
      });
      $("side").classList.remove("buka");
      $("over").hidden = true;
      muat().catch(function () {});
      return;
    }
    $("page-sistem").hidden = true;
    keAsli(nama);
  };
})();
