(function () {
  if (window.__zuPulsaInput) return;
  window.__zuPulsaInput = true;

    var CONTOH = "08"; = "081234578910";
  var state = { aktif: false, serverHidden: null, cekHidden: null, phOrig: null };

  function isPulsaPage() {
    var g = document.getElementById("purchaseGame");
    if (g && /pulsa|kuota/i.test(g.textContent)) return true;
    var wrap = document.getElementById("purchasePackages");
    if (!wrap) return false;
    return Array.from(wrap.querySelectorAll("[data-pack]")).some(function (b) {
      return /pulsa|kuota/i.test(b.getAttribute("data-pack") || "");
    });
  }

  // Naik dari elemen sampai ke anak langsung yang tidak memuat input ID
  function kotakLuar(el, u) {
    var box = el;
    while (box.parentElement && !box.parentElement.contains(u)) box = box.parentElement;
    return box;
  }

  function blokNonDigit(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key && e.key.length === 1 && !/[0-9]/.test(e.key)) e.preventDefault();
  }

  function aturInput(u) {
    if (!u.__zuDigit) {
      u.__zuDigit = true;
      u.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === "Backspace" || e.key === "Delete" ||
            e.key === "Tab" || e.key.indexOf("Arrow") === 0) return;
        blokNonDigit(e);
      });
      u.addEventListener("input", function () {
        var bersih = u.value.replace(/\D/g, "");
        if (bersih !== u.value) u.value = bersih;
      });
      u.addEventListener("paste", function (e) {
        e.preventDefault();
        var t = (e.clipboardData || window.clipboardData).getData("text").replace(/\D/g, "");
        var awal = u.selectionStart || 0;
        var isi = u.value.slice(0, awal) + t + u.value.slice(u.selectionEnd || awal);
        u.value = isi.replace(/\D/g, "");
      });
    }
    u.setAttribute("type", "tel");
    u.setAttribute("inputmode", "numeric");
    u.setAttribute("pattern", "[0-9]*");
    u.setAttribute("autocomplete", "tel");
    if (state.phOrig === null) state.phOrig = u.getAttribute("placeholder") || "";
        u.setAttribute("placeholder", "Masukkan nomor HP (awali dengan 08)");
  }

  function lepasInput(u) {
    u.setAttribute("type", "text");
    u.removeAttribute("inputmode");
    u.removeAttribute("pattern");
    u.removeAttribute("autocomplete");
    if (state.phOrig !== null) u.setAttribute("placeholder", state.phOrig);
  }

  function tampil() {
    var u = document.getElementById("purchaseUserId");
    var s = document.getElementById("purchaseServer");
    if (!u) return;

    var aktif = isPulsaPage();

    if (aktif) {
      aturInput(u);

      if (s) {
        var boxS = kotakLuar(s, u);
        boxS.style.display = "none";
        state.serverHidden = boxS;
      }

      var cek = document.querySelector(".zu-name");
      if (cek) {
        var boxC = kotakLuar(cek, u);
        boxC.style.display = "none";
        state.cekHidden = boxC;
      }
      state.aktif = true;
    } else if (state.aktif) {
      lepasInput(u);
      if (state.serverHidden) state.serverHidden.style.display = "";
      if (state.cekHidden) state.cekHidden.style.display = "";
      state.serverHidden = null;
      state.cekHidden = null;
      state.aktif = false;
    }
  }

  setInterval(function () {
    try { tampil(); } catch (e) {}
  }, 300);
})();
