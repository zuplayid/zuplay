(function () {
  if (window.__zuHero) return;
  window.__zuHero = true;

  var BE = "https://zuplay-backend.zuplay-id.workers.dev";
  var heroUrl = "";
  var hiddenEls = [];

  var css = document.createElement("style");
  css.textContent =
    "#zu-hero{margin:0 0 16px;border-radius:18px;overflow:hidden;background:#071a12;border:1px solid #1d4a34;color:#e8f5ee}" +
    "#zu-hero .zh-banner{position:relative;height:150px;background:linear-gradient(135deg,#0b3b26 0%,#00a862 60%,#03200f 100%);background-size:cover;background-position:center}" +
    "#zu-hero .zh-banner::after{content:'';position:absolute;inset:0;background:linear-gradient(to bottom,rgba(0,0,0,0) 35%,#071a12 100%)}" +
    "#zu-hero .zh-body{position:relative;display:flex;align-items:center;gap:12px;padding:0 16px 16px;margin-top:-46px}" +
    "#zu-hero .zh-icon{width:84px;height:84px;border-radius:16px;border:3px solid #1d4a34;background:#0d2318;flex:0 0 auto;display:flex;align-items:center;justify-content:center;font-size:36px;font-weight:800;color:#00f0a0;box-shadow:0 6px 16px rgba(0,0,0,.45)}" +
    "#zu-hero .zh-info{flex:1;min-width:0}" +
    "#zu-hero .zh-name{font-size:20px;font-weight:800;line-height:1.15;word-break:break-word}" +
    "#zu-hero .zh-pub{font-size:13px;color:#9bb8a8;margin-top:4px}" +
    "#zu-hero .zh-back{flex:0 0 auto;padding:10px 14px;border:1px solid rgba(255,255,255,.35);border-radius:12px;background:rgba(0,0,0,.45);color:#fff;font-size:14px;font-weight:700;cursor:pointer;white-space:nowrap}";
  document.head.appendChild(css);

  function namaGame() {
    var els = Array.from(document.querySelectorAll("div,span,h1,h2,h3,p")).filter(function (el) {
      var t = el.textContent.trim();
      return /^Top Up /i.test(t) && t.length < 60 && el.children.length <= 3;
    });
    for (var i = 0; i < els.length; i++) {
      var n = els[i].textContent.trim().replace(/^Top Up\s*/i, "");
      if (n && n.length < 40) return n;
    }
    return "";
  }

  function cariKembali() {
    var kandidat = Array.from(document.querySelectorAll("button,a,div,span")).filter(function (el) {
      var t = el.textContent.replace(/\s+/g, " ").trim();
      return /(^|\s)Kembali$/.test(t) && t.length < 20 && el.children.length <= 3;
    });
    if (!kandidat.length) return null;
    kandidat.sort(function (a, b) { return a.textContent.length - b.textContent.length; });
    return kandidat[0];
  }

  function cariHeader(kembali) {
    var h = kembali;
    while (h && h.parentElement) {
      if (/Top Up/i.test(h.textContent) && !h.querySelector("input")) return h;
      h = h.parentElement;
    }
    return null;
  }

  function cariDeskripsi() {
    var el = Array.from(document.querySelectorAll("a,button,span,div")).find(function (x) {
      return x.children.length <= 2 && /Baca sele/i.test(x.textContent);
    });
    if (!el) return null;
    var c = el;
    while (c.parentElement && !/Masukkan|Pilih Produk|Ringkasan/i.test(c.parentElement.textContent)) {
      c = c.parentElement;
    }
    if (/Masukkan|Kembali|Pilih Produk/i.test(c.textContent)) return null;
    return c;
  }

  function sembunyikan(el) {
    if (!el) return;
    el.style.display = "none";
    if (hiddenEls.indexOf(el) === -1) hiddenEls.push(el);
  }

  function tampilkanLagi() {
    hiddenEls.forEach(function (el) { el.style.display = ""; });
    hiddenEls = [];
  }

  function buatHero() {
    var hero = document.createElement("div");
    hero.id = "zu-hero";
    hero.innerHTML =
      '<div class="zh-banner"></div>' +
      '<div class="zh-body">' +
        '<div class="zh-icon"></div>' +
        '<div class="zh-info"><div class="zh-name"></div><div class="zh-pub">Top up resmi ZuPlay</div></div>' +
        '<button class="zh-back" type="button">← Kembali</button>' +
      '</div>';

    hero.querySelector(".zh-back").addEventListener("click", function () {
      if (hero.__asli) hero.__asli.click();
      else history.back();
    });
    return hero;
  }

  function isiHero(hero) {
    var nama = namaGame() || "Game";
    hero.querySelector(".zh-name").textContent = nama;
    hero.querySelector(".zh-icon").textContent = nama.charAt(0).toUpperCase();
    var banner = hero.querySelector(".zh-banner");
    if (heroUrl) banner.style.backgroundImage = "url('" + heroUrl + "')";
  }

  function muatBanner() {
    fetch(BE + "/api/site")
      .then(function (r) { return r.json(); })
      .then(function (j) {
        heroUrl = (j.data && j.data.hero_banner) || "";
      })
      .catch(function () {});
  }

  var hero = null;

  function tick() {
    try {
      var kembali = cariKembali();
      var h = kembali ? cariHeader(kembali) : null;

      if (!h) {
        if (hero) hero.style.display = "none";
        tampilkanLagi();
        return;
      }

      if (hero && hero.__asli !== kembali) hero.__asli = kembali;
      sembunyikan(h);
      sembunyikan(cariDeskripsi());

      if (!hero) {
        hero = buatHero();
        muatBanner();
      }
      hero.__asli = kembali;

      if (hero.previousElementSibling !== h) {
        h.parentElement.insertBefore(hero, h.nextSibling);
      }
      hero.style.display = "";
      isiHero(hero);
    } catch (e) {}
  }

  setInterval(tick, 800);
})();
