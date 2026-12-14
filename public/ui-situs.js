(function () {
  var KOLOM = [
    ["pengumuman", "Teks pengumuman (tampil di atas website)", "textarea"],
    ["banner_judul", "Judul banner utama", "text"],
    ["banner_teks", "Teks banner utama", "textarea"],
    ["whatsapp", "Nomor WhatsApp admin (contoh 6282229275469)", "text"],
    ["footer", "Teks footer", "textarea"]
  ];

  var css = document.createElement("style");
  css.textContent =
    ".st-form{display:grid;gap:12px}" +
    ".st-form label{font-size:12px;color:var(--abu);display:block;margin-bottom:4px}" +
    ".st-form input,.st-form textarea{width:100%;padding:10px;border:1px solid var(--garis);border-radius:10px;font-size:14px;background:#fff;font-family:inherit}";
  document.head.appendChild(css);

  var sec = document.createElement("section");
  sec.id = "page-situs";
  sec.hidden = true;
  sec.innerHTML =
    '<div class="kartu"><div class="judul"><b>Tampilan Website</b><span class="abu">Perubahan langsung tampil di website setelah disimpan</span></div>' +
    '<div class="st-form" id="stForm"></div>' +
    '<p class="abu" id="stInfo" style="margin-top:10px"></p></div>';
  document.querySelector(".content").appendChild(sec);

  KOLOM.forEach(function (k) {
    var wrap = document.createElement("div");
    var tag = k[2] === "textarea" ? "textarea" : "input";
    wrap.innerHTML = '<label>' + esc(k[1]) + '</label><' + tag + ' id="st_' + k[0] + '" ' +
      (tag === "textarea" ? 'rows="3"' : 'type="text"') + '></' + tag + '>' +
      '<button class="tombol garis" data-kunci="' + k[0] + '" style="margin-top:6px">Simpan</button>';
    $("stForm").appendChild(wrap);
  });

  async function muat() {
    var r = await fetch(BACKEND + "/api/admin/site", { headers: { "X-Admin-Token": token } });
    if (r.status === 401) { keluar("Token salah atau sudah berubah."); return; }
    var j = await r.json();
    if (!j.success) { $("stInfo").textContent = j.message || "Gagal memuat."; return; }
    j.data.forEach(function (d) {
      var el = document.getElementById("st_" + d.key);
      if (el) el.value = d.value || "";
    });
  }

  $("stForm").addEventListener("click", async function (e) {
    var b = e.target.closest("button[data-kunci]");
    if (!b) return;
    var kunci = b.getAttribute("data-kunci");
    var nilai = document.getElementById("st_" + kunci).value;
    b.disabled = true;
    try {
      var r = await fetch(BACKEND + "/api/admin/site", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Admin-Token": token },
        body: JSON.stringify({ key: kunci, value: nilai })
      });
      var j = await r.json();
      toast(j.success ? "Tersimpan." : (j.message || "Gagal menyimpan."));
    } catch (err) { toast("Tidak dapat menghubungi server."); }
    b.disabled = false;
  });

  var lama = Array.prototype.find.call(document.querySelectorAll("nav a.soon"), function (a) {
    return a.textContent.indexOf("Konten") > -1;
  });
  var baru = document.createElement("a");
  baru.setAttribute("data-page", "situs");
  baru.textContent = "🖼️ Tampilan Website";
  baru.addEventListener("click", function () { ke("situs"); });
  var anchor = document.querySelector('nav a[data-page="promo"]');
  if (anchor) anchor.after(baru);
  if (lama) lama.remove();

  var keAsli = window.ke;
  window.ke = function (nama) {
    if (nama === "situs") {
      ["page-dashboard", "page-pesanan", "page-produk", "page-promo"].forEach(function (id) {
        var el = document.getElementById(id); if (el) el.hidden = true;
      });
      $("page-situs").hidden = false;
      $("judul").textContent = "Tampilan Website";
      document.querySelectorAll("nav a[data-page]").forEach(function (a) {
        a.classList.toggle("on", a.getAttribute("data-page") === "situs");
      });
      $("side").classList.remove("buka");
      $("over").hidden = true;
      muat().catch(function () {});
      return;
    }
    $("page-situs").hidden = true;
    keAsli(nama);
  };
})();
