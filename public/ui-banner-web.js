(function () {
  var BE = "https://zuplay-backend.zuplay-id.workers.dev";
  var gambar = [];
  var urutan = 0;

  function cariTombol() {
    return Array.from(document.querySelectorAll("a,button,div,span")).find(function (el) {
      return el.children.length <= 2 && el.textContent.trim() === "Mulai Top Up";
    });
  }

  function cariBannerAsli() {
    var tombol = cariTombol();
    if (!tombol) return null;
    var c = tombol;
    while (c && c.parentElement) {
      var imgs = Array.from(c.querySelectorAll("img")).filter(function (i) {
        return i.offsetWidth > 300 && i.offsetHeight > 120;
      });
      if (imgs.length) {
        return imgs.sort(function (a, b) {
          return (b.offsetWidth * b.offsetHeight) - (a.offsetWidth * a.offsetHeight);
        })[0];
      }
      c = c.parentElement;
    }
    return null;
  }

  function tampil(i) {
    var img = cariBannerAsli();
    if (!img || !gambar[i]) return;
    img.style.objectFit = "cover";
    img.src = gambar[i];
    img.removeAttribute("srcset");
    img.setAttribute("data-zbnr", "1");
  }

  function mulai() {
    if (!gambar.length) return;
    var n = 0;
    var iv = setInterval(function () {
      tampil(urutan);
      if (gambar.length > 1) urutan = (urutan + 1) % gambar.length;
      if (++n > 3 && cariBannerAsli()) clearInterval(iv);
    }, 500);
    setInterval(function () {
      if (gambar.length > 1) {
        urutan = (urutan + 1) % gambar.length;
        tampil(urutan);
      }
    }, 5000);
  }

  fetch(BE + "/api/banner")
    .then(function (r) { return r.json(); })
    .then(function (j) {
      if (!j.success) return;
      gambar = (j.data.images || []).filter(function (x) { return x; });
      if (gambar.length) mulai();
    })
    .catch(function () {});
})();
