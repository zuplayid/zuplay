(function () {
  var css = document.createElement("style");
  css.textContent =
    ".lonceng{position:relative;border:1px solid var(--garis);background:#fff;border-radius:10px;width:40px;height:40px;font-size:18px;cursor:pointer}" +
    ".lonceng .titik{position:absolute;top:-4px;right:-4px;background:#ef4444;color:#fff;font-size:10px;font-weight:800;border-radius:999px;padding:2px 6px;display:none}" +
    "#panelNotif{position:fixed;top:64px;right:16px;width:340px;max-width:92vw;max-height:70vh;overflow:auto;background:#fff;border:1px solid var(--garis);border-radius:14px;box-shadow:0 12px 30px rgba(0,0,0,.18);z-index:60;padding:12px}" +
    ".notif{border-bottom:1px solid #eef3f0;padding:8px 0}.notif b{font-size:13px}.notif p{margin:2px 0 0;font-size:12px;color:var(--abu)}.notif small{font-size:11px;color:var(--abu)}";
  document.head.appendChild(css);

  var tombol = document.createElement("button");
  tombol.className = "lonceng";
  tombol.id = "btnNotif";
  tombol.innerHTML = "🔔<span class='titik' id='titikNotif'></span>";
  var kanan = document.querySelector(".top .kanan");
  if (kanan) kanan.insertBefore(tombol, kanan.firstChild);

  var panel = document.createElement("div");
  panel.id = "panelNotif";
  panel.hidden = true;
  document.body.appendChild(panel);

  var terakhirDilihat = 0;

  function waktu(s) {
    return s ? new Date(String(s).replace(" ", "T") + "Z").toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }) : "-";
  }

  async function ambil() {
    try {
      var r = await fetch(BACKEND + "/api/admin/notifications", { headers: { "X-Admin-Token": token } });
      if (r.status === 401) return null;
      var j = await r.json();
      return j.success ? j.data : [];
    } catch (e) { return []; }
  }

  async function segarkan() {
    var data = await ambil();
    if (!data) return;
    var baru = data.filter(function (n) { return new Date(n.created_at + "Z").getTime() > terakhirDilihat; }).length;
    var titik = document.getElementById("titikNotif");
    if (panel.hidden && baru > 0) { titik.textContent = baru; titik.style.display = "inline-block"; }
    panel.innerHTML = data.length
      ? data.map(function (n) {
          return "<div class='notif'><b>" + esc(n.title) + "</b><p>" + esc(n.message) + "</p><small>" + esc(waktu(n.created_at)) + " WIB</small></div>";
        }).join("")
      : "<div class='kosong'>Belum ada notifikasi.</div>";
  }

  tombol.addEventListener("click", function () {
    panel.hidden = !panel.hidden;
    if (!panel.hidden) {
      terakhirDilihat = Date.now();
      document.getElementById("titikNotif").style.display = "none";
      segarkan();
    }
  });

  document.addEventListener("click", function (e) {
    if (!panel.hidden && e.target !== tombol && !panel.contains(e.target)) panel.hidden = true;
  });

  setInterval(function () { if (!document.hidden && token) segarkan(); }, 30000);
  setTimeout(segarkan, 3000);
})();
