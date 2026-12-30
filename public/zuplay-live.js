(function () {
  var BACKEND = "https://zuplay-backend.zuplay-id.workers.dev";
  var ALIAS = { genshinimpact: "genshin" };
  var METHODS = { qris: 1, dana: 1, gopay: 1, ovo: 1, shopeepay: 1 };
  var LABELS = {
    pending: "Menunggu pembayaran",
    awaiting_payment: "Menunggu pembayaran",
    paid: "Pembayaran diterima",
    processing: "Diproses",
    success: "Berhasil",
    failed: "Gagal",
    cancelled: "Dibatalkan",
    expired: "Kedaluwarsa",
    refunded: "Dikembalikan"
  };

  var live = {};
  var slugs = null;
  var busy = false;
  var qrTimer = null;

  var noteEl = document.querySelector(".zu-purchase-note");
  var NOTE_DEFAULT = noteEl ? noteEl.textContent : "";

  function norm(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  function safe(v) {
    return String(v == null ? "-" : v).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function setNote(text) {
    var el = document.querySelector(".zu-purchase-note");
    if (el) el.textContent = text;
  }

  function fmtWaktu(s) {
    if (!s) return "-";
    var t = String(s).replace(" ", "T");
    if (!/(Z|[+-]\d{2}:?\d{2})$/.test(t)) t += "Z";
    var d = new Date(t);
    return isNaN(d.getTime()) ? "-" : d.toLocaleString("id-ID");
  }

  function isOperator(game) {
    return typeof zuOperatorData !== "undefined" && !!zuOperatorData[game];
  }

  function waitOperators() {
    return new Promise(function (resolve) {
      var tries = 0;
      (function check() {
        if (window.zuOperatorReady || tries > 50) return resolve(window.zuOperatorReady);
        tries++;
        setTimeout(check, 200);
      })();
    });
  }

  function getItems(game) {
    if (isOperator(game)) return (window.zuOperatorItems || {})[game] || null;
    return live[game] || null;
  }

  async function loadGames() {
    var r = await fetch(BACKEND + "/api/catalog/games");
    var j = await r.json();
    slugs = {};
    if (j.success) {
      j.data.forEach(function (g) {
        slugs[norm(g.name)] = g.slug;
      });
    }
  }

  var origRender = window.renderPurchase;

  async function loadLive(game) {
    try {
      if (isOperator(game)) {
        await waitOperators();
        if (zuCurrentGame !== game) return;
        var items = getItems(game);
        if (!items || !items.length) {
          setNote("Produk ini belum tersedia untuk dibeli.");
          return;
        }
        setNote(NOTE_DEFAULT);
        busy = true;
        origRender(game);
        busy = false;
        return;
      }

      if (!slugs) await loadGames();

      var slug = slugs[ALIAS[norm(game)] || norm(game)];

      if (!slug) {
        live[game] = null;
      } else if (live[game] === undefined) {
        var r = await fetch(
          BACKEND + "/api/catalog/products?game=" + encodeURIComponent(slug)
        );
        var j = await r.json();
        live[game] =
          j.success && j.data.length
            ? j.data.map(function (p) {
                return { code: p.code, name: p.name, price: Number(p.sell_price) };
              })
            : null;
      }

      if (zuCurrentGame !== game) return;

      if (!live[game]) {
        setNote("Produk ini belum tersedia untuk dibeli.");
        return;
      }

      setNote(NOTE_DEFAULT);
      zuGameData[game].packs = live[game].map(function (p) {
        return [p.name, p.price];
      });

      busy = true;
      origRender(game);
      busy = false;
    } catch (e) {
      busy = false;
      console.error("ZuPlay live:", e);
    }
  }

  window.renderPurchase = function (game) {
    origRender(game);
    if (!busy) loadLive(game);
  };

  function tutupQris() {
    if (qrTimer) {
      clearInterval(qrTimer);
      qrTimer = null;
    }
    var old = document.getElementById("zu-qris-box");
    if (old) old.remove();
  }

  // Animasi perayaan: diamond, kertas, dan bintang meletup dari tengah layar
  function pestaAnimasi() {
    var wrap = document.createElement("div");
    wrap.style.cssText =
      "position:fixed;left:50%;top:50%;width:0;height:0;z-index:99999;pointer-events:none";
    document.body.appendChild(wrap);

    var DIAMOND =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.2" stroke-linejoin="round"><path d="M6 4h12l4 5-10 11L2 9z"/></svg>';
    var STAR =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="#facc15"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z"/></svg>';
    var COLORS = ["#00cc77", "#facc15", "#38bdf8", "#f472b6", "#ffffff", "#a78bfa"];

    var total = 120;
    for (var i = 0; i < total; i++) {
      var kind = i % 3;
      var el = document.createElement("div");
      el.style.cssText = "position:absolute;left:-8px;top:-8px;line-height:0";

      if (kind === 0) {
        el.innerHTML = DIAMOND;
      } else if (kind === 1) {
        el.style.width = "8px";
        el.style.height = "12px";
        el.style.left = "-4px";
        el.style.top = "-6px";
        el.style.borderRadius = "2px";
        el.style.background = COLORS[Math.floor(Math.random() * COLORS.length)];
      } else {
        el.innerHTML = STAR;
      }

      wrap.appendChild(el);

      var angle = Math.random() * Math.PI * 2;
      var dist = 130 + Math.random() * 260;
      var dx = Math.cos(angle) * dist;
      var dy = Math.sin(angle) * dist - 80;
      var rot = (Math.random() - 0.5) * 900;

      el.animate(
        [
          { transform: "translate(0,0) rotate(0deg) scale(0.2)", opacity: 1 },
          { transform: "translate(" + dx + "px," + dy + "px) rotate(" + rot / 2 + "deg) scale(1)", opacity: 1, offset: 0.5 },
          { transform: "translate(" + dx * 1.1 + "px," + (dy + 260) + "px) rotate(" + rot + "deg) scale(0.9)", opacity: 0 }
        ],
        {
          duration: 2600 + Math.random() * 1200,
          delay: Math.random() * 400,
          easing: "cubic-bezier(.2,.7,.3,1)",
          fill: "forwards"
        }
      );
    }

    setTimeout(function () {
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
    }, 4600);
  }

  // Halaman sukses: menggantikan isi kotak setelah pembayaran diterima
  function tampilSukses(data) {
    var box = document.getElementById("zu-qris-box");
    if (!box || !box.firstElementChild) return;

    var parts = String(data.product || "-").split(" - ");
    var game = parts[0] || "-";
    var nominal = parts.slice(1).join(" - ") || "-";
    var waktu = fmtWaktu(data.completed_at || data.created_at || new Date().toISOString());

    function baris(label, value) {
      return (
        '<div style="display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid #1d4a34;font-size:13px">' +
          '<span style="color:#9bb8a8">' + label + '</span>' +
          '<strong style="color:#e8f5ee;text-align:right">' + safe(value) + '</strong>' +
        '</div>'
      );
    }

    box.firstElementChild.innerHTML =
      '<div style="text-align:center;padding:6px 0">' +
        '<div style="width:72px;height:72px;margin:0 auto 12px;border-radius:50%;background:#00cc77;display:flex;align-items:center;justify-content:center;box-shadow:0 0 24px rgba(0,204,119,.45)">' +
          '<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#03200f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>' +
        '</div>' +
        '<div style="font-size:20px;font-weight:800;color:#00f0a0">Pembayaran Berhasil!</div>' +
        '<div style="font-size:13px;color:#9bb8a8;margin:6px 0 14px">Top Up Anda telah berhasil diproses.</div>' +
        '<div style="background:#081a12;border:1px solid #1d4a34;border-radius:12px;padding:4px 14px;text-align:left">' +
          baris("Game", game) +
          baris("Nominal", nominal) +
          baris("Metode Pembayaran", "QRIS") +
          baris("Waktu Pembayaran", waktu) +
          baris("No. Pesanan", data.order_number || "-") +
        '</div>' +
        '<button id="zu-sukses-home" type="button" style="width:100%;height:44px;margin-top:16px;border:0;border-radius:12px;background:#00cc77;color:#03200f;font-size:15px;font-weight:800;cursor:pointer">Kembali ke Beranda</button>' +
      '</div>';

    var inner = box.firstElementChild;
    if (inner.animate) {
      inner.animate(
        [
          { transform: "scale(0.7)", opacity: 0 },
          { transform: "scale(1.04)", opacity: 1, offset: 0.7 },
          { transform: "scale(1)", opacity: 1 }
        ],
        { duration: 500, easing: "cubic-bezier(.2,.8,.3,1)" }
      );
    }

    pestaAnimasi();

    var homeBtn = document.getElementById("zu-sukses-home");
    if (homeBtn) {
      homeBtn.addEventListener("click", function () {
        tutupQris();
        window.location.href = "/";
      });
    }
  }

  function tampilQris(d) {
    tutupQris();

    var box = document.createElement("div");
    box.id = "zu-qris-box";
    box.style.cssText =
      "position:fixed;inset:0;z-index:99998;background:rgba(0,0,0,.75);" +
      "display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;" +
      "font-family:'Plus Jakarta Sans',system-ui,sans-serif";

    box.innerHTML =
      '<div style="width:100%;max-width:340px;background:#0d2318;border:1px solid #1d4a34;border-radius:16px;padding:18px;box-sizing:border-box;color:#e8f5ee;text-align:center">' +
        '<div style="font-size:16px;font-weight:800;margin-bottom:4px">Scan QRIS untuk bayar</div>' +
        '<div style="font-size:12px;color:#9bb8a8;margin-bottom:12px">No. pesanan: ' + safe(d.order_number) + '</div>' +
        '<div id="zu-qris-img" style="width:220px;height:220px;max-width:100%;margin:0 auto;background:#fff;border-radius:12px;padding:8px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;color:#555;font-size:12px">Memuat QR...</div>' +
        '<div style="font-size:13px;color:#9bb8a8;margin-top:12px">Total yang harus dibayar</div>' +
        '<div style="font-size:22px;font-weight:800;color:#00f0a0;margin-bottom:10px">' + safe(rupiah(d.total)) + '</div>' +
        '<div id="zu-qris-status" style="font-size:13px;color:#e8f5ee;margin-bottom:12px">Menunggu pembayaran...</div>' +
        '<div style="font-size:11px;color:#9bb8a8;margin-bottom:12px">Bayar sesuai nominal. Halaman ini akan memberi tahu saat pembayaran diterima.</div>' +
        '<button id="zu-qris-close" type="button" style="width:100%;height:40px;border:0;border-radius:10px;background:#00cc77;color:#03200f;font-size:14px;font-weight:800;cursor:pointer">Tutup</button>' +
      '</div>';

    document.body.appendChild(box);
    document.getElementById("zu-qris-close").addEventListener("click", tutupQris);

    var imgEl = document.getElementById("zu-qris-img");

    function tampilGagal() {
      imgEl.innerHTML = "";
      imgEl.style.color = "#555";
      imgEl.appendChild(document.createTextNode("QR tidak bisa ditampilkan. "));
      if (d.payment_url) {
        var a = document.createElement("a");
        a.href = d.payment_url;
        a.target = "_blank";
        a.textContent = "Buka halaman pembayaran";
        a.style.color = "#00cc77";
        imgEl.appendChild(a);
      }
    }

    if (d.qr_string) {
      var img = document.createElement("img");
      img.alt = "QRIS";
      img.referrerPolicy = "no-referrer";
      img.style.cssText = "width:100%;height:100%;display:block";
      img.addEventListener("error", tampilGagal);
      img.src =
        "https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=0&data=" +
        encodeURIComponent(d.qr_string);
      imgEl.innerHTML = "";
      imgEl.appendChild(img);
    } else {
      tampilGagal();
    }

    var statusEl = document.getElementById("zu-qris-status");

    qrTimer = setInterval(async function () {
      try {
        var r = await fetch(
          BACKEND + "/api/orders/status?order_number=" + encodeURIComponent(d.order_number)
        );
        var j = await r.json();
        if (!j.success || !j.data) return;

        var st = j.data.status;

        if (["paid", "processing", "success"].indexOf(st) !== -1) {
          clearInterval(qrTimer);
          qrTimer = null;
          tampilSukses(j.data);
          return;
        }

        if (["failed", "cancelled", "expired", "refunded"].indexOf(st) !== -1) {
          clearInterval(qrTimer);
          qrTimer = null;
          if (statusEl) statusEl.textContent = LABELS[st] || st;
          return;
        }

        if (statusEl) statusEl.textContent = LABELS[st] || st;
      } catch (e) {}
    }, 5000);
  }

  // Tombol Bayar Sekarang
  var oldPay = document.getElementById("pay");
  var pay = oldPay.cloneNode(true);
  oldPay.parentNode.replaceChild(pay, oldPay);

  pay.addEventListener("click", async function () {
    var list = getItems(zuCurrentGame);
    if (!list) {
      alert("Produk ini belum tersedia untuk dibeli.");
      return;
    }

    var product =
      list.find(function (p) {
        return p.name === zuCurrentPack && p.price === zuCurrentPrice;
      }) ||
      list.find(function (p) {
        return p.name === zuCurrentPack;
      });

    if (!product) {
      alert("Pilih nominal terlebih dahulu.");
      return;
    }

    var userEl = document.getElementById("purchaseUserId");
    var serverEl = document.getElementById("purchaseServer");
    var userId = userEl.value.trim();
    var server = serverEl ? serverEl.value.trim() : "";

    if (!userId) {
      userEl.focus();
      alert("Isi ID / User terlebih dahulu.");
      return;
    }

    var method = String(zuCurrentMethod || "").toLowerCase();
    if (!METHODS[method]) method = "qris";

    var promoEl = document.getElementById("zuPromo");
    var promo = promoEl ? promoEl.value.trim() : "";

    var label = pay.textContent;
    pay.disabled = true;
    pay.textContent = "Memproses...";

    try {
      var res = await fetch(BACKEND + "/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_code: product.code,
          target_id: userId,
          target_server: server,
          payment_method: method,
          promo_code: promo
        })
      });
      var j = await res.json();

      if (!j.success) {
        alert(j.message || "Gagal membuat pesanan.");
      } else {
        var d = j.data;
        try { localStorage.setItem("zuplay_last_order", d.order_number); } catch (e) {}

        if (d.qr_string || d.payment_url) {
          tampilQris(d);
          return;
        }

        var idInput = document.getElementById("zuTransactionId");
        if (idInput) idInput.value = d.order_number;
        alert(
          "Pesanan dibuat.\n" +
            "Nomor pesanan: " + d.order_number + "\n" +
            "Total: " + rupiah(d.total) + "\n\n" +
            "Pembayaran online belum aktif. Simpan nomor pesanan ini untuk cek status di menu Cek Transaksi."
        );
      }
    } catch (e) {
      alert("Tidak dapat menghubungi server. Coba lagi.");
    } finally {
      pay.disabled = false;
      pay.textContent = label;
    }
  });

  // Cek Transaksi
  var oldForm = document.getElementById("zuTransactionForm");
  var form = oldForm.cloneNode(true);
  oldForm.parentNode.replaceChild(form, oldForm);

  function row(label, value) {
    return (
      '<div class="zu-tx-row"><span>' + safe(label) + "</span><strong>" +
      safe(value) + "</strong></div>"
    );
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    var id = document.getElementById("zuTransactionId").value.trim();
    var result = document.getElementById("zuTransactionResult");
    result.hidden = false;
    result.innerHTML = '<p style="margin:0">Memeriksa pesanan...</p>';

    try {
      var r = await fetch(
        BACKEND + "/api/orders/status?order_number=" + encodeURIComponent(id)
      );
      var j = await r.json();

      if (!j.success) {
        result.innerHTML =
          '<h3>Transaksi tidak ditemukan</h3><p style="color:#a3bdb0;margin:0">Periksa kembali ID transaksi yang kamu masukkan.</p>';
        return;
      }

      var d = j.data;
      var date = fmtWaktu(d.created_at);

      result.innerHTML =
        "<h3>Detail Transaksi</h3>" +
        row("ID Transaksi", d.order_number) +
        row("Produk", d.product) +
        row("Total", rupiah(d.grand_total)) +
        row("Status", LABELS[d.status] || d.status) +
        row("Dibuat", date);
    } catch (err) {
      result.innerHTML =
        '<p style="color:#a3bdb0;margin:0">Tidak dapat menghubungi server. Coba lagi.</p>';
    }
  });

  loadLive(zuCurrentGame);

  // Pengumuman, WhatsApp, banner, footer dari backend
  fetch(BACKEND + "/api/site").then(function (r) { return r.json(); }).then(function (j) {
    var d = j.data || {};

    if (d.pengumuman) {
      var b = document.createElement("div");
      b.style.cssText = "background:#00cc77;color:#03200f;text-align:center;padding:8px 12px;font-size:14px;font-weight:700";
      b.textContent = d.pengumuman;
      document.body.insertBefore(b, document.body.firstChild);
    }

    if (d.whatsapp) {
      var a = document.createElement("a");
      a.href = "https://wa.me/" + d.whatsapp;
      a.target = "_blank";
      a.textContent = "💬";
      a.setAttribute("aria-label", "Chat WhatsApp");
      a.style.cssText = "position:fixed;right:16px;bottom:16px;background:#00cc77;color:#03200f;width:56px;height:56px;display:flex;align-items:center;justify-content:center;font-size:26px;padding:0;border-radius:50%;font-weight:800;text-decoration:none;z-index:40;box-shadow:0 8px 20px rgba(0,0,0,.3)";
      document.body.appendChild(a);
    }

    if (d.banner_judul || d.banner_teks) {
      var box = document.createElement("div");
      box.style.cssText = "position:fixed;left:16px;bottom:24px;max-width:70vw;z-index:30;text-align:left;pointer-events:none;color:#fff;text-shadow:0 2px 8px rgba(0,0,0,.6)";
      box.innerHTML =
        (d.banner_judul ? "<div style='font-size:20px;font-weight:800'>" + String(d.banner_judul).replace(/</g, "&lt;") + "</div>" : "") +
        (d.banner_teks ? "<div style='font-size:14px;margin-top:4px'>" + String(d.banner_teks).replace(/</g, "&lt;") + "</div>" : "");
      document.body.appendChild(box);
    }

    if (d.footer) {
      var f = document.createElement("div");
      f.style.cssText = "text-align:center;padding:16px;font-size:13px;color:#8fb8a2;border-top:1px solid #1d4a34;margin-top:20px";
      f.textContent = d.footer;
      document.body.appendChild(f);
    }
  }).catch(function () {});

  // Script tambahan
  var zuPulsaScript = document.createElement("script");
  zuPulsaScript.src = "/ui-pulsa.js";
  document.body.appendChild(zuPulsaScript);

  var zuBannerScript = document.createElement("script");
  zuBannerScript.src = "/ui-banner-web.js";
  document.body.appendChild(zuBannerScript);

  var zuMicro = document.createElement("style");
  zuMicro.textContent = "button,a[class],.tombol,.kecil,.plx-card,.plx-tabs button{transition:transform .15s cubic-bezier(.34,1.56,.64,1),filter .15s ease}button:active,a[class]:active,.tombol:active,.kecil:active,.plx-tabs button:active{transform:scale(.93);filter:brightness(.92)}";
  document.head.appendChild(zuMicro);

  // Kolom kode voucher
  var zuPromoBox = document.createElement("div");
  zuPromoBox.style.cssText = "margin:10px 0";
  zuPromoBox.innerHTML = '<input id="zuPromo" placeholder="Kode voucher (opsional)" style="width:100%;padding:10px;border-radius:8px;border:1px solid #2a5a42;background:#0d2318;color:#e8f5ee;box-sizing:border-box">';
  var zuPayBtn = document.getElementById("pay");
  if (zuPayBtn && zuPayBtn.parentNode) zuPayBtn.parentNode.insertBefore(zuPromoBox, zuPayBtn);

  // Link footer
  var zuFooter = document.createElement("div");
  zuFooter.style.cssText = "text-align:center;padding:20px 16px 32px;font-size:13px;color:#8fb8a2";
  zuFooter.innerHTML = '<a href="/kebijakan.html#syarat" style="color:#3ddc97">Syarat &amp; Ketentuan</a> · <a href="/kebijakan.html#privasi" style="color:#3ddc97">Kebijakan Privasi</a> · <a href="/kebijakan.html#refund" style="color:#3ddc97">Pengembalian Dana</a>';
  document.body.appendChild(zuFooter);
})();

var zuUrutanScript = document.createElement("script"); zuUrutanScript.src = "/ui-urutan.js"; document.body.appendChild(zuUrutanScript);

var zuPesanScript = document.createElement("script"); zuPesanScript.src = "/ui-pesan.js"; document.body.appendChild(zuPesanScript);

var zuHeroScript = document.createElement("script"); zuHeroScript.src = "/ui-hero.js"; document.body.appendChild(zuHeroScript);

var zuLangkahScript = document.createElement("script"); zuLangkahScript.src = "/ui-langkah.js"; document.body.appendChild(zuLangkahScript);

var zuToastScript = document.createElement("script"); zuToastScript.src = "/ui-toast.js"; document.body.appendChild(zuToastScript);

var zuNominalScript = document.createElement("script"); zuNominalScript.src = "/ui-nominal.js"; document.body.appendChild(zuNominalScript);

var zuUrutGameScript = document.createElement("script"); zuUrutGameScript.src = "/ui-urut-game.js"; document.body.appendChild(zuUrutGameScript);

var zuLoadBarScript = document.createElement("script"); zuLoadBarScript.src = "/ui-loadbar.js"; document.body.appendChild(zuLoadBarScript);

var zuPulsaInputScript = document.createElement("script"); zuPulsaInputScript.src = "/ui-pulsa-input.js"; document.body.appendChild(zuPulsaInputScript);

var zuSembunyiScript = document.createElement("script"); zuSembunyiScript.src = "/ui-sembunyi-pulsa.js"; document.body.appendChild(zuSembunyiScript);

var zuLogoFixScript = document.createElement("script"); zuLogoFixScript.src = "/ui-logo-fix.js"; document.body.appendChild(zuLogoFixScript);
