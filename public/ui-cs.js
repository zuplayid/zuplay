(function () {
  var LABEL = { open: ["Baru", "biru"], pending: ["Diproses", "amber"], resolved: ["Selesai", "hijau"], closed: ["Ditutup", "abu"] };

  var sec = document.createElement("section");
  sec.id = "page-cs";
  sec.hidden = true;
  sec.innerHTML =
    '<div class="kartu"><div class="judul"><b>Customer Service</b>' +
    '<div class="mini" id="csFilter"><button data-s="" class="on">Semua</button><button data-s="open">Baru</button><button data-s="pending">Diproses</button><button data-s="resolved">Selesai</button></div></div>' +
    '<p class="abu">Pertanyaan yang dikirim pelanggan dari website.</p><div id="csDaftar"></div></div>';
  document.querySelector(".content").appendChild(sec);

  var status = "";

  async function muat() {
    var p = {};
    if (status) p.status = status;
    var j = await api("/api/admin/tickets", p);
    if (!j.success) { $("csDaftar").innerHTML = '<div class="kosong">' + esc(j.message || "Gagal memuat.") + "</div>"; return; }
    if (!j.data.length) { $("csDaftar").innerHTML = '<div class="kosong">Belum ada pertanyaan.</div>'; return; }
    $("csDaftar").innerHTML = j.data.map(function (t) {
      var st = LABEL[t.status] || [t.status, "abu"];
      return '<div class="pesanan"><div class="atas"><b>' + esc(t.subject) + '</b><span class="badge ' + st[1] + '">' + esc(st[0]) + "</span></div>" +
        '<div class="produk">' + esc(t.message) + "</div>" +
        '<div class="abu">' + (t.order_number ? "Pesanan: " + esc(t.order_number) + " · " : "") + esc(waktu(t.created_at)) + " WIB</div>" +
        '<div class="baris2" style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">' +
        '<button class="kecil" data-id="' + esc(t.id) + '" data-to="pending">Diproses</button>' +
        '<button class="kecil hijau" data-id="' + esc(t.id) + '" data-to="resolved">Selesai</button>' +
        '<button class="kecil" data-id="' + esc(t.id) + '" data-to="closed">Tutup</button></div></div>';
    }).join("");
  }

  $("csFilter").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-s]");
    if (!b) return;
    status = b.getAttribute("data-s");
    document.querySelectorAll("#csFilter button").forEach(function (x) { x.classList.toggle("on", x === b); });
    muat().catch(function () {});
  });

  $("csDaftar").addEventListener("click", async function (e) {
    var b = e.target.closest("button[data-to]");
    if (!b) return;
    b.disabled = true;
    try {
      var j = await post("/api/admin/ticket/status", { id: b.getAttribute("data-id"), status: b.getAttribute("data-to") });
      toast(j.success ? "Status keluhan diperbarui." : (j.message || "Gagal."));
      if (j.success) await muat();
    } catch (err) { b.disabled = false; }
  });

  var lama = Array.prototype.find.call(document.querySelectorAll("nav a.soon"), function (a) {
    return a.textContent.indexOf("Customer") > -1;
  });
  var baru = document.createElement("a");
  baru.setAttribute("data-page", "cs");
  baru.textContent = "💬 Customer Service";
  baru.addEventListener("click", function () { ke("cs"); });
  var anchor = document.querySelector('nav a[data-page="pelanggan"]');
  if (anchor) anchor.after(baru);
  if (lama) lama.remove();

  var keAsli = window.ke;
  window.ke = function (nama) {
    if (nama === "cs") {
      ["page-dashboard", "page-pesanan", "page-produk", "page-promo", "page-situs", "page-bayar", "page-keuangan", "page-pelanggan"].forEach(function (id) {
        var el = document.getElementById(id); if (el) el.hidden = true;
      });
      $("page-cs").hidden = false;
      $("judul").textContent = "Customer Service";
      document.querySelectorAll("nav a[data-page]").forEach(function (a) {
        a.classList.toggle("on", a.getAttribute("data-page") === "cs");
      });
      $("side").classList.remove("buka");
      $("over").hidden = true;
      muat().catch(function () {});
      return;
    }
    $("page-cs").hidden = true;
    keAsli(nama);
  };
})();
