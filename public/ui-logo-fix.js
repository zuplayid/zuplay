(function () {
  if (window.__zuLogoFix) return;
  window.__zuLogoFix = true;

  var BE = "https://zuplay-backend.zuplay-id.workers.dev";
  var map = null;

  function norm(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  fetch(BE + "/api/catalog/logos")
    .then(function (r) { return r.json(); })
    .then(function (j) {
      map = {};
      (j.data || []).forEach(function (g) {
        if (g.icon_url) map[norm(g.name)] = g.icon_url;
      });
    })
    .catch(function () { map = {}; });

  setInterval(function () {
    try {
      if (!map) return;
      var hero = document.getElementById("zu-hero");
      if (!hero) return;
      var box = hero.querySelector(".zh-icon");
      var nameEl = hero.querySelector(".zh-name");
      if (!box || !nameEl) return;

      var src = map[norm(nameEl.textContent)];
      if (!src) return;

      var img = box.querySelector("img");
      if (img && img.getAttribute("src") === src) return;

      box.innerHTML = "";
      var i = document.createElement("img");
      i.src = src;
      i.alt = nameEl.textContent;
      box.appendChild(i);
    } catch (e) {}
  }, 500);
})();
