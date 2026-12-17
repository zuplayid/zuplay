(function () {
  var BE = "https://zuplay-backend.zuplay-id.workers.dev";

  function cariTombol() {
    return Array.from(document.querySelectorAll("a,button,div,span")).find(function (el) {
      return el.children.length <= 2 && el.textContent.trim() === "Mulai Top Up";
    });
  }

  function naik(el) {
    var c = el;
    while (c && c.parentElement) {
      if (c.offsetHeight >= 250 && c.offsetWidth >= 600) return c;
      c = c.parentElement;
    }
    return null;
  }

  function pasang(img) {
    var tombol = cariTombol();
    if (!tombol) return false;
    var hero = naik(tombol);
    if (!hero) return false;
    if (hero.getAttribute("data-zbnr") === img) return true;
    hero.setAttribute("data-zbnr", img);
    Array.from(hero.querySelectorAll("img")).forEach(function (i) {
      if (i.offsetWidth > 300 && i.offsetHeight > 150) i.style.visibility = "hidden";
    });
    hero.style.backgroundImage = "url('" + img + "')";
    hero.style.backgroundSize = "cover";
    hero.style.backgroundPosition = "center";
    return true;
  }

  fetch(BE + "/api/banner")
    .then(function (r) { return r.json(); })
    .then(function (j) {
      if (!j.success || !j.data.image) return;
      var img = j.data.image;
      var n = 0;
      var iv = setInterval(function () {
        if (pasang(img) || ++n > 40) clearInterval(iv);
      }, 500);
    })
    .catch(function () {});
})();
