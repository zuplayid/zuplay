(function () {
  var BE = "https://zuplay-backend.zuplay-id.workers.dev";
  var timer = null;
  var last = "";

  function cariInput(pola) {
    return Array.from(document.querySelectorAll("input")).find(function (i) {
      return pola.test((i.placeholder || "") + " " + (i.getAttribute("aria-label") || ""));
    }) || null;
  }

  function tampilkan(teks) {
    var box = document.getElementById("zu-cek-nama");
    if (!box) {
      box = document.createElement("div");
      box.id = "zu-cek-nama";
      box.style.cssText = "margin-top:8px;padding:10px 12px;border-radius:10px;background:#0d2318;border:1px solid #1d4a34;color:#00f0a0;font-weight:700;font-size:14px";
      var idInput = cariInput(/user id|player id|masukkan id/i);
      if (!idInput) return;
      idInput.insertAdjacentElement("afterend", box);
    }
    box.textContent = teks;
  }

  function cek() {
    var idInput = cariInput(/user id|player id|masukkan id/i);
    if (!idInput) return;
    var zoneInput = cariInput(/server id|zone/i);
    var id = (idInput.value || "").trim();
    var zone = zoneInput ? (zoneInput.value || "").trim() : "";
    var game = ((document.getElementById("purchaseGame") || {}).textContent || "").trim();

    if (!/^\d{4,20}$/.test(id) || !game) {
      var b = document.getElementById("zu-cek-nama");
      if (b) b.textContent = "";
      last = "";
      return;
    }

    var kunci = game + "|" + id + "|" + zone;
    if (kunci === last) return;
    last = kunci;

    tampilkan("Mengecek nama...");
    fetch(BE + "/api/catalog/cek-nama?game=" + encodeURIComponent(game) + "&id=" + encodeURIComponent(id) + "&zone=" + encodeURIComponent(zone))
      .then(function (r) { return r.json(); })
      .then(function (j) {
        tampilkan(j.success ? "Nama akun: " + j.nama : (j.message || "Nama tidak ditemukan"));
      })
      .catch(function () { tampilkan("Gagal cek nama."); });
  }

  document.addEventListener("input", function (e) {
    if (e.target && e.target.tagName === "INPUT") {
      clearTimeout(timer);
      timer = setTimeout(cek, 800);
    }
  });
})();
