(function () {
  if (window.__zuPulsaInput2) return;
  window.__zuPulsaInput2 = true;

  var PLACEHOLDER = "Masukkan nomor HP (awali dengan 08)";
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

  function kotakLuar(el, u) {
    var box = el;
    while (box.parentElement && !box.parentElement.contains(u)) box = box.parentElement;
    return box;
  }

  function aturInput(u) {
    if (!u.__zuDigit) {
      u.__zuDigit = true;
      u.addEventListener("keydown", function (e) {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key && e.key.length === 1 && !/[0-9]/.test(e.key)) e.preventDefault();
      });
      u.addEventListener("input", function () {
        var bersih = u.value.replace(/\D/g, "");
        if (bersih !== u.value) u.value = bersih;
      });
    }
    u.setAttribute("type", "tel");
    u.setAttribute("inputmode", "numeric");
    u.setAttribute("pattern", "[0-9]*");
    u.setAttribute("autocomplete", "tel");
    if (state.phOrig === null) state.phOrig = u.getAttribute("placeholder") || "";
    if (u.getAttribute("placeholder") !== PLACEHOLDER) u.setAttribute("placeholder", PLACEHOLDER);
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

    if (isPulsaPage()) {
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
