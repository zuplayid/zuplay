(function () {
  var API = 'https://zuplay-backend.zuplay-id.workers.dev';
  var grid = document.querySelector('#all-games .zu-games-photo-grid');
  if (!grid) return;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  fetch(API + '/api/catalog/games')
    .then(function (r) { return r.json(); })
    .then(function (res) {
      if (!res.success || !res.data) return;
      grid.innerHTML = '';

      res.data.forEach(function (g) {
        var btn = document.createElement('button');
        btn.className = 'zu-photo-game';
        btn.type = 'button';
        btn.dataset.game = g.name;

        var logo = g.icon_url
          ? '<img alt="" loading="lazy" src="' + esc(g.icon_url) + '">'
          : '<span class="zu-photo-fallback">' + esc(g.name.charAt(0)) + '</span>';
        btn.innerHTML =
          '<span class="zu-photo">' + logo + '</span>' +
          '<span class="zu-photo-name">' + esc(g.name) + '</span>';

        btn.addEventListener('click', function () {
          if (zuGameData[g.name]) return;
          fetch(API + '/api/catalog/products?game=' + encodeURIComponent(g.slug))
            .then(function (r) { return r.json(); })
            .then(function (p) {
              if (!p.success || !p.data || !p.data.length) return;
              zuGameData[g.name] = {
                currency: 'Item',
                packs: p.data.map(function (x) { return [x.name, x.sell_price]; })
              };
              openPurchase(g.name);
            });
        });

        grid.appendChild(btn);
      });
    });
})();
