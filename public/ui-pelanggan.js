(function () {
  var sec = document.createElement("section");
  sec.id = "page-pelanggan";
  sec.hidden = true;
  sec.innerHTML =
    '<div class="kartu"><div class="judul"><b>Daftar pelanggan</b></div>' +
    '<div class="judul"><input id="plCari" type="search" placeholder="Cari ID pemain" style="flex:1;padding:10px;border:1px solid var(--garis);border-radius:10px"><button class="tombol" id="plCariBtn">Cari</button></div>' +
    '<p class="abu">Pelanggan dikenali dari ID pemain di setiap pesanan.</p>' +
    '<div id="plDaftar"></div></div>' +
    '<div class="kartu" id="plRiwayat" hidden style="margin-top:14px"></div>';
  document.querySelector(".content").appendChild(sec);

  async function muat() {
    var p = { limit: 100 };
    if ($("plCari").value.trim()) p.q = $("plCari").value.trim();
    var j = await api("/api/admin/customers", p);
    if (!j.success) { $("plDaftar").innerHTML = '<div class="kosong">' + esc(j.message || "Gagal memuat.") + "</div>"; return; }
    if (!j.data.length) { $("plDaftar").innerHTML = '<div class="kosong">Belum ada pelanggan.</div>'; return; }
    $("plDaftar").innerHTML = '<div class="wrap"><table><thead><tr><th>ID pemain</th><th>Server</th><th>Pesanan</th><th>Berhasil</th><th>Total belanja</th><th>Terakhir</th></tr></thead><tbody>' +
      j.data.map(function (c) {
        return "<tr data-id='" + esc(c.target_id) + "' data-server='" + esc(c.target_server || "") + "' style='cursor:pointer'><td><b>" + esc(c.target_id) + "</b></td><td>" + esc(c.target_server || "-") +
          "</td><td>" + c.pesanan + "</td><td>" + c.berhasil + "</td><td>" + rp(c.total_belanja) + "</td><td>" + esc(waktu(c.terakhir)) + "</td></tr>";
      }).join("") + "</tbody></table></div>";
  }

  async function riwayat(id, server) {
    var j = await api("/api/admin/customer", { id: id, server: server });
    var box = $("plRiwayat");
    box.hidden = false;
    if (!j.success) { box.innerHTML = '<div class="kosong">' + esc(j.message || "Gagal memuat.") + "</div>"; return; }
    box.innerHTML = "<div class='judul'><b>Riwayat ID " + esc(id) + (server ? " (" + esc(server) + ")" : "") + "</b></div>" +
      '<div class="wrap"><table><thead><tr><th>Pesanan</th><th>Produk</th><th>Total</th><th>Status</th></tr></thead><tbody>' +
      j.data.map(function (o) {
        var st = STATUS[o.status] || [o.status, "abu"];
        return "<tr><td><b>" + esc(o.order_number) + "</b><br><span class='abu'>" + esc(waktu(o.created_at)) + "</span></td><td>" + esc(o.product) +
          "</td><td>" + rp(o.grand_total) + "</td><td><span class='badge " + st[1] + "'>" + esc(st[0]) + "</span></td></tr>";
      }).join("") + "</tbody></table></div>";
  }

  $("plDaftar").addEventListener("click", function (e) {
    var tr = e.target.closest("tr[data-id]");
    if (!tr) return;
    riwayat(tr.getAttribute("data-id"), tr.getAttribute("data-server")).catch(function () {});
  });
  $("plCariBtn").addEventListener("click", function () { muat().catch(function () {}); });
  $("plCari").addEventListener("keydown", function (e) { if (e.key === "Enter") muat().catch(function () {}); });

  var lama = Array.prototype.find.call(document.querySelectorAll("nav a.soon"), function (a) {
    return a.textContent.indexOf("Pelanggan") > -1;
  });
  var baru = document.createElement("a");
  baru.setAttribute("data-page", "pelanggan");
  baru.textContent = "👥 Pelanggan";
  baru.addEventListener("click", function () { ke("pelanggan"); });
  var anchor = document.querySelector('nav a[data-page="keuangan"]');
  if (anchor) anchor.after(baru);
  if (lama) lama.remove();

  var keAsli = window.ke;
  window.ke = function (nama) {
    if (nama === "pelanggan") {
      ["page-dashboard", "page-pesanan", "page-produk", "page-promo", "page-situs", "page-bayar", "page-keuangan"].forEach(function (id) {
        var el = document.getElementById(id); if (el) el.hidden = true;
      });
      $("page-pelanggan").hidden = false;
      $("judul").textContent = "Pelanggan";
      document.querySelectorAll("nav a[data-page]").forEach(function (a) {
        a.classList.toggle("on", a.getAttribute("data-page") === "pelanggan");
      });
      $("side").classList.remove("buka");
      $("over").hidden = true;
      muat().catch(function () {});
      return;
    }
    $("page-pelanggan").hidden = true;
    keAsli(nama);
  };
})();
